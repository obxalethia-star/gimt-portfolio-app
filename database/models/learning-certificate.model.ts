import { Schema, model, models, type Document, type Model } from 'mongoose';

export interface LearningCertificateRecord extends Document {
  userId: string;
  name: string;
  mimeType: string;
  fileSize: number;
  data: Buffer;
  createdAt: Date;
}

const LearningCertificateSchema = new Schema<LearningCertificateRecord>(
  {
    userId: { type: String, required: true, index: true },
    name: { type: String, required: true, maxlength: 150 },
    mimeType: { type: String, enum: ['application/pdf', 'image/jpeg', 'image/png'], required: true },
    fileSize: { type: Number, required: true, max: 4 * 1024 * 1024 },
    data: { type: Buffer, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

LearningCertificateSchema.index({ userId: 1, createdAt: -1 });

export const LearningCertificate: Model<LearningCertificateRecord> =
  (models?.LearningCertificate as Model<LearningCertificateRecord>) || model<LearningCertificateRecord>('LearningCertificate', LearningCertificateSchema);
