import { Schema, model, models, type Document, type Model } from 'mongoose';

export interface LearningLessonNoteRecord extends Document {
  userId: string;
  lessonId: string;
  body: string;
  createdAt: Date;
  updatedAt: Date;
}

const LearningLessonNoteSchema = new Schema<LearningLessonNoteRecord>(
  {
    userId: { type: String, required: true, immutable: true },
    lessonId: { type: String, required: true, immutable: true },
    body: { type: String, required: true, minlength: 1, maxlength: 12000 },
  },
  { timestamps: true }
);

LearningLessonNoteSchema.index({ userId: 1, lessonId: 1 }, { unique: true });

export const LearningLessonNote: Model<LearningLessonNoteRecord> =
  (models?.LearningLessonNote as Model<LearningLessonNoteRecord>) || model<LearningLessonNoteRecord>('LearningLessonNote', LearningLessonNoteSchema);
