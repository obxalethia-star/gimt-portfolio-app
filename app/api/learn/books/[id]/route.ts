import { Readable } from 'node:stream';
import { isValidObjectId } from 'mongoose';
import mongoose from 'mongoose';
import { getSessionUser } from '@/lib/better-auth/session';
import { connectToDatabase } from '@/database/mongoose';
import { LearningBook } from '@/database/models/learning-book.model';

export const runtime = 'nodejs';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return new Response('Sign in required.', { status: 401 });

  const { id } = await params;
  if (!isValidObjectId(id)) return new Response('Not found.', { status: 404 });
  const connection = await connectToDatabase();
  const book = await LearningBook.findOne({ _id: id, visibility: 'members', indexStatus: 'ready' }).select('fileName storageFileId');
  if (!book?.storageFileId || !connection.connection.db) return new Response('Not found.', { status: 404 });

  const bucket = new mongoose.mongo.GridFSBucket(connection.connection.db, { bucketName: 'learningBooks' });
  const storedFile = await connection.connection.db.collection('learningBooks.files').findOne({ _id: book.storageFileId }, { projection: { length: 1 } });
  if (!storedFile) return new Response('Not found.', { status: 404 });

  const safeFileName = book.fileName.replace(/["\r\n\\/]/g, '-');
  const body = Readable.toWeb(bucket.openDownloadStream(book.storageFileId)) as ReadableStream<Uint8Array>;
  return new Response(body, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Length': String(storedFile.length),
      'Content-Disposition': `inline; filename="${safeFileName}"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
