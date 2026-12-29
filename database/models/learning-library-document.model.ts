import { Schema, model, models, type Document, type Model } from 'mongoose';

export type LearningDocumentKind = 'handover' | 'proposal' | 'minutes' | 'brief';
export type LearningDocumentVisibility = 'members' | 'administrators';

export interface LearningLibraryDocumentRecord extends Document {
  title: string;
  kind: LearningDocumentKind;
  teamScope: string;
  visibility: LearningDocumentVisibility;
  fileName: string;
  mimeType: string;
  fileSize: number;
  data: Buffer;
  uploadedBy: string;
  createdAt: Date;
}

const LearningLibraryDocumentSchema = new Schema<LearningLibraryDocumentRecord>(
  {
    title: { type: String, required: true, maxlength: 120 },
    kind: { type: String, enum: ['handover', 'proposal', 'minutes', 'brief'], required: true },
    teamScope: { type: String, required: true, maxlength: 50 },
    visibility: { type: String, enum: ['members', 'administrators'], default: 'members', required: true },
    fileName: { type: String, required: true, maxlength: 150 },
    mimeType: { type: String, enum: ['application/pdf'], default: 'application/pdf', required: true },
    fileSize: { type: Number, required: true, max: 10 * 1024 * 1024 },
    data: { type: Buffer, required: true },
    uploadedBy: { type: String, required: true, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

LearningLibraryDocumentSchema.index({ kind: 1, teamScope: 1, visibility: 1, createdAt: -1 });

export const LearningLibraryDocument: Model<LearningLibraryDocumentRecord> =
  (models?.LearningLibraryDocument as Model<LearningLibraryDocumentRecord>) || model<LearningLibraryDocumentRecord>('LearningLibraryDocument', LearningLibraryDocumentSchema);
