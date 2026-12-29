import { isValidObjectId } from 'mongoose';
import { getSessionUser } from '@/lib/better-auth/session';
import { connectToDatabase } from '@/database/mongoose';
import { LearningCertificate } from '@/database/models/learning-certificate.model';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return new Response('Sign in required', { status: 401 });
  const { id } = await params;
  if (!isValidObjectId(id)) return new Response('Not found', { status: 404 });
  await connectToDatabase();
  const doc = await LearningCertificate.findOne({ _id: id, userId: user.id });
  if (!doc) return new Response('Not found', { status: 404 });
  const bytes = new Uint8Array(doc.data);
  return new Response(bytes, { headers: { 'Content-Type': doc.mimeType, 'Content-Length': String(doc.fileSize), 'Content-Disposition': `attachment; filename="${doc.name.replace(/["\r\n]/g, '')}"`, 'Cache-Control': 'private, no-store' } });
}
