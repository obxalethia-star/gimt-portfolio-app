'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { submitLearningPracticalAttempt, type LearningPracticalAttemptActionState } from '@/app/(root)/learn/actions';
import styles from '@/components/learn/LearningSession.module.css';

type PracticalAttemptSummary = { response: string; submittedAt: string };

export default function PracticalAssessmentSubmission({
  lessonId,
  taskPrompt,
  initialSubmissionId,
  attempts,
}: {
  lessonId: string;
  taskPrompt: string;
  initialSubmissionId: string;
  attempts: PracticalAttemptSummary[];
}) {
  const initialState: LearningPracticalAttemptActionState = { status: 'idle', message: '', submissionId: initialSubmissionId };
  const [state, formAction, pending] = useActionState(submitLearningPracticalAttempt, initialState);
  const [response, setResponse] = useState('');
  const previousSubmissionId = useRef(initialSubmissionId);

  useEffect(() => {
    if (state.status === 'success' && state.submissionId !== previousSubmissionId.current) {
      setResponse('');
      previousSubmissionId.current = state.submissionId;
    }
  }, [state.status, state.submissionId]);

  return (
    <section className={styles.panel + ' ' + styles.assessmentPanel}>
      <span className="site-eyebrow">PRACTICAL WORK / ROLE DEVELOPMENT</span>
      <h2>Submit your practical work</h2>
      <p className={styles.taskPrompt}>{taskPrompt}</p>
      <p className={styles.resourceNotice}>Your submission is shared with the authorized role-review queue. It is not scored yet and will not change your competency rating, role, access or standing. The adaptive rubric and reviewer decision workflow are still being prepared.</p>

      <form action={formAction} className={styles.entryForm}>
        <input type="hidden" name="lessonId" value={lessonId}/>
        <input type="hidden" name="submissionId" value={state.submissionId}/>
        <label className={styles.entryLabel} htmlFor={'practical-response-' + lessonId}>Your work and reasoning</label>
        <textarea
          className={styles.entryTextArea}
          id={'practical-response-' + lessonId}
          name="response"
          value={response}
          onChange={(event) => setResponse(event.target.value)}
          maxLength={10000}
          rows={7}
          required
          disabled={pending}
          aria-describedby={'practical-count-' + lessonId + ' practical-status-' + lessonId}
        />
        <div className={styles.entryActions}>
          <span id={'practical-count-' + lessonId}>{response.length.toLocaleString()} / 10,000 characters</span>
          <button className={'learn-primary-action ' + styles.primaryButton} type="submit" disabled={pending || !response.trim()}>
            {pending ? 'Submitting…' : 'Submit practical work'} <Send size={14}/>
          </button>
        </div>
        <p className={styles.entryStatus} data-state={state.status} id={'practical-status-' + lessonId} aria-live="polite" role={state.status === 'error' ? 'alert' : 'status'}>
          {state.message || 'Save a new attempt when your practical work is ready.'}
        </p>
      </form>

      {attempts.length > 0 && (
        <div className={styles.responseHistory}>
          <h3>Your recent practical submissions</h3>
          <ol>
            {attempts.map((attempt, index) => (
              <li className={styles.responseItem} key={attempt.submittedAt + '-' + index}>
                <div><span><time dateTime={attempt.submittedAt}>{new Date(attempt.submittedAt).toLocaleString('en-ZA', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Johannesburg' })}</time></span><strong>Submitted · not scored</strong></div>
                <p>{attempt.response}</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
