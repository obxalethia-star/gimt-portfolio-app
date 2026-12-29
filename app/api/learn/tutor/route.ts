import { getSessionUser } from '@/lib/better-auth/session';
import { connectToDatabase } from '@/database/mongoose';
import { claimLearningTutorRequest, LEARNING_TUTOR_LIMITS } from '@/lib/learning/tutor-limits';
import { searchLearningBookPassages } from '@/lib/learning/book-search';
import { getLearningGuide, LEARNING_TRACKS, LESSON_IDS } from '@/lib/learning/content';
import { askLearningTutor, makeLearningBookSources, makeLessonSource, searchWebForLearning, type TutorSource } from '@/lib/learning/tutor-providers';

export const runtime = 'nodejs';

const STILL_STUCK = /\b(still confused|still struggling|do not understand|don't understand|not getting|another explanation|simpler explanation|can you simplify)\b/i;
const MAX_LESSON_MATERIAL_CHARACTERS = 8_000;

function buildLessonMaterial(guide: ReturnType<typeof getLearningGuide>) {
  if (!guide) return '';

  const blocks = [guide.material.sourceFraming];
  for (const section of guide.material.sections.slice(0, 8)) {
    blocks.push(section.title, ...section.paragraphs.slice(0, 6));
    if (section.points) blocks.push(...section.points.slice(0, 8).map((point) => `Key point: ${point}`));
    if (section.example) blocks.push(`Worked example: ${section.example}`);
  }
  const exercise = guide.material.exercise;
  blocks.push(`Practice: ${exercise.title}. ${exercise.introduction}`);
  blocks.push(...exercise.steps.slice(0, 8).map((step) => `Practice step: ${step}`));
  blocks.push(`Practice output: ${exercise.deliverable}`);

  return blocks.filter(Boolean).join('\n\n').slice(0, MAX_LESSON_MATERIAL_CHARACTERS);
}

function findLesson(section: string, lessonId: string) {
  if (!Object.prototype.hasOwnProperty.call(LEARNING_TRACKS, section)) return null;
  const track = LEARNING_TRACKS[section];
  if (!track) return null;
  const lesson = track.lessons.find((item) => item.id === lessonId);
  return lesson ? { track, lesson } : null;
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: 'Sign in to use Sigma AI.' }, { status: 401 });
  if (process.env.LEARNING_TUTOR_ENABLED === 'false') {
    return Response.json({ error: 'Sigma AI is temporarily turned off. Your lesson and notes remain available.' }, { status: 503 });
  }

  let body: { section?: unknown; lessonId?: unknown; prompt?: unknown; searchWeb?: unknown; mode?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Your question could not be read. Try again.' }, { status: 400 });
  }

  const section = typeof body.section === 'string' ? body.section : '';
  const lessonId = typeof body.lessonId === 'string' ? body.lessonId : '';
  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
  const searchWebRequested = body.searchWeb === true;
  const mode = body.mode === undefined ? 'learning' : body.mode;
  if (mode !== 'learning' && mode !== 'operations') return Response.json({ error: 'Choose a valid Sigma AI mode.' }, { status: 400 });
  if (!LESSON_IDS.has(lessonId) || !findLesson(section, lessonId)) return Response.json({ error: 'This lesson could not be identified.' }, { status: 400 });
  if (mode === 'operations' && section !== 'hackathon') {
    return Response.json({ error: 'Operations guidance is limited to lessons in the approved Hackathon course.' }, { status: 400 });
  }
  if (!prompt) return Response.json({ error: 'Write a question before sending it.' }, { status: 400 });
  if (prompt.length > LEARNING_TUTOR_LIMITS.promptCharacters) return Response.json({ error: 'Keep your question to 3,000 characters or fewer.' }, { status: 413 });

  const geminiKey = process.env.GEMINI_API_KEY;
  if (!geminiKey) return Response.json({ error: 'Sigma AI is not configured yet.' }, { status: 503 });

  try {
    await connectToDatabase();
    const quota = await claimLearningTutorRequest(user.id);
    if (!quota.allowed) {
      return Response.json(
        { error: 'You have reached the Sigma AI limit for this hour. Try again after the limit resets.' },
        { status: 429, headers: { 'Retry-After': String(Math.max(1, Math.ceil((quota.resetAt.getTime() - Date.now()) / 1000))) } }
      );
    }

    const deadline = Date.now() + LEARNING_TUTOR_LIMITS.requestTimeoutMs;
    const found = findLesson(section, lessonId)!;
    const lesson = found.lesson;
    const guide = getLearningGuide(lesson.id);
    const lessonContext: { title: string; summary: string; outcomes: string[]; steps: string[]; prerequisites: string[]; material: string } = {
      title: lesson.title,
      summary: lesson.summary,
      outcomes: lesson.outcomes.slice(0, 8),
      prerequisites: guide?.prerequisites.slice(0, 5) ?? [],
      steps: guide?.steps.slice(0, 8) ?? [],
      material: buildLessonMaterial(guide),
    };

    const bookMatches = await searchLearningBookPassages(`${lesson.title} ${lesson.summary} ${prompt}`, 4);
    const bookSources = makeLearningBookSources(bookMatches);
    const shouldSearchWeb = searchWebRequested || STILL_STUCK.test(prompt);
    let webSources: TutorSource[] = [];
    const webSearchAvailable = Boolean(process.env.TAVILY_API_KEY);
    let webSearchUnavailable = false;
    let webSearchFailed = false;

    if (shouldSearchWeb && webSearchAvailable) {
      const remaining = deadline - Date.now();
      if (remaining > 1200) {
        try {
          const results = await searchWebForLearning(prompt, lesson.title, process.env.TAVILY_API_KEY!, Math.min(8000, remaining - 1000));
          webSources = results.map((source) => ({
            id: source.id,
            kind: source.kind,
            title: source.title,
            href: source.href,
            excerpt: source.excerpt,
          }));
        } catch {
          webSearchFailed = true;
        }
      } else {
        webSearchFailed = true;
      }
    } else if (shouldSearchWeb) {
      webSearchUnavailable = true;
    }

    const sources: TutorSource[] = [makeLessonSource(lessonContext), ...bookSources, ...webSources];
    const remaining = deadline - Date.now();
    if (remaining <= 0) return Response.json({ error: 'Sigma AI took too long to prepare an answer. Try a shorter question.' }, { status: 504 });

    const answer = await askLearningTutor({
      apiKey: geminiKey,
      model: process.env.GEMINI_MODEL || 'gemini-flash-lite-latest',
      mode,
      lesson: lessonContext,
      question: prompt,
      sources,
      timeoutMs: remaining,
    });
    const cited = new Set(answer.sourceIds);
    const recommended = new Set(answer.recommendedBookIds);
    const answerUsesBook = answer.sourceIds.some((sourceId) => bookSources.some((source) => source.id === sourceId));
    const visibleSources = sources.filter((source) => cited.has(source.id) || recommended.has(source.id));

    return Response.json({
      answer: answer.explanation,
      followUpQuestion: answer.followUpQuestion,
      sources: visibleSources.map((source) => ({ ...source, recommended: recommended.has(source.id) })),
      offerWebSearch: !shouldSearchWeb && !answerUsesBook,
      webSearchAvailable,
      webSearchUsed: webSources.length > 0,
      webSearchUnavailable,
      webSearchFailed,
      requestLimit: LEARNING_TUTOR_LIMITS.requestsPerHour,
    }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch {
    return Response.json({ error: 'Sigma AI could not respond right now. Your question was not stored; try again later.' }, { status: 503 });
  }
}
