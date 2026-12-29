import { isValidObjectId } from 'mongoose';
import { getSessionUser } from '@/lib/better-auth/session';
import { isAdminRole } from '@/lib/markets';
import { connectToDatabase } from '@/database/mongoose';
import { LearningLibraryDocument } from '@/database/models/learning-library-document.model';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return new Response('Sign in required', { status: 401 });
  const { id } = await params;
  if (!isValidObjectId(id)) return new Response('Not found', { status: 404 });
  await connectToDatabase();
  const filter = isAdminRole(user.teamRole) ? { _id: id } : { _id: id, visibility: 'members' };
  const document = await LearningLibraryDocument.findOne(filter);
  if (!document) return new Response('Not found', { status: 404 });
  const bytes = new Uint8Array(document.data);
  return new Response(bytes, { headers: { 'Content-Type': 'application/pdf', 'Content-Length': String(document.fileSize), 'Content-Disposition': `attachment; filename="${document.fileName.replace(/["\r\n]/g, '')}"`, 'Cache-Control': 'private, no-store' } });
}
