'use client';

import { useActionState, useState } from 'react';
import { Save, Trash2 } from 'lucide-react';
import { deleteLearningLessonNote, saveLearningLessonNote, type LearningNoteActionState } from '@/app/(root)/learn/actions';
import styles from '@/components/learn/LearningSession.module.css';

const idleState: LearningNoteActionState = { status: 'idle', message: '' };

export default function LessonNotes({ lessonId, initialText }: { lessonId: string; initialText: string }) {
  const [body, setBody] = useState(initialText);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [lastOperation, setLastOperation] = useState<'save' | 'delete' | 'edit' | null>(null);
  const [saveState, saveAction, savePending] = useActionState(saveLearningLessonNote, idleState);
  const [deleteState, deleteAction, deletePending] = useActionState(deleteLearningLessonNote, idleState);

  const savedAt = saveState.savedAt ? Date.parse(saveState.savedAt) : Number.NEGATIVE_INFINITY;
  const deletedAt = deleteState.deletedAt ? Date.parse(deleteState.deletedAt) : Number.NEGATIVE_INFINITY;
  const deletedMostRecently = deletedAt > Number.NEGATIVE_INFINITY && deletedAt >= savedAt;
  const lastSavedBody = deletedMostRecently ? '' : saveState.savedBody ?? initialText;
  const displayedBody = deletedMostRecently && lastOperation === 'delete' ? '' : body;
  const hasUnsavedChanges = displayedBody !== lastSavedBody;
  const isPending = savePending || deletePending;
  const visibleState = savePending
    ? { status: 'pending', message: 'Saving your note…' }
    : deletePending
      ? { status: 'pending', message: 'Deleting your note…' }
      : lastOperation === 'save' && saveState.status === 'error'
      ? saveState
      : lastOperation === 'delete' && deleteState.status === 'error'
        ? deleteState
        : hasUnsavedChanges
          ? { status: 'unsaved', message: 'You have unsaved changes.' }
          : lastOperation === 'delete' && deleteState.status === 'success'
            ? deleteState
            : lastOperation === 'save' && saveState.status === 'success'
            ? saveState
            : { status: 'idle', message: lastSavedBody ? 'Your note is saved.' : 'No note saved yet.' };

  return (
    <section className={styles.panel}>
      <span className="site-eyebrow">YOUR NOTES / PRIVATE TO YOU</span>
      <h2>Keep notes for this lesson</h2>
      <p id={'lesson-note-privacy-' + lessonId}>Only you can read, edit or delete this note. It is separate from committee handover documents and stays saved until you delete it.</p>

      <form action={saveAction} className={styles.entryForm} onSubmit={() => { setLastOperation('save'); setConfirmDelete(false); }}>
        <input type="hidden" name="lessonId" value={lessonId}/>
        <label className={styles.entryLabel} htmlFor={'lesson-note-' + lessonId}>Your private lesson note</label>
        <textarea
          className={styles.entryTextArea}
          id={'lesson-note-' + lessonId}
          name="body"
          value={displayedBody}
          onChange={(event) => {
            setBody(event.target.value);
            setLastOperation('edit');
          }}
          maxLength={12000}
          rows={8}
          disabled={isPending}
          aria-describedby={'lesson-note-privacy-' + lessonId + ' lesson-note-count-' + lessonId + ' lesson-note-status-' + lessonId}
        />
        <div className={styles.entryActions}>
          <span id={'lesson-note-count-' + lessonId}>{displayedBody.length.toLocaleString()} / 12,000 characters</span>
          <button className={'learn-primary-action ' + styles.primaryButton} type="submit" disabled={isPending || !displayedBody.trim() || !hasUnsavedChanges}>
            {savePending ? 'Saving…' : 'Save note'} <Save size={14}/>
          </button>
        </div>
        <p className={styles.entryStatus} data-state={visibleState.status} id={'lesson-note-status-' + lessonId} aria-live="polite" role={visibleState.status === 'error' ? 'alert' : 'status'}>
          {visibleState.message}
        </p>
      </form>

      {lastSavedBody && !confirmDelete && (
        <button className={styles.deleteNoteButton} type="button" onClick={() => setConfirmDelete(true)} disabled={isPending}>
          Delete saved note <Trash2 size={14}/>
        </button>
      )}

      {confirmDelete && Boolean(lastSavedBody) && (
        <div className={styles.deleteConfirmation}>
          <p>{hasUnsavedChanges ? 'This permanently removes your saved note and discards the unsaved edits shown above.' : 'This permanently removes your saved note for this lesson.'}</p>
          <form action={deleteAction} onSubmit={() => setLastOperation('delete')}>
            <input type="hidden" name="lessonId" value={lessonId}/>
            <button className={styles.secondaryButton} type="submit" disabled={isPending}>{deletePending ? 'Deleting…' : 'Confirm delete'}</button>
            <button className={styles.cancelDeleteButton} type="button" onClick={() => setConfirmDelete(false)} disabled={isPending}>Keep note</button>
          </form>
        </div>
      )}

    </section>
  );
}
