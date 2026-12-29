import 'server-only';
import { LearningBook } from '@/database/models/learning-book.model';
import { LearningBookPassage } from '@/database/models/learning-book-passage.model';
import { connectToDatabase } from '@/database/mongoose';

export type LearningBookSource = {
  id: string;
  bookId: string;
  title: string;
  author: string;
  chapter: string | null;
  pageNumber: number;
  excerpt: string;
  href: string;
  relevance: number;
};

function normalizeSearchTerms(value: string) {
  return value
    .normalize('NFKC')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .map((term) => term.trim())
    .filter((term) => term.length >= 3)
    .slice(0, 24)
    .join(' ');
}

function chapterForPage(chapters: { title: string; startPage: number }[], pageNumber: number) {
  let match: string | null = null;
  for (const chapter of chapters) {
    if (chapter.startPage > pageNumber) break;
    match = chapter.title;
  }
  return match;
}

export async function searchLearningBookPassages(query: string, maximum = 4): Promise<LearningBookSource[]> {
  const safeMaximum = Math.min(Math.max(Math.floor(maximum), 1), 4);
  const search = normalizeSearchTerms(query.slice(0, 3000));
  if (search.length < 3) return [];
  await connectToDatabase();

  const books = await LearningBook.find({ visibility: 'members', indexStatus: 'ready' })
    .select('title author chapterMap')
    .limit(100)
    .maxTimeMS(3000)
    .lean();
  if (!books.length) return [];
  const bookById = new Map(books.map((book) => [String(book._id), book]));

  const passages = await LearningBookPassage.find({ bookId: { $in: books.map((book) => book._id) }, $text: { $search: search } })
    .select({ bookId: 1, pageNumber: 1, text: 1, score: { $meta: 'textScore' } })
    .sort({ score: { $meta: 'textScore' } })
    .limit(safeMaximum * 3)
    .maxTimeMS(3000)
    .lean();
  if (!passages.length) return [];

  return passages.flatMap((passage, index) => {
    const bookId = String(passage.bookId);
    const book = bookById.get(bookId);
    if (!book) return [];
    return [{
      id: `B${index + 1}`,
      bookId,
      title: book.title,
      author: book.author,
      chapter: chapterForPage(book.chapterMap, passage.pageNumber),
      pageNumber: passage.pageNumber,
      excerpt: String(passage.text).slice(0, 2200),
      href: `/api/learn/books/${bookId}#page=${passage.pageNumber}`,
      relevance: Number((passage as typeof passage & { score?: number }).score ?? 0),
    }];
  }).slice(0, safeMaximum);
}
