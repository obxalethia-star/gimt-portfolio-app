import { getSessionUser } from '@/lib/better-auth/session';
import { connectToDatabase } from '@/database/mongoose';
import { LearningCertificate } from '@/database/models/learning-certificate.model';

const MAX_FILE_SIZE = 4 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png']);

function validFileSignature(type: string, bytes: Uint8Array) {
  if (type === 'application/pdf') return bytes.length > 4 && String.fromCharCode(...bytes.slice(0, 5)) === '%PDF-';
  if (type === 'image/png') return bytes.length > 8 && [137, 80, 78, 71, 13, 10, 26, 10].every((value, index) => bytes[index] === value);
  if (type === 'image/jpeg') return bytes.length > 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  return false;
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: 'Sign in required' }, { status: 401 });
  await connectToDatabase();
  const docs = await LearningCertificate.find({ userId: user.id }).select('name mimeType fileSize createdAt').sort({ createdAt: -1 }).lean();
  return Response.json({ certificates: docs.map((doc) => ({ id: String(doc._id), name: doc.name, mimeType: doc.mimeType, fileSize: doc.fileSize, createdAt: doc.createdAt })) });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: 'Sign in required' }, { status: 401 });

  const form = await request.formData();
  const upload = form.get('certificate');
  if (!(upload instanceof File) || upload.size === 0) return Response.json({ error: 'Choose a certificate file.' }, { status: 400 });
  if (upload.size > MAX_FILE_SIZE) return Response.json({ error: 'File must be 4 MB or smaller.' }, { status: 413 });
  if (!ALLOWED_TYPES.has(upload.type)) return Response.json({ error: 'Upload a PDF, JPG or PNG.' }, { status: 415 });

  const buffer = Buffer.from(await upload.arrayBuffer());
  if (!validFileSignature(upload.type, buffer)) return Response.json({ error: 'The file contents do not match the selected file type.' }, { status: 415 });

  await connectToDatabase();
  const total = await LearningCertificate.countDocuments({ userId: user.id });
  if (total >= 20) return Response.json({ error: 'You can store up to 20 certificates.' }, { status: 400 });
  const safeName = upload.name.replace(/[\u0000-\u001f\\/]+/g, '-').slice(0, 150) || 'certificate';
  const created = await LearningCertificate.create({ userId: user.id, name: safeName, mimeType: upload.type, fileSize: upload.size, data: buffer });
  return Response.json({ certificate: { id: String(created._id), name: created.name, mimeType: created.mimeType, fileSize: created.fileSize, createdAt: created.createdAt } }, { status: 201 });
}
