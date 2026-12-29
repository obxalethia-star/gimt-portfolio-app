import { randomUUID } from 'node:crypto';
import { getSessionUser } from '@/lib/better-auth/session';
import { isAdminRole } from '@/lib/markets';
import { connectToDatabase } from '@/database/mongoose';
import { LearningBook } from '@/database/models/learning-book.model';

export const runtime = 'nodejs';

const MAX_BOOK_SIZE = 50 * 1024 * 1024;
const UPLOAD_PART_SIZE = 3 * 1024 * 1024;
const MAX_BOOKS_PER_ADMIN = 25;
const MAX_BOOKS_TOTAL = 100;

function cleanText(value: unknown, maximum: number) {
  return String(value ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, maximum);
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: 'Sign in required.' }, { status: 401 });
  if (!isAdminRole(user.teamRole)) return Response.json({ error: 'Only administrators can add shared learning books.' }, { status: 403 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'The book details could not be read.' }, { status: 400 });
  }

  const title = cleanText(body.title, 160);
  const author = cleanText(body.author, 120);
  const publisher = cleanText(body.publisher, 120);
  const edition = cleanText(body.edition, 80);
  const fileName = cleanText(body.fileName, 150).replace(/[\\/"\r\n]/g, '-');
  const fileSize = Number(body.fileSize);
  const courseTags = Array.isArray(body.courseTags)
    ? [...new Set(body.courseTags.map((tag) => cleanText(tag, 60).toLowerCase()).filter(Boolean))].slice(0, 8)
    : [];
  const chapterMap = Array.isArray(body.chapterMap)
    ? body.chapterMap.flatMap((entry) => {
        if (!entry || typeof entry !== 'object') return [];
        const chapter = entry as { title?: unknown; startPage?: unknown };
        const chapterTitle = cleanText(chapter.title, 160);
        const startPage = Number(chapter.startPage);
        return chapterTitle && Number.isInteger(startPage) && startPage > 0 ? [{ title: chapterTitle, startPage }] : [];
      }).sort((left, right) => left.startPage - right.startPage).slice(0, 100)
    : [];

  if (!title || !author) return Response.json({ error: 'Add the book title and author.' }, { status: 400 });
  if (!fileName.toLowerCase().endsWith('.pdf') || !Number.isInteger(fileSize) || fileSize < 1 || fileSize > MAX_BOOK_SIZE) {
    return Response.json({ error: 'Choose a PDF up to 50 MB.' }, { status: 413 });
  }

  await connectToDatabase();
  const existingBooks = await LearningBook.countDocuments({ uploadedBy: user.id });
  if (existingBooks >= MAX_BOOKS_PER_ADMIN) return Response.json({ error: 'You have reached the 25-book library limit.' }, { status: 400 });
  const libraryBooks = await LearningBook.countDocuments();
  if (libraryBooks >= MAX_BOOKS_TOTAL) return Response.json({ error: 'The shared learning library has reached its 100-book limit.' }, { status: 400 });
  const uploadId = randomUUID();
  const book = await LearningBook.create({
    title,
    author,
    publisher,
    edition,
    courseTags,
    chapterMap,
    fileName,
    fileSize,
    uploadId,
    expectedParts: Math.ceil(fileSize / UPLOAD_PART_SIZE),
    indexStatus: 'uploading',
    visibility: 'members',
    uploadedBy: user.id,
  });

  return Response.json({ uploadId, chunkSize: UPLOAD_PART_SIZE, expectedParts: book.expectedParts }, { status: 201 });
}
