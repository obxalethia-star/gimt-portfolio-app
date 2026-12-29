import 'server-only';
import type { FilterQuery } from 'mongoose';
import { connectToDatabase } from '@/database/mongoose';
import { LearningProgress } from '@/database/models/learning-progress.model';
import { LearningCompetency } from '@/database/models/learning-competency.model';
import { LearningCheckpointAttempt } from '@/database/models/learning-checkpoint-attempt.model';
import { LearningAssessmentAttempt, type LearningAssessmentAttemptRecord } from '@/database/models/learning-assessment-attempt.model';
import { LearningLessonNote } from '@/database/models/learning-lesson-note.model';
import { LearningSourceCoverage } from '@/database/models/learning-source-coverage.model';
import { LESSON_IDS } from '@/lib/learning/content';
import { EXECUTIVE_ROLES, LEADERSHIP_ROLES, departmentLabel, isMarketKey, isOversightRole, roleLabel } from '@/lib/markets';

export async function getLearningProgress(userId: string) {
  await connectToDatabase();
  return LearningProgress.find({ userId, lessonId: { $in: [...LESSON_IDS] } }).select('lessonId status completedAt updatedAt lastOpenedAt').sort({ updatedAt: -1 }).lean();
}

export async function getLatestLearningOpen(userId: string, withinDays = 14) {
  await connectToDatabase();
  const openedAfter = new Date(Date.now() - withinDays * 24 * 60 * 60 * 1000);
  return LearningProgress.findOne({
    userId,
    lessonId: { $in: [...LESSON_IDS] },
    lastOpenedAt: { $gte: openedAfter },
  })
    .select('lessonId lastOpenedAt')
    .sort({ lastOpenedAt: -1 })
    .lean();
}

export async function getMemberPortalColleagues(currentUserId: string) {
  const mongoose = await connectToDatabase();
  const db = mongoose.connection.db;
  if (!db) return [];

  const members = await db.collection('user')
    .find(
      { _id: { $ne: currentUserId }, teamRole: { $ne: 'administrator' } },
      { projection: { _id: 1, name: 1, teamRole: 1, department: 1, image: 1 } },
    )
    .sort({ name: 1 })
    .limit(5)
    .toArray();

  return members.map((member) => ({
    id: String(member._id),
    name: String(member.name ?? 'Member'),
    role: roleLabel(String(member.teamRole ?? '')),
    department: departmentLabel(String(member.department ?? '')),
    image: typeof member.image === 'string' ? member.image : null,
  }));
}

export async function getLearningCompetencies(userId: string) {
  await connectToDatabase();
  return LearningCompetency.find({ userId }).select('competencyKey level updatedAt').lean();
}

export async function getLearningLessonNote(userId: string, lessonId: string) {
  await connectToDatabase();
  const note = await LearningLessonNote.findOne({ userId, lessonId }).select('body updatedAt').lean();
  if (!note) return { body: '', updatedAt: null };
  return { body: String(note.body ?? ''), updatedAt: note.updatedAt ? new Date(note.updatedAt).toISOString() : null };
}

export async function getLearningLessonSourceCoverage(userId: string, lessonId: string) {
  await connectToDatabase();
  const records = await LearningSourceCoverage.find({ userId, lessonId, covered: true }).select('sourceId').lean();
  return records.map((record) => String(record.sourceId));
}

export async function getLearningCheckpointAttempts(userId: string, lessonId: string, checkpointId: string) {
  await connectToDatabase();
  const attempts = await LearningCheckpointAttempt.find({ userId, lessonId, checkpointId })
    .select('answer resultStatus createdAt')
    .sort({ createdAt: -1 })
    .limit(10)
    .lean();

  return attempts.map((attempt) => ({
    answer: String(attempt.answer),
    resultStatus: attempt.resultStatus,
    submittedAt: new Date(attempt.createdAt).toISOString(),
  }));
}

export function canReviewLearningAssessments(user: Pick<User, 'teamRole' | 'department'> | null | undefined) {
  if (!user?.teamRole) return false;
  if (isOversightRole(user.teamRole)) return true;
  return isMarketKey(user.department) && user.teamRole === EXECUTIVE_ROLES[user.department];
}

export async function getLearningAssessmentAttempts(userId: string, lessonId: string) {
  await connectToDatabase();
  const attempts = await LearningAssessmentAttempt.find({ userId, lessonId })
    .select('response createdAt')
    .sort({ createdAt: -1 })
    .limit(10)
    .lean();

  return attempts.map((attempt) => ({
    response: String(attempt.response),
    submittedAt: new Date(attempt.createdAt).toISOString(),
  }));
}

export async function getLearningAssessmentReviewQueue(viewer: User) {
  if (!canReviewLearningAssessments(viewer)) return null;
  await connectToDatabase();

  let filter: FilterQuery<LearningAssessmentAttemptRecord>;
  if (isOversightRole(viewer.teamRole)) {
    filter = { userId: { $ne: viewer.id }, teamRoleAtSubmission: { $in: LEADERSHIP_ROLES } };
  } else if (isMarketKey(viewer.department) && viewer.teamRole === EXECUTIVE_ROLES[viewer.department]) {
    filter = { userId: { $ne: viewer.id }, departmentAtSubmission: viewer.department, teamRoleAtSubmission: { $nin: LEADERSHIP_ROLES } };
  } else {
    return null;
  }

  const attempts = await LearningAssessmentAttempt.find(filter)
    .select('memberNameAtSubmission teamRoleAtSubmission departmentAtSubmission lessonId taskPrompt response createdAt')
    .sort({ createdAt: 1 })
    .limit(100)
    .lean();

  return attempts.map((attempt) => ({
    id: String(attempt._id),
    memberName: String(attempt.memberNameAtSubmission),
    teamRole: roleLabel(String(attempt.teamRoleAtSubmission)),
    department: departmentLabel(String(attempt.departmentAtSubmission)),
    lessonId: String(attempt.lessonId),
    taskPrompt: String(attempt.taskPrompt),
    response: String(attempt.response),
    submittedAt: new Date(attempt.createdAt).toISOString(),
  }));
}

export async function getCommitteeProgress() {
  await connectToDatabase();
  const [counts, members] = await Promise.all([
    LearningProgress.aggregate<{ _id: string; done: number; total: number }>([
      { $match: { lessonId: { $in: [...LESSON_IDS] } } },
      { $group: { _id: '$userId', total: { $sum: 1 }, done: { $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] } } } },
    ]),
    // Keep the member query lean and omit personal profile fields not needed for this view.
    (async () => {
      const mongoose = await connectToDatabase();
      const db = mongoose.connection.db;
      if (!db) return [];
      return db.collection('user').find({}, { projection: { _id: 1, name: 1, teamRole: 1, department: 1 } }).sort({ name: 1 }).toArray();
    })(),
  ]);
  const byUser = new Map(counts.map((item) => [item._id, item]));
  return members.map((member) => {
    const userId = String(member._id);
    const count = byUser.get(userId);
    return { id: userId, name: String(member.name ?? 'Member'), role: String(member.teamRole ?? 'Member'), department: String(member.department ?? 'global'), done: count?.done ?? 0, total: count?.total ?? 0 };
  });
}
