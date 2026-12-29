import type { Metadata } from 'next';
import { randomUUID } from 'node:crypto';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ArrowRight, Check } from 'lucide-react';
import { setLessonStatus } from '@/app/(root)/learn/actions';
import { getSessionUser } from '@/lib/better-auth/session';
import { getLearningAssessmentAttempts, getLearningCheckpointAttempts, getLearningLessonNote, getLearningLessonSourceCoverage, getLearningProgress } from '@/lib/learning/server';
import { getLearningCheckpointId, getLearningGuide, getLearningPracticalTask, LEARNING_TRACKS } from '@/lib/learning/content';
import { getEmbeddableLearningResource } from '@/lib/learning/resources';
import type { LearningStatus } from '@/database/models/learning-progress.model';
import styles from '@/components/learn/LearningSession.module.css';
import LessonCheckpoint from '@/components/learn/LessonCheckpoint';
import PracticalAssessmentSubmission from '@/components/learn/PracticalAssessmentSubmission';
import LessonNotes from '@/components/learn/LessonNotes';
import LessonTutor from '@/components/learn/LessonTutor';
import LearningSessionWorkspace from '@/components/learn/LearningSessionWorkspace';

export const metadata: Metadata = { title: 'Learning Workspace | UJ Invest Learn' };

function lessonHref(section: string, lessonId: string) {
  return '/learn/' + section + '/session/' + lessonId;
}

export default async function LearningSessionPage({ params }: { params: Promise<{ section: string; lessonId: string }> }) {
  const user = await getSessionUser();
  if (!user) redirect('/sign-in');

  const { section, lessonId } = await params;
  const track = LEARNING_TRACKS[section];
  if (!track) notFound();

  const lessonIndex = track.lessons.findIndex((item) => item.id === lessonId);
  if (lessonIndex < 0) notFound();

  const lesson = track.lessons[lessonIndex];
  const guide = getLearningGuide(lesson.id);
  const practicalTask = getLearningPracticalTask(lesson.id);
  const checkpointId = getLearningCheckpointId(lesson.id);
  if (!guide || !practicalTask || !checkpointId) notFound();

  const [progress, savedNote, checkpointAttempts, practicalAttempts, coveredSourceIds] = await Promise.all([
    getLearningProgress(user.id),
    getLearningLessonNote(user.id, lesson.id),
    getLearningCheckpointAttempts(user.id, lesson.id, checkpointId),
    getLearningAssessmentAttempts(user.id, lesson.id),
    getLearningLessonSourceCoverage(user.id, lesson.id),
  ]);
  const statusById = new Map<string, LearningStatus>(progress.map((item) => [item.lessonId, item.status]));
  const status = statusById.get(lesson.id) ?? 'not_started';
  const completed = track.lessons.filter((item) => statusById.get(item.id) === 'done').length;
  const percent = Math.round((completed / track.lessons.length) * 100);
  const previous = track.lessons[lessonIndex - 1];
  const next = track.lessons[lessonIndex + 1];
  const sources = guide.material.sources.map((source) => ({ ...source, embedUrl: getEmbeddableLearningResource(source.url) }));

  const studyContent = (
    <>
      <section className={styles.panel}>
        <span className="site-eyebrow">LESSON / {guide.moduleTitle}</span>
        <h2>What you will learn</h2>
        <ul>{lesson.outcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}</ul>
        <p className={styles.prerequisites}><strong>Before you start:</strong> {guide.prerequisites.length ? guide.prerequisites.join('; ') : 'No previous lesson is required.'}</p>
      </section>

      <section className={styles.panel + ' ' + styles.materialPanel} aria-labelledby="lesson-material-heading">
        <span className="site-eyebrow">LESSON MATERIAL / SOURCE-LED NOTES</span>
        <h2 id="lesson-material-heading">Study the topic</h2>
        <p className={styles.materialFraming}>{guide.material.sourceFraming}</p>
        {guide.material.sections.map((materialSection) => <article className={styles.materialSection} key={materialSection.title}>
          <h3>{materialSection.title}</h3>
          {materialSection.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          {materialSection.points && <ul>{materialSection.points.map((point) => <li key={point}>{point}</li>)}</ul>}
          {materialSection.example && <div className={styles.materialExample}><strong>Worked example</strong><p>{materialSection.example}</p></div>}
        </article>)}
      </section>

      <section className={styles.panel}>
        <span className="site-eyebrow">SUBJECT OUTLINE / {track.label}</span>
        <h2>Lessons in this subject</h2>
        <ol className={styles.outlineList}>
          {track.lessons.map((item, index) => {
            const itemStatus = statusById.get(item.id) ?? 'not_started';
            const active = item.id === lesson.id;
            return <li key={item.id} data-active={active}>
              <Link href={lessonHref(track.id, item.id)} prefetch={false} aria-current={active ? 'step' : undefined}>
                <span>{String(index + 1).padStart(2, '0')} · {item.title}</span>
                <small>{itemStatus.replace('_', ' ')}</small>
              </Link>
            </li>;
          })}
        </ol>
      </section>
    </>
  );

  const practiceContent = (
    <>
      <section className={styles.panel}>
        <span className="site-eyebrow">GUIDED STEPS / ABOUT {lesson.minutes} MIN</span>
        <h2>Work through the topic</h2>
        <ol className={styles.stepList}>{guide.steps.map((step, index) => <li key={index}>{step}</li>)}</ol>
      </section>

      <section className={styles.panel + ' ' + styles.practicePanel}>
        <span className="site-eyebrow">PRACTICE / YOUR TASK</span>
        <h2>{guide.material.exercise.title}</h2>
        <p>{guide.material.exercise.introduction}</p>
        <ol className={styles.stepList}>{guide.material.exercise.steps.map((step, index) => <li key={index}>{step}</li>)}</ol>
        <p className={styles.materialDeliverable}><strong>Produce:</strong> {lesson.practicalOutput ?? guide.material.exercise.deliverable}</p>
      </section>

      {user.teamRole && user.teamRole !== 'alumni' && user.teamRole !== 'administrator' ? (
        <PracticalAssessmentSubmission lessonId={lesson.id} taskPrompt={practicalTask.prompt} initialSubmissionId={randomUUID()} attempts={practicalAttempts}/>
      ) : (
        <section className={styles.panel}>
          <span className="site-eyebrow">PRACTICAL SUBMISSIONS</span>
          <p className={styles.resourceNotice}>Practical role submissions are available to current committee members.</p>
        </section>
      )}
      <LessonCheckpoint lessonId={lesson.id} question={guide.checkpointQuestion} initialSubmissionId={randomUUID()} attempts={checkpointAttempts}/>
    </>
  );

  const notesContent = (
    <>
      <LessonTutor section={track.id} lessonId={lesson.id} enabled={process.env.LEARNING_TUTOR_ENABLED !== 'false'} configured={Boolean(process.env.GEMINI_API_KEY)}/>
      <LessonNotes key={lesson.id + ':' + (savedNote.updatedAt ?? 'empty')} lessonId={lesson.id} initialText={savedNote.body}/>
    </>
  );

  const statusControls = status === 'done' ? (
    <p className={styles.doneStatus}><Check size={15}/> This lesson is marked complete.</p>
  ) : (
    <form action={setLessonStatus} className={styles.progressActions}>
      <input type="hidden" name="lessonId" value={lesson.id}/>
      <button className={'learn-primary-action ' + styles.primaryButton} type="submit" name="status" value="in_progress">{status === 'in_progress' ? 'Continue lesson' : 'Start lesson'} <ArrowRight size={14}/></button>
      <button className={styles.secondaryButton} type="submit" name="status" value="done">Mark lesson complete</button>
    </form>
  );

  return (
    <LearningSessionWorkspace
      key={lesson.id}
      lessonId={lesson.id}
      sectionId={track.id}
      trackLabel={track.label}
      trackEyebrow={track.eyebrow}
      lessonNumber={lessonIndex + 1}
      lessonCount={track.lessons.length}
      lessonTitle={lesson.title}
      lessonSummary={lesson.summary}
      completed={completed}
      percent={percent}
      status={status}
      sources={sources}
      initialCoveredSourceIds={coveredSourceIds}
      studyContent={studyContent}
      practiceContent={practiceContent}
      notesContent={notesContent}
      statusControls={statusControls}
      previous={previous ? { title: previous.title, href: lessonHref(track.id, previous.id) } : null}
      next={next ? { title: next.title, href: lessonHref(track.id, next.id) } : null}
    />
  );
}
