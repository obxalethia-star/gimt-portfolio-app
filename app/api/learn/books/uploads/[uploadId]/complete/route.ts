import { getSessionUser } from '@/lib/better-auth/session';
import { isAdminRole } from '@/lib/markets';
import { connectToDatabase } from '@/database/mongoose';
import { LearningBook } from '@/database/models/learning-book.model';
import { LearningBookUploadPart } from '@/database/models/learning-book-upload-part.model';
import { inngest } from '@/lib/inngest/client';

export const runtime = 'nodejs';

export async function POST(_request: Request, { params }: { params: Promise<{ uploadId: string }> }) {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: 'Sign in required.' }, { status: 401 });
  if (!isAdminRole(user.teamRole)) return Response.json({ error: 'Only administrators can finish shared book uploads.' }, { status: 403 });

  const { uploadId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(uploadId)) return Response.json({ error: 'This upload could not be identified.' }, { status: 400 });

  await connectToDatabase();
  const book = await LearningBook.findOne({ uploadId, uploadedBy: user.id });
  if (!book) return Response.json({ error: 'This book upload could not be found.' }, { status: 404 });
  if (book.indexStatus === 'ready') return Response.json({ status: 'ready', bookId: String(book._id) });

  if (book.indexStatus === 'uploading') {
    const parts = await LearningBookUploadPart.find({ uploadId }).select('partNumber data').sort({ partNumber: 1 }).lean();
    const complete = parts.length === book.expectedParts
      && parts.every((part, index) => part.partNumber === index)
      && parts.reduce((size, part) => size + part.data.byteLength, 0) === book.fileSize;
    if (!complete) return Response.json({ error: 'The upload is incomplete. Retry the missing parts, then finish again.' }, { status: 409 });
    book.indexStatus = 'queued';
    book.indexMessage = null;
    book.uploadExpiresAt = null;
    await book.save();
  }

  try {
    await inngest.send({ name: 'app/learning-book.index', data: { bookId: String(book._id) } });
    return Response.json({ status: 'queued', bookId: String(book._id) });
  } catch {
    return Response.json({ error: 'The book uploaded, but indexing could not be queued. Try Finish upload again.' }, { status: 503 });
  }
}
