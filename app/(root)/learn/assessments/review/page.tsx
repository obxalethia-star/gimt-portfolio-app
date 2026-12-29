import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, ClipboardCheck } from 'lucide-react';
import { getSessionUser } from '@/lib/better-auth/session';
import { getLearningAssessmentReviewQueue } from '@/lib/learning/server';
import { LEARNING_TRACKS } from '@/lib/learning/content';
import styles from './AssessmentQueue.module.css';

export const metadata: Metadata = { title: 'Practical Work Review | UJ Invest Learn' };

export default async function LearningAssessmentReviewPage() {
  const viewer = await getSessionUser();
  if (!viewer) redirect('/sign-in');

  const attempts = await getLearningAssessmentReviewQueue(viewer);
  if (attempts === null) notFound();

  return (
    <div className={'learn-page learn-interior-page ' + styles.queuePage}>
      <Link className="learn-outline-action" href="/learn"><ArrowLeft size={15}/> Back to Learn</Link>
      <section className="learn-track-hero">
        <div>
          <span className="site-eyebrow">CURRENT ROLE / PRACTICAL SUBMISSIONS</span>
          <h1>Practical work review queue</h1>
          <p>Read-only submissions from members assigned to your officer or department-review scope.</p>
        </div>
        <div className="learn-track-score"><ClipboardCheck size={20}/><strong>{attempts.length}</strong><span>SUBMISSIONS SHOWN</span></div>
      </section>

      <section className={styles.summary}>
        <span className="site-eyebrow">REVIEW BOUNDARY</span>
        <h2>These attempts are not scored yet.</h2>
        <p>The role-specific criteria and subject-reviewed rubric are still being prepared, so this page is read-only. Once assessment decisions are enabled, either the President or Vice President may approve an executive member’s development plan; the responsible department executive approves a subcommittee member’s plan. Submissions do not change a member’s self-rating, role, access, standing or appointment.</p>
      </section>

      {attempts.length === 0 ? (
        <section className={styles.emptyState}>
          <span className="site-eyebrow">QUEUE CLEAR</span>
          <h2>No practical submissions to review.</h2>
          <p>New submissions for your review scope will appear here.</p>
        </section>
      ) : (
        <ol className={styles.queue}>
          {attempts.map((attempt) => {
            const track = Object.values(LEARNING_TRACKS).find((item) => item.lessons.some((lesson) => lesson.id === attempt.lessonId));
            const lesson = track?.lessons.find((item) => item.id === attempt.lessonId);
            return <li className={styles.attempt} key={attempt.id}>
              <header className={styles.attemptHeader}>
                <div><h2>{attempt.memberName}</h2><p>{attempt.teamRole} · {attempt.department}</p></div>
                <div><span>Submitted · not scored</span><p><time dateTime={attempt.submittedAt}>{new Date(attempt.submittedAt).toLocaleString('en-ZA', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Johannesburg' })}</time></p></div>
              </header>
              <div className={styles.attemptBody}>
                <section><h3>Practical task</h3><p>{attempt.taskPrompt}</p></section>
                <section><h3>Member submission</h3><p>{attempt.response}</p></section>
              </div>
              {track && lesson && <Link className={styles.lessonLink} href={'/learn/' + track.id + '/session/' + lesson.id}>Open lesson context <ArrowUpRight size={13}/></Link>}
            </li>;
          })}
        </ol>
      )}
    </div>
  );
}
