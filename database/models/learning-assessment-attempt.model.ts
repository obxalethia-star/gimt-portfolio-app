import { Schema, model, models, type Document, type Model } from 'mongoose';
import type { Department } from '@/lib/markets';

export interface LearningAssessmentAttemptRecord extends Document {
  userId: string;
  memberNameAtSubmission: string;
  teamRoleAtSubmission: string;
  departmentAtSubmission: Department;
  lessonId: string;
  submissionId: string;
  taskVersion: string;
  taskPrompt: string;
  response: string;
  createdAt: Date;
}

const LearningAssessmentAttemptSchema = new Schema<LearningAssessmentAttemptRecord>(
  {
    userId: { type: String, required: true, immutable: true },
    memberNameAtSubmission: { type: String, required: true, maxlength: 120, immutable: true },
    teamRoleAtSubmission: { type: String, required: true, maxlength: 80, immutable: true },
    departmentAtSubmission: { type: String, enum: ['global', 'local', 'both'], required: true, immutable: true },
    lessonId: { type: String, required: true, maxlength: 120, immutable: true },
    submissionId: { type: String, required: true, maxlength: 36, immutable: true },
    taskVersion: { type: String, required: true, maxlength: 40, immutable: true },
    taskPrompt: { type: String, required: true, maxlength: 5000, immutable: true },
    response: { type: String, required: true, maxlength: 10000, immutable: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

LearningAssessmentAttemptSchema.index({ userId: 1, submissionId: 1 }, { unique: true });
LearningAssessmentAttemptSchema.index({ userId: 1, lessonId: 1, createdAt: -1 });
LearningAssessmentAttemptSchema.index({ teamRoleAtSubmission: 1, departmentAtSubmission: 1, createdAt: 1 });

export const LearningAssessmentAttempt: Model<LearningAssessmentAttemptRecord> =
  (models?.LearningAssessmentAttempt as Model<LearningAssessmentAttemptRecord>) ||
  model<LearningAssessmentAttemptRecord>('LearningAssessmentAttempt', LearningAssessmentAttemptSchema);
