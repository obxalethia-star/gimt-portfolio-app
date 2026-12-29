import { Schema, model, models, type Document, type Model } from 'mongoose';

export interface LearningTutorUsageRecord extends Document {
  userId: string;
  bucketStart: Date;
  requestCount: number;
  expiresAt: Date;
}

const LearningTutorUsageSchema = new Schema<LearningTutorUsageRecord>(
  {
    userId: { type: String, required: true },
    bucketStart: { type: Date, required: true },
    requestCount: { type: Number, required: true, min: 1, max: 10 },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

LearningTutorUsageSchema.index({ userId: 1, bucketStart: 1 }, { unique: true });
LearningTutorUsageSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const LearningTutorUsage: Model<LearningTutorUsageRecord> =
  (models?.LearningTutorUsage as Model<LearningTutorUsageRecord>) || model<LearningTutorUsageRecord>('LearningTutorUsage', LearningTutorUsageSchema);
