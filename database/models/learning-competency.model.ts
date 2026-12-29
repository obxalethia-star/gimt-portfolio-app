import { Schema, model, models, type Document, type Model } from 'mongoose';

export interface LearningCompetencyRecord extends Document {
  userId: string;
  competencyKey: string;
  level: number;
  createdAt: Date;
  updatedAt: Date;
}

const LearningCompetencySchema = new Schema<LearningCompetencyRecord>(
  {
    userId: { type: String, required: true, index: true },
    competencyKey: { type: String, required: true },
    level: { type: Number, min: 1, max: 5, required: true },
  },
  { timestamps: true }
);

LearningCompetencySchema.index({ userId: 1, competencyKey: 1 }, { unique: true });

export const LearningCompetency: Model<LearningCompetencyRecord> =
  (models?.LearningCompetency as Model<LearningCompetencyRecord>) || model<LearningCompetencyRecord>('LearningCompetency', LearningCompetencySchema);
