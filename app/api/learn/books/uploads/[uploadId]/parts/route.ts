import { createHash } from 'node:crypto';
import { getSessionUser } from '@/lib/better-auth/session';
import { isAdminRole } from '@/lib/markets';
import { connectToDatabase } from '@/database/mongoose';
import { LearningBook } from '@/database/models/learning-book.model';
import { LearningBookUploadPart } from '@/database/models/learning-book-upload-part.model';

export const runtime = 'nodejs';

const UPLOAD_PART_SIZE = 3 * 1024 * 1024;

async function readBodyWithinLimit(request: Request, maximum: number): Promise<Buffer | null> {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const chunks: Buffer[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maximum) {
      await reader.cancel();
      return null;
    }
    chunks.push(Buffer.from(value));
  }
  return total ? Buffer.concat(chunks, total) : null;
}

export async function PUT(request: Request, { params }: { params: Promise<{ uploadId: string }> }) {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: 'Sign in required.' }, { status: 401 });
  if (!isAdminRole(user.teamRole)) return Response.json({ error: 'Only administrators can upload shared learning books.' }, { status: 403 });

  const { uploadId } = await params;
  const partNumber = Number(new URL(request.url).searchParams.get('part'));
  if (!/^[0-9a-f-]{36}$/i.test(uploadId) || !Number.isInteger(partNumber) || partNumber < 0) {
    return Response.json({ error: 'This upload part could not be identified.' }, { status: 400 });
  }
  const announcedLength = Number(request.headers.get('content-length') ?? 0);
  if (announcedLength > UPLOAD_PART_SIZE) return Response.json({ error: 'Upload each part in smaller pieces.' }, { status: 413 });

  await connectToDatabase();
  const book = await LearningBook.findOne({ uploadId, uploadedBy: user.id, indexStatus: 'uploading' }).select('_id fileSize expectedParts');
  if (!book || partNumber >= book.expectedParts) return Response.json({ error: 'This book upload is no longer available.' }, { status: 404 });

  const data = await readBodyWithinLimit(request, UPLOAD_PART_SIZE);
  const expectedLength = Math.min(UPLOAD_PART_SIZE, book.fileSize - partNumber * UPLOAD_PART_SIZE);
  if (!data || data.length !== expectedLength) return Response.json({ error: 'This upload part was incomplete. Please retry it.' }, { status: 400 });

  const sha256 = createHash('sha256').update(data).digest('hex');
  const existing = await LearningBookUploadPart.findOne({ uploadId, partNumber }).select('sha256');
  if (existing) {
    return existing.sha256 === sha256
      ? Response.json({ saved: true, partNumber })
      : Response.json({ error: 'A different part is already saved here. Restart this upload.' }, { status: 409 });
  }

  try {
    await LearningBookUploadPart.create({ uploadId, bookId: String(book._id), partNumber, sha256, data });
  } catch (error) {
    if ((error as { code?: number })?.code !== 11000) throw error;
    const duplicate = await LearningBookUploadPart.findOne({ uploadId, partNumber }).select('sha256');
    if (!duplicate || duplicate.sha256 !== sha256) return Response.json({ error: 'A different part is already saved here. Restart this upload.' }, { status: 409 });
  }

  return Response.json({ saved: true, partNumber });
}
