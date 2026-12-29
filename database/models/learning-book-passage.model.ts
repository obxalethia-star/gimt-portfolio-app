import { Schema, model, models, Types, type Document, type Model } from 'mongoose';

export interface LearningBookPassageRecord extends Document {
  bookId: Types.ObjectId;
  pageNumber: number;
  passageNumber: number;
  text: string;
}

const LearningBookPassageSchema = new Schema<LearningBookPassageRecord>(
  {
    bookId: { type: Schema.Types.ObjectId, required: true, index: true },
    pageNumber: { type: Number, required: true, min: 1 },
    passageNumber: { type: Number, required: true, min: 0 },
    text: { type: String, required: true, maxlength: 2600 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

LearningBookPassageSchema.index({ text: 'text' });
LearningBookPassageSchema.index({ bookId: 1, pageNumber: 1, passageNumber: 1 }, { unique: true });

export const LearningBookPassage: Model<LearningBookPassageRecord> =
  (models?.LearningBookPassage as Model<LearningBookPassageRecord>) || model<LearningBookPassageRecord>('LearningBookPassage', LearningBookPassageSchema);
