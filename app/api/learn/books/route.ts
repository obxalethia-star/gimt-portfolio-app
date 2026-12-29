import { getSessionUser } from '@/lib/better-auth/session';
import { isAdminRole } from '@/lib/markets';
import { connectToDatabase } from '@/database/mongoose';
import { LearningBook } from '@/database/models/learning-book.model';

export const runtime = 'nodejs';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: 'Sign in required.' }, { status: 401 });
  await connectToDatabase();

  const filter = isAdminRole(user.teamRole)
    ? { visibility: 'members' as const }
    : { visibility: 'members' as const, indexStatus: 'ready' as const };
  const books = await LearningBook.find(filter)
    .select('title author publisher edition courseTags chapterMap fileName fileSize indexStatus pageCount indexMessage createdAt')
    .sort({ title: 1 })
    .lean();

  return Response.json({ books: books.map((book) => ({
    id: String(book._id),
    title: book.title,
    author: book.author,
    publisher: book.publisher,
    edition: book.edition,
    courseTags: book.courseTags,
    chapterMap: book.chapterMap,
    fileName: book.fileName,
    fileSize: book.fileSize,
    indexStatus: book.indexStatus,
    pageCount: book.pageCount,
    indexMessage: isAdminRole(user.teamRole) ? book.indexMessage : null,
    createdAt: book.createdAt,
  })) });
}
