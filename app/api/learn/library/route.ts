import { getSessionUser } from '@/lib/better-auth/session';
import { isAdminRole } from '@/lib/markets';
import { connectToDatabase } from '@/database/mongoose';
import { LearningLibraryDocument } from '@/database/models/learning-library-document.model';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const TEAM_SCOPES = new Set(['Executive Committee', 'Global Markets', 'Local Markets', 'Marketing', 'Treasury', 'Corporate Relations', 'Editorial', 'Society-wide']);
const ADMIN_KINDS = new Set(['proposal', 'minutes', 'brief']);

export async function GET() {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: 'Sign in required' }, { status: 401 });
  await connectToDatabase();
  const filter = isAdminRole(user.teamRole) ? {} : { visibility: 'members' };
  const documents = await LearningLibraryDocument.find(filter).select('title kind teamScope visibility fileName fileSize uploadedBy createdAt').sort({ createdAt: -1 }).lean();
  return Response.json({ documents: documents.map((doc) => ({ id: String(doc._id), title: doc.title, kind: doc.kind, teamScope: doc.teamScope, visibility: doc.visibility, fileName: doc.fileName, fileSize: doc.fileSize, createdAt: doc.createdAt, mine: doc.uploadedBy === user.id })) });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: 'Sign in required' }, { status: 401 });
  const isAdmin = isAdminRole(user.teamRole);
  const form = await request.formData();
  const title = String(form.get('title') ?? '').trim().slice(0, 120);
  const kind = String(form.get('kind') ?? 'handover');
  const teamScope = String(form.get('teamScope') ?? 'Society-wide');
  const visibility = String(form.get('visibility') ?? 'members');
  const upload = form.get('document');
  if (!(upload instanceof File) || upload.size === 0) return Response.json({ error: 'Choose a PDF document.' }, { status: 400 });
  if (!title) return Response.json({ error: 'Add a document title.' }, { status: 400 });
  if (!['handover', 'proposal', 'minutes', 'brief'].includes(kind) || !TEAM_SCOPES.has(teamScope)) return Response.json({ error: 'Choose a valid document type and team.' }, { status: 400 });
  if (!['members', 'administrators'].includes(visibility)) return Response.json({ error: 'Choose a valid visibility.' }, { status: 400 });
  if (!isAdmin && (kind !== 'handover' || visibility !== 'members')) return Response.json({ error: 'Members can add handover PDFs to the member library.' }, { status: 403 });
  if (ADMIN_KINDS.has(kind) && !isAdmin) return Response.json({ error: 'Only administrators can add programme records.' }, { status: 403 });
  if (upload.type !== 'application/pdf') return Response.json({ error: 'Upload a PDF.' }, { status: 415 });
  if (upload.size > MAX_FILE_SIZE) return Response.json({ error: 'Document must be 10 MB or smaller.' }, { status: 413 });

  const data = Buffer.from(await upload.arrayBuffer());
  if (data.length < 5 || data.toString('ascii', 0, 5) !== '%PDF-') return Response.json({ error: 'The file contents are not a valid PDF.' }, { status: 415 });
  await connectToDatabase();
  const ownDocs = await LearningLibraryDocument.countDocuments({ uploadedBy: user.id });
  if (ownDocs >= 25) return Response.json({ error: 'You can upload up to 25 library documents.' }, { status: 400 });
  const safeName = upload.name.replace(/[\u0000-\u001f\\/]+/g, '-').slice(0, 150) || 'document.pdf';
  const created = await LearningLibraryDocument.create({ title, kind, teamScope, visibility, fileName: safeName, mimeType: 'application/pdf', fileSize: upload.size, data, uploadedBy: user.id });
  return Response.json({ id: String(created._id) }, { status: 201 });
}
