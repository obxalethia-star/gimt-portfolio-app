'use server';

import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { connectToDatabase } from '@/database/mongoose';
import { LearningCompetency } from '@/database/models/learning-competency.model';
import { LearningAssessmentAttempt, type LearningAssessmentAttemptRecord } from '@/database/models/learning-assessment-attempt.model';
import { LearningCheckpointAttempt, type LearningCheckpointAttemptRecord } from '@/database/models/learning-checkpoint-attempt.model';
import { LearningLessonNote } from '@/database/models/learning-lesson-note.model';
import { LearningProgress } from '@/database/models/learning-progress.model';
import { LearningSourceCoverage } from '@/database/models/learning-source-coverage.model';
import { getSessionUser } from '@/lib/better-auth/session';
import { COMPETENCY_SCALE, getLearningCheckpointId, getLearningGuide, getLearningPracticalTask, LEARN_NAV, LEARNING_TRACKS, LESSON_IDS, ROLE_PATHWAYS } from '@/lib/learning/content';
import { isAdminRole, isAlumniRole } from '@/lib/markets';

export type LearningCheckpointActionState = {
  status: 'idle' | 'success' | 'error';
  message: string;
  submissionId: string;
};

export type LearningPracticalAttemptActionState = {
  status: 'idle' | 'success' | 'error';
  message: string;
  submissionId: string;
};

export type LearningNoteActionState = {
  status: 'idle' | 'success' | 'error';
  message: string;
  savedAt?: string;
  savedBody?: string;
  deletedAt?: string;
};

export type LearningSourceCoverageActionResult = {
  status: 'success' | 'error';
  message: string;
  sourceId: string;
};

function getLessonWorkspacePath(lessonId: string) {
  const track = Object.values(LEARNING_TRACKS).find((item) => item.lessons.some((lesson) => lesson.id === lessonId));
  return track ? '/learn/' + track.id + '/session/' + lessonId : null;
}

function revalidateLessonWorkspace(lessonId: string) {
  const path = getLessonWorkspacePath(lessonId);
  if (path) revalidatePath(path);
}

export async function setLessonStatus(formData: FormData) {
  const user = await getSessionUser();
  if (!user) redirect('/sign-in');

  const lessonId = String(formData.get('lessonId') ?? '');
  const status = String(formData.get('status') ?? '');
  if (!LESSON_IDS.has(lessonId) || !['in_progress', 'done', 'not_started'].includes(status)) return;
  const track = Object.values(LEARNING_TRACKS).find((item) => item.lessons.some((lesson) => lesson.id === lessonId));

  await connectToDatabase();
  await LearningProgress.findOneAndUpdate(
    { userId: user.id, lessonId },
    { $set: { status, completedAt: status === 'done' ? new Date() : null } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  for (const item of LEARN_NAV) revalidatePath(item.href);
  if (track) revalidatePath('/learn/' + track.id + '/session/' + lessonId);
}

export async function recordLearningLessonOpened(lessonId: string) {
  const user = await getSessionUser();
  if (!user) redirect('/sign-in');
  if (!LESSON_IDS.has(lessonId)) return;

  try {
    await connectToDatabase();
    await LearningProgress.findOneAndUpdate(
      { userId: user.id, lessonId },
      {
        $set: { lastOpenedAt: new Date() },
        $setOnInsert: { status: 'not_started', completedAt: null },
      },
      { upsert: true, new: true, setDefaultsOnInsert: false, runValidators: true }
    );
    revalidatePath('/learn');
  } catch {
    // The course remains usable if its optional dashboard activity timestamp cannot be saved.
  }
}

export async function setLearningSourceCoverage(formData: FormData): Promise<LearningSourceCoverageActionResult> {
  const user = await getSessionUser();
  if (!user) redirect('/sign-in');

  const lessonId = String(formData.get('lessonId') ?? '');
  const sourceId = String(formData.get('sourceId') ?? '');
  const coveredValue = String(formData.get('covered') ?? '');
  const covered = coveredValue === 'true';
  const guide = getLearningGuide(lessonId);
  const sourceExists = guide?.material.sources.some((source) => source.id === sourceId) ?? false;
  const failure = (message: string): LearningSourceCoverageActionResult => ({ status: 'error', message, sourceId });

  if (!LESSON_IDS.has(lessonId) || !sourceExists || !['true', 'false'].includes(coveredValue)) {
    return failure('This lesson source could not be identified. Refresh the page and try again.');
  }

  try {
    await connectToDatabase();
    await LearningSourceCoverage.findOneAndUpdate(
      { userId: user.id, lessonId, sourceId },
      { $set: { covered } },
      { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true }
    );
    revalidateLessonWorkspace(lessonId);
    return { status: 'success', message: covered ? 'Marked covered.' : 'Marked not covered.', sourceId };
  } catch {
    return failure('This update was not saved. Try again when your connection is available.');
  }
}

export async function setCompetencyLevel(formData: FormData) {
  const user = await getSessionUser();
  if (!user) redirect('/sign-in');

  const key = String(formData.get('competencyKey') ?? '');
  const level = Number(formData.get('level'));
  const known = ROLE_PATHWAYS.some((pathway) => pathway.skills.some((skill) => skill.key === key));
  if (!known || !COMPETENCY_SCALE.some((item) => item.value === level)) return;

  await connectToDatabase();
  await LearningCompetency.findOneAndUpdate(
    { userId: user.id, competencyKey: key },
    { $set: { level } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  revalidatePath('/learn/toolbox');
}

export async function submitLearningCheckpoint(
  _previousState: LearningCheckpointActionState,
  formData: FormData
): Promise<LearningCheckpointActionState> {
  const user = await getSessionUser();
  if (!user) redirect('/sign-in');

  const lessonId = String(formData.get('lessonId') ?? '');
  const checkpointId = getLearningCheckpointId(lessonId);
  const submissionId = String(formData.get('submissionId') ?? '');
  const answer = String(formData.get('answer') ?? '');
  const validSubmissionId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(submissionId);

  const failure = (message: string): LearningCheckpointActionState => ({ status: 'error', message, submissionId });
  if (!LESSON_IDS.has(lessonId) || !checkpointId || !validSubmissionId) return failure('This checkpoint could not be identified. Refresh the lesson and try again.');
  if (!answer.trim()) return failure('Write a response before saving it.');
  if (answer.length > 5000) return failure('Keep your response to 5,000 characters or fewer.');

  try {
    await connectToDatabase();
    const filter = { userId: user.id, submissionId };
    let attempt: Pick<LearningCheckpointAttemptRecord, 'lessonId' | 'checkpointId' | 'answer'> | null = null;
    try {
      attempt = await LearningCheckpointAttempt.create({
        userId: user.id,
        lessonId,
        checkpointId,
        submissionId,
        answer,
        resultStatus: 'not_assessed',
        rubricVersion: null,
      });
    } catch (error) {
      if ((error as { code?: number })?.code !== 11000) throw error;
      attempt = await LearningCheckpointAttempt.findOne(filter).select('lessonId checkpointId answer');
    }

    if (!attempt || attempt.lessonId !== lessonId || attempt.checkpointId !== checkpointId) {
      return failure('This response could not be matched to the checkpoint. Refresh the lesson and try again.');
    }
    if (attempt.answer !== answer) {
      return { status: 'error', message: 'This response was already saved. Submit again to save your edits as a new attempt.', submissionId: randomUUID() };
    }

    revalidateLessonWorkspace(lessonId);
    return {
      status: 'success',
      message: 'Response saved. It is not scored and does not change your competency rating.',
      submissionId: randomUUID(),
    };
  } catch {
    return failure('Your response was not saved. Keep it here and try again.');
  }
}

export async function submitLearningPracticalAttempt(
  _previousState: LearningPracticalAttemptActionState,
  formData: FormData
): Promise<LearningPracticalAttemptActionState> {
  const user = await getSessionUser();
  if (!user) redirect('/sign-in');

  const lessonId = String(formData.get('lessonId') ?? '');
  const submissionId = String(formData.get('submissionId') ?? '');
  const response = String(formData.get('response') ?? '').trim();
  const task = getLearningPracticalTask(lessonId);
  const validSubmissionId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(submissionId);
  const failure = (message: string): LearningPracticalAttemptActionState => ({ status: 'error', message, submissionId });

  if (!LESSON_IDS.has(lessonId) || !task || !validSubmissionId) return failure('This practical task could not be identified. Refresh the lesson and try again.');
  if (!user.teamRole || isAlumniRole(user.teamRole) || isAdminRole(user.teamRole)) return failure('Practical submissions are available to current committee members.');
  if (!response) return failure('Add your practical work before submitting it.');
  if (response.length > 10000) return failure('Keep your submission to 10,000 characters or fewer.');

  try {
    await connectToDatabase();
    let attempt: Pick<LearningAssessmentAttemptRecord, 'lessonId' | 'taskVersion' | 'taskPrompt' | 'response' | 'teamRoleAtSubmission' | 'departmentAtSubmission'> | null = null;
    try {
      attempt = await LearningAssessmentAttempt.create({
        userId: user.id,
        memberNameAtSubmission: user.name.slice(0, 120),
        teamRoleAtSubmission: user.teamRole,
        departmentAtSubmission: user.department ?? 'global',
        lessonId,
        submissionId,
        taskVersion: task.version,
        taskPrompt: task.prompt,
        response,
      });
    } catch (error) {
      if ((error as { code?: number })?.code !== 11000) throw error;
      attempt = await LearningAssessmentAttempt.findOne({ userId: user.id, submissionId })
        .select('lessonId taskVersion taskPrompt response teamRoleAtSubmission departmentAtSubmission');
    }

    if (!attempt || attempt.lessonId !== lessonId || attempt.taskVersion !== task.version || attempt.taskPrompt !== task.prompt ||
      attempt.teamRoleAtSubmission !== user.teamRole || attempt.departmentAtSubmission !== (user.department ?? 'global')) {
      return failure('This submission ID was already used. Refresh the lesson to start a new attempt.');
    }
    if (attempt.response !== response) {
      return { status: 'error', message: 'This attempt is already saved. Submit edits as a new attempt.', submissionId: randomUUID() };
    }

    revalidateLessonWorkspace(lessonId);
    revalidatePath('/learn/assessments/review');
    return {
      status: 'success',
      message: 'Your practical attempt was submitted. It is not scored and does not change your competency rating or role.',
      submissionId: randomUUID(),
    };
  } catch {
    return failure('Your practical attempt was not saved. Keep your work here and try again.');
  }
}

export async function saveLearningLessonNote(
  _previousState: LearningNoteActionState,
  formData: FormData
): Promise<LearningNoteActionState> {
  const user = await getSessionUser();
  if (!user) redirect('/sign-in');

  const lessonId = String(formData.get('lessonId') ?? '');
  const body = String(formData.get('body') ?? '');
  if (!LESSON_IDS.has(lessonId)) return { status: 'error', message: 'This lesson could not be identified. Refresh the page and try again.' };
  if (!body.trim()) return { status: 'error', message: 'Write a note or use Delete note to remove the saved note.' };
  if (body.length > 12000) return { status: 'error', message: 'Keep your note to 12,000 characters or fewer.' };

  try {
    await connectToDatabase();
    const note = await LearningLessonNote.findOneAndUpdate(
      { userId: user.id, lessonId },
      { $set: { body } },
      { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true }
    ).select('updatedAt');
    revalidateLessonWorkspace(lessonId);
    return { status: 'success', message: 'Your private note is saved.', savedAt: note?.updatedAt?.toISOString(), savedBody: body };
  } catch {
    return { status: 'error', message: 'Your note was not saved. Your text is still here; try again.' };
  }
}

export async function deleteLearningLessonNote(
  _previousState: LearningNoteActionState,
  formData: FormData
): Promise<LearningNoteActionState> {
  const user = await getSessionUser();
  if (!user) redirect('/sign-in');

  const lessonId = String(formData.get('lessonId') ?? '');
  if (!LESSON_IDS.has(lessonId)) return { status: 'error', message: 'This lesson could not be identified. Refresh the page and try again.' };

  try {
    await connectToDatabase();
    await LearningLessonNote.deleteOne({ userId: user.id, lessonId });
    revalidateLessonWorkspace(lessonId);
    return { status: 'success', message: 'Your private note was deleted.', deletedAt: new Date().toISOString() };
  } catch {
    return { status: 'error', message: 'Your note was not deleted. Try again.' };
  }
}
