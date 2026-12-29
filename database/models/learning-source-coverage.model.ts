import { Schema, model, models, type Document, type Model } from 'mongoose';

export interface LearningSourceCoverageRecord extends Document {
  userId: string;
  lessonId: string;
  sourceId: string;
  covered: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const LearningSourceCoverageSchema = new Schema<LearningSourceCoverageRecord>(
  {
    userId: { type: String, required: true, immutable: true },
    lessonId: { type: String, required: true, immutable: true },
    sourceId: { type: String, required: true, immutable: true },
    covered: { type: Boolean, default: false, required: true },
  },
  { timestamps: true }
);

LearningSourceCoverageSchema.index({ userId: 1, lessonId: 1, sourceId: 1 }, { unique: true });

export const LearningSourceCoverage: Model<LearningSourceCoverageRecord> =
  (models?.LearningSourceCoverage as Model<LearningSourceCoverageRecord>) || model<LearningSourceCoverageRecord>('LearningSourceCoverage', LearningSourceCoverageSchema);
