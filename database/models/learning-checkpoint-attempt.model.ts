import { Schema, model, models, type Document, type Model } from 'mongoose';

export type LearningCheckpointResultStatus = 'not_assessed' | 'passed' | 'needs_review' | 'not_passed';

export interface LearningCheckpointAttemptRecord extends Document {
  userId: string;
  lessonId: string;
  checkpointId: string;
  submissionId: string;
  answer: string;
  resultStatus: LearningCheckpointResultStatus;
  rubricVersion: string | null;
  createdAt: Date;
}

const LearningCheckpointAttemptSchema = new Schema<LearningCheckpointAttemptRecord>(
  {
    userId: { type: String, required: true, immutable: true },
    lessonId: { type: String, required: true, immutable: true },
    checkpointId: { type: String, required: true, maxlength: 120, immutable: true },
    submissionId: { type: String, required: true, maxlength: 36, immutable: true },
    answer: { type: String, required: true, maxlength: 5000, immutable: true },
    resultStatus: { type: String, enum: ['not_assessed', 'passed', 'needs_review', 'not_passed'], default: 'not_assessed', required: true, immutable: true },
    rubricVersion: { type: String, default: null, maxlength: 80, immutable: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

LearningCheckpointAttemptSchema.index({ userId: 1, submissionId: 1 }, { unique: true });
LearningCheckpointAttemptSchema.index({ userId: 1, lessonId: 1, checkpointId: 1, createdAt: -1 });

export const LearningCheckpointAttempt: Model<LearningCheckpointAttemptRecord> =
  (models?.LearningCheckpointAttempt as Model<LearningCheckpointAttemptRecord>) || model<LearningCheckpointAttemptRecord>('LearningCheckpointAttempt', LearningCheckpointAttemptSchema);
