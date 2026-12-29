import { isValidObjectId } from 'mongoose';
import { getSessionUser } from '@/lib/better-auth/session';
import { isAdminRole } from '@/lib/markets';
import { connectToDatabase } from '@/database/mongoose';
import { LearningBook } from '@/database/models/learning-book.model';
import { inngest } from '@/lib/inngest/client';

export const runtime = 'nodejs';

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: 'Sign in required.' }, { status: 401 });
  if (!isAdminRole(user.teamRole)) return Response.json({ error: 'Only administrators can retry book indexing.' }, { status: 403 });

  const { id } = await params;
  if (!isValidObjectId(id)) return Response.json({ error: 'Book not found.' }, { status: 404 });
  await connectToDatabase();
  const book = await LearningBook.findById(id);
  if (!book) return Response.json({ error: 'Book not found.' }, { status: 404 });
  if (book.indexStatus === 'ready') return Response.json({ status: 'ready' });
  if (book.indexStatus !== 'queued' && book.indexStatus !== 'failed') {
    return Response.json({ error: 'This book cannot be requeued while its upload or indexing is still in progress.' }, { status: 409 });
  }

  book.indexStatus = 'queued';
  book.indexMessage = null;
  await book.save();
  try {
    await inngest.send({ name: 'app/learning-book.index', data: { bookId: String(book._id) } });
    return Response.json({ status: 'queued' });
  } catch {
    return Response.json({ error: 'Indexing could not be queued. Try again.' }, { status: 503 });
  }
}
