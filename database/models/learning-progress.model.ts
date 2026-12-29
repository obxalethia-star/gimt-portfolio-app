import { Schema, model, models, type Document, type Model } from 'mongoose';

export type LearningStatus = 'not_started' | 'in_progress' | 'done';

export interface LearningProgressRecord extends Document {
  userId: string;
  lessonId: string;
  status: LearningStatus;
  completedAt?: Date | null;
  lastOpenedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const LearningProgressSchema = new Schema<LearningProgressRecord>(
  {
    userId: { type: String, required: true, index: true },
    lessonId: { type: String, required: true },
    status: { type: String, enum: ['not_started', 'in_progress', 'done'], default: 'in_progress', required: true },
    completedAt: { type: Date, default: null },
    lastOpenedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

LearningProgressSchema.index({ userId: 1, lessonId: 1 }, { unique: true });

export const LearningProgress: Model<LearningProgressRecord> =
  (models?.LearningProgress as Model<LearningProgressRecord>) || model<LearningProgressRecord>('LearningProgress', LearningProgressSchema);
