import { Schema, model, models, type Document, type Model } from 'mongoose';

export interface LearningBookUploadPartRecord extends Document {
  uploadId: string;
  bookId: string;
  partNumber: number;
  sha256: string;
  data: Buffer;
  expiresAt: Date;
}

const LearningBookUploadPartSchema = new Schema<LearningBookUploadPartRecord>(
  {
    uploadId: { type: String, required: true, maxlength: 36 },
    bookId: { type: String, required: true, maxlength: 24 },
    partNumber: { type: Number, required: true, min: 0, max: 19 },
    sha256: { type: String, required: true, minlength: 64, maxlength: 64 },
    data: { type: Buffer, required: true },
    expiresAt: { type: Date, required: true, default: () => new Date(Date.now() + 48 * 60 * 60 * 1000) },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

LearningBookUploadPartSchema.index({ uploadId: 1, partNumber: 1 }, { unique: true });
LearningBookUploadPartSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const LearningBookUploadPart: Model<LearningBookUploadPartRecord> =
  (models?.LearningBookUploadPart as Model<LearningBookUploadPartRecord>) || model<LearningBookUploadPartRecord>('LearningBookUploadPart', LearningBookUploadPartSchema);
