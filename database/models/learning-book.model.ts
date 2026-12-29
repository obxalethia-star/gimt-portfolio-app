import { Schema, model, models, Types, type Document, type Model } from 'mongoose';

export type LearningBookIndexStatus = 'uploading' | 'queued' | 'indexing' | 'ready' | 'failed';

export interface LearningBookRecord extends Document {
  title: string;
  author: string;
  publisher: string;
  edition: string;
  courseTags: string[];
  chapterMap: { title: string; startPage: number }[];
  fileName: string;
  fileSize: number;
  uploadId: string;
  expectedParts: number;
  uploadExpiresAt: Date | null;
  storageFileId: Types.ObjectId | null;
  indexStatus: LearningBookIndexStatus;
  pageCount: number | null;
  indexMessage: string | null;
  visibility: 'members';
  uploadedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

const LearningBookSchema = new Schema<LearningBookRecord>(
  {
    title: { type: String, required: true, maxlength: 160 },
    author: { type: String, required: true, maxlength: 120 },
    publisher: { type: String, default: '', maxlength: 120 },
    edition: { type: String, default: '', maxlength: 80 },
    courseTags: { type: [String], default: [], validate: (tags: string[]) => tags.length <= 8 },
    chapterMap: {
      type: [{ title: { type: String, required: true, maxlength: 160 }, startPage: { type: Number, required: true, min: 1 } }],
      default: [],
      validate: (chapters: { title: string; startPage: number }[]) => chapters.length <= 100,
    },
    fileName: { type: String, required: true, maxlength: 150 },
    fileSize: { type: Number, required: true, min: 1, max: 50 * 1024 * 1024 },
    uploadId: { type: String, required: true, maxlength: 36 },
    expectedParts: { type: Number, required: true, min: 1, max: 20 },
    uploadExpiresAt: { type: Date, default: () => new Date(Date.now() + 48 * 60 * 60 * 1000) },
    storageFileId: { type: Schema.Types.ObjectId, default: null },
    indexStatus: { type: String, enum: ['uploading', 'queued', 'indexing', 'ready', 'failed'], default: 'uploading', required: true },
    pageCount: { type: Number, default: null, min: 1 },
    indexMessage: { type: String, default: null, maxlength: 240 },
    visibility: { type: String, enum: ['members'], default: 'members', required: true },
    uploadedBy: { type: String, required: true },
  },
  { timestamps: true }
);

LearningBookSchema.index({ uploadId: 1 }, { unique: true });
LearningBookSchema.index({ visibility: 1, indexStatus: 1, courseTags: 1, createdAt: -1 });
LearningBookSchema.index({ uploadExpiresAt: 1 }, { expireAfterSeconds: 0 });

export const LearningBook: Model<LearningBookRecord> =
  (models?.LearningBook as Model<LearningBookRecord>) || model<LearningBookRecord>('LearningBook', LearningBookSchema);
