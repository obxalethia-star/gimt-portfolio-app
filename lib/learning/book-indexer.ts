import 'server-only';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/database/mongoose';
import { LearningBook } from '@/database/models/learning-book.model';
import { LearningBookPassage } from '@/database/models/learning-book-passage.model';
import { LearningBookUploadPart } from '@/database/models/learning-book-upload-part.model';

const BUCKET_NAME = 'learningBooks';
const MAX_BOOK_SIZE = 50 * 1024 * 1024;
const MAX_BOOK_PAGES = 1200;
const MAX_EXTRACTED_CHARACTERS = 6_000_000;
const MAX_PASSAGE_CHARS = 2200;
const PASSAGE_OVERLAP_CHARS = 240;

function splitPage(text: string) {
  const passages: string[] = [];
  let start = 0;
  while (start < text.length) {
    let end = Math.min(start + MAX_PASSAGE_CHARS, text.length);
    if (end < text.length) {
      const boundary = text.lastIndexOf(' ', end);
      if (boundary > start + 800) end = boundary;
    }
    const passage = text.slice(start, end).trim();
    if (passage) passages.push(passage);
    if (end >= text.length) break;
    start = Math.max(start + 1, end - PASSAGE_OVERLAP_CHARS);
  }
  return passages;
}

async function streamGridFsToBuffer(stream: NodeJS.ReadableStream, maximum: number) {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const item of stream as AsyncIterable<Uint8Array>) {
    const chunk = Buffer.from(item);
    size += chunk.length;
    if (size > maximum) throw new Error('The stored book is larger than the supported limit.');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks, size);
}

export async function indexLearningBook(bookId: string) {
  const connection = await connectToDatabase();
  const db = connection.connection.db;
  if (!db) throw new Error('Learning book database is unavailable.');

  const book = await LearningBook.findById(bookId);
  if (!book) throw new Error('Learning book was not found.');
  if (book.indexStatus === 'ready') return { status: 'ready', pageCount: book.pageCount ?? 0 };
  if (book.indexStatus === 'uploading') throw new Error('Learning book upload has not finished.');

  const bucket = new mongoose.mongo.GridFSBucket(db, { bucketName: BUCKET_NAME });
  book.indexStatus = 'indexing';
  book.indexMessage = null;
  if (!book.storageFileId) book.storageFileId = new mongoose.Types.ObjectId();
  await book.save();
  const fileId = book.storageFileId;

  try {
    const storedFile = await db.collection(`${BUCKET_NAME}.files`).findOne({ _id: fileId }, { projection: { length: 1 } });
    if (!storedFile) {
      await db.collection(`${BUCKET_NAME}.chunks`).deleteMany({ files_id: fileId });
      const cursor = LearningBookUploadPart.find({ uploadId: book.uploadId }).sort({ partNumber: 1 }).cursor();
      let partNumber = 0;
      let receivedBytes = 0;
      const source = Readable.from((async function* () {
        for await (const part of cursor) {
          if (part.partNumber !== partNumber) throw new Error('A book upload part is missing.');
          partNumber += 1;
          receivedBytes += part.data.length;
          yield part.data;
        }
        if (partNumber !== book.expectedParts || receivedBytes !== book.fileSize) throw new Error('The book upload is incomplete.');
      })());
      const uploadStream = bucket.openUploadStream(book.fileName, { id: fileId, metadata: { bookId: String(book._id) } });
      await pipeline(source, uploadStream);
      await LearningBookUploadPart.deleteMany({ uploadId: book.uploadId });
    }

    const bytes = await streamGridFsToBuffer(bucket.openDownloadStream(fileId), MAX_BOOK_SIZE);
    if (bytes.length < 5 || bytes.toString('ascii', 0, 5) !== '%PDF-') throw new Error('The uploaded file is not a readable PDF.');

    const { extractText, getDocumentProxy } = await import('unpdf');
    const pdf = await getDocumentProxy(new Uint8Array(bytes));
    if (pdf.numPages > MAX_BOOK_PAGES) throw new Error('This PDF exceeds the supported 1,200-page indexing limit.');
    const { text, totalPages } = await extractText(pdf, { mergePages: false });
    if (!Array.isArray(text) || text.length !== totalPages) throw new Error('The PDF page text could not be read.');
    const pages = text;
    const extractedCharacters = pages.reduce((total, page) => total + page.length, 0);
    if (extractedCharacters > MAX_EXTRACTED_CHARACTERS) throw new Error('This PDF exceeds the supported searchable-text limit.');
    if (!pages.length || !pages.some((page) => page.trim())) {
      throw new Error('No selectable text was found. Scanned PDFs need OCR before they can be searched.');
    }

    const passages = pages.flatMap((page, index) => splitPage(page).map((passage, passageNumber) => ({
      bookId: book._id,
      pageNumber: index + 1,
      passageNumber,
      text: passage,
    })));

    await LearningBookPassage.deleteMany({ bookId: book._id });
    for (let index = 0; index < passages.length; index += 400) {
      await LearningBookPassage.insertMany(passages.slice(index, index + 400), { ordered: true });
    }

    const chapterMap = book.chapterMap.filter((chapter) => chapter.startPage <= pages.length);
    await LearningBook.updateOne(
      { _id: book._id },
      { $set: { indexStatus: 'ready', pageCount: pages.length, chapterMap, indexMessage: null } }
    );
    return { status: 'ready', pageCount: pages.length, passageCount: passages.length };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '';
    const safeMessage = new Set([
      'This PDF exceeds the supported 1,200-page indexing limit.',
      'This PDF exceeds the supported searchable-text limit.',
    ]).has(errorMessage)
      ? errorMessage
      : 'This PDF could not be indexed. Check that it is readable and not password-protected, then retry.';
    await LearningBookPassage.deleteMany({ bookId: book._id }).catch(() => null);
    await LearningBook.updateOne(
      { _id: book._id },
      { $set: { indexStatus: 'failed', indexMessage: safeMessage } }
    ).catch(() => null);
    throw error;
  }
}
