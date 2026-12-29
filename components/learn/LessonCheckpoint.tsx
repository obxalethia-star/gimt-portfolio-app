'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { submitLearningCheckpoint, type LearningCheckpointActionState } from '@/app/(root)/learn/actions';
import styles from '@/components/learn/LearningSession.module.css';

type CheckpointAttemptSummary = {
  answer: string;
  resultStatus: 'not_assessed' | 'passed' | 'needs_review' | 'not_passed';
  submittedAt: string;
};

export default function LessonCheckpoint({
  lessonId,
  question,
  initialSubmissionId,
  attempts,
}: {
  lessonId: string;
  question: string;
  initialSubmissionId: string;
  attempts: CheckpointAttemptSummary[];
}) {
  const initialState: LearningCheckpointActionState = { status: 'idle', message: '', submissionId: initialSubmissionId };
  const [state, formAction, pending] = useActionState(submitLearningCheckpoint, initialState);
  const [answer, setAnswer] = useState('');
  const previousSubmissionId = useRef(initialSubmissionId);

  useEffect(() => {
    if (state.status === 'success' && state.submissionId !== previousSubmissionId.current) {
      setAnswer('');
      previousSubmissionId.current = state.submissionId;
    }
  }, [state.status, state.submissionId]);

  return (
    <section className={styles.panel + ' ' + styles.checkpointPanel}>
      <span className="site-eyebrow">CHECKPOINT / PRACTICE RESPONSE</span>
      <h2>Check your understanding</h2>
      <p>{question}</p>
      <p className={styles.resourceNotice}>Your response is saved as a learning attempt. It is not scored and does not change your competency rating.</p>

      <form action={formAction} className={styles.entryForm}>
        <input type="hidden" name="lessonId" value={lessonId}/>
        <input type="hidden" name="submissionId" value={state.submissionId}/>
        <label className={styles.entryLabel} htmlFor={'checkpoint-answer-' + lessonId}>Your response</label>
        <textarea
          className={styles.entryTextArea}
          id={'checkpoint-answer-' + lessonId}
          name="answer"
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
          maxLength={5000}
          rows={5}
          required
          disabled={pending}
          aria-describedby={'checkpoint-count-' + lessonId + ' checkpoint-status-' + lessonId}
        />
        <div className={styles.entryActions}>
          <span id={'checkpoint-count-' + lessonId}>{answer.length.toLocaleString()} / 5,000 characters</span>
          <button className={'learn-primary-action ' + styles.primaryButton} type="submit" disabled={pending || !answer.trim()}>
            {pending ? 'Saving response…' : 'Save response'} <Send size={14}/>
          </button>
        </div>
        <p className={styles.entryStatus} data-state={state.status} id={'checkpoint-status-' + lessonId} aria-live="polite" role={state.status === 'error' ? 'alert' : 'status'}>
          {state.message || 'This is practice, not a scored assessment.'}
        </p>
      </form>

      {attempts.length > 0 && (
        <div className={styles.responseHistory}>
          <h3>Your recent responses</h3>
          <ol>
            {attempts.map((attempt, index) => (
              <li className={styles.responseItem} key={attempt.submittedAt + '-' + index}>
                <div><span><time dateTime={attempt.submittedAt}>{new Date(attempt.submittedAt).toLocaleString('en-ZA', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Johannesburg' })}</time></span><strong>{attempt.resultStatus === 'not_assessed' ? 'Not scored' : attempt.resultStatus.replace('_', ' ')}</strong></div>
                <p>{attempt.answer}</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
