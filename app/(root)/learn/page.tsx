import { getSessionUser } from '@/lib/better-auth/session';
import { canReviewLearningAssessments, getLatestLearningOpen, getLearningProgress, getMemberPortalColleagues } from '@/lib/learning/server';
import { ALL_LESSONS, LEARNING_TRACKS } from '@/lib/learning/content';
import type { LearningStatus } from '@/database/models/learning-progress.model';
import MemberPortalDashboard from '@/components/member-portal/MemberPortalDashboard';

export const metadata = { title: 'Member Portal | UJ Invest' };

const trackIds = ['agents', 'cloud', 'blockchain', 'intelligence', 'toolbox', 'hackathon'] as const;
const categories: Record<(typeof trackIds)[number], 'technical' | 'markets' | 'team' | 'event'> = {
  agents: 'technical',
  cloud: 'technical',
  blockchain: 'technical',
  intelligence: 'markets',
  toolbox: 'team',
  hackathon: 'event',
};

export default async function MemberPortalPage() {
  const user = await getSessionUser();
  const [progress, mostRecentlyOpened, colleagues] = await Promise.all([
    getLearningProgress(user!.id),
    getLatestLearningOpen(user!.id),
    getMemberPortalColleagues(user!.id),
  ]);
  const statusById = new Map<string, LearningStatus>(progress.map((item) => [item.lessonId, item.status]));
  const completedLessons = progress.filter((item) => item.status === 'done').length;
  const recentLessonDef = mostRecentlyOpened && ALL_LESSONS.find((lesson) => lesson.id === mostRecentlyOpened.lessonId);
  const recentTrack = recentLessonDef && Object.values(LEARNING_TRACKS).find((track) => track.lessons.some((lesson) => lesson.id === recentLessonDef.id));
  const recentLesson = recentLessonDef && recentTrack ? {
    id: recentLessonDef.id,
    section: recentTrack.id,
    trackLabel: recentTrack.label,
    title: recentLessonDef.title,
    summary: recentLessonDef.summary,
    minutes: recentLessonDef.minutes,
    href: `/learn/${recentTrack.id}/session/${recentLessonDef.id}`,
  } : null;

  const courses = trackIds.map((id) => {
    const track = LEARNING_TRACKS[id];
    const completed = track.lessons.filter((lesson) => statusById.get(lesson.id) === 'done').length;
    const firstLesson = track.lessons[0];
    return {
      id,
      label: track.label,
      title: track.title,
      summary: track.summary,
      lessonCount: track.lessons.length,
      completed,
      href: `/learn/${id}`,
      firstLessonHref: `/learn/${id}/session/${firstLesson.id}`,
      category: categories[id],
    };
  });

  const activeLessons = progress
    .filter((item) => item.status === 'in_progress')
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .map((item) => {
      const lesson = ALL_LESSONS.find((candidate) => candidate.id === item.lessonId);
      const track = lesson && Object.values(LEARNING_TRACKS).find((candidate) => candidate.lessons.some((candidateLesson) => candidateLesson.id === lesson.id));
      return lesson && track ? {
        id: lesson.id,
        section: track.id,
        trackLabel: track.label,
        title: lesson.title,
        summary: lesson.summary,
        minutes: lesson.minutes,
        href: `/learn/${track.id}/session/${lesson.id}`,
      } : null;
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return <MemberPortalDashboard
    memberName={user?.name ?? 'Member'}
    completedLessons={completedLessons}
    totalLessons={ALL_LESSONS.length}
    courses={courses}
    activeLessons={activeLessons}
    recentLesson={recentLesson}
    colleagues={colleagues}
    memberImage={user?.image ?? null}
    canViewPortfolio={!['alumni', 'administrator'].includes(user?.teamRole ?? '') && (
      user?.department === 'global' || user?.department === 'local' ||
      user?.teamRole === 'president' || user?.teamRole === 'vice_president'
    )}
    portfolioHref={user?.department === 'local' ? '/local' : '/dashboard'}
    operationsLessons={LEARNING_TRACKS.hackathon.lessons.map(({ id, title }) => ({ id, title }))}
    tutorEnabled={process.env.LEARNING_TUTOR_ENABLED !== 'false'}
    tutorConfigured={Boolean(process.env.GEMINI_API_KEY)}
    canReviewAssessments={canReviewLearningAssessments(user)}
  />;
}
