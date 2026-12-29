'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { ArrowDownToLine, FileText, LoaderCircle, LockKeyhole, Upload } from 'lucide-react';

type LibraryItem = { id: string; title: string; kind: string; teamScope: string; visibility: string; fileName: string; fileSize: number; createdAt: string; mine: boolean };
const scopes = ['Executive Committee', 'Global Markets', 'Local Markets', 'Marketing', 'Treasury', 'Corporate Relations', 'Editorial', 'Society-wide'];

export default function LibraryDocuments({ isAdmin }: { isAdmin: boolean }) {
  const [documents, setDocuments] = useState<LibraryItem[]>([]);
  const [message, setMessage] = useState('Loading internal documents…');
  const [busy, setBusy] = useState(false);

  async function getDocuments(): Promise<LibraryItem[]> {
    const response = await fetch('/api/learn/library', { cache: 'no-store' });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error ?? 'Could not load the internal library.');
    return result.documents as LibraryItem[];
  }

  async function load() {
    try {
      const nextDocuments = await getDocuments();
      setDocuments(nextDocuments);
      setMessage(nextDocuments.length ? '' : 'No handover or programme documents have been added yet.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not load the internal library.'); }
  }

  useEffect(() => {
    let active = true;
    getDocuments()
      .then((nextDocuments) => {
        if (!active) return;
        setDocuments(nextDocuments);
        setMessage(nextDocuments.length ? '' : 'No handover or programme documents have been added yet.');
      })
      .catch((error: unknown) => {
        if (active) setMessage(error instanceof Error ? error.message : 'Could not load the internal library.');
      });
    return () => { active = false; };
  }, []);

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/learn/library', { method: 'POST', body: new FormData(form) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? 'Upload failed.');
      form.reset();
      await load();
      setMessage('The PDF was added to the internal library.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Upload failed.'); }
    finally { setBusy(false); }
  }

  return <section className="learn-library-manager">
    <div className="learn-library-manager-header"><div><span className="site-eyebrow">PRIVATE DOCUMENTS / PDF</span><h2>Committee handovers and programme records</h2><p>Member handovers are available to signed-in members. Restricted programme documents remain administrator-only.</p></div><LockKeyhole size={23}/></div>
    <div className="learn-library-columns"><div className="learn-library-document-list"><h3>Available to you</h3>{documents.length ? <ul>{documents.map((doc) => <li key={doc.id}><FileText size={17}/><span><strong>{doc.title}</strong><small>{doc.teamScope} · {doc.kind} · {new Date(doc.createdAt).toLocaleDateString()}{doc.visibility === 'administrators' ? ' · administrator only' : ''}</small></span><a href={`/api/learn/library/${doc.id}`} aria-label={`Download ${doc.title}`}><ArrowDownToLine size={16}/></a></li>)}</ul> : <p>{message}</p>}</div>
      <div className="learn-library-template"><span className="site-eyebrow">START HERE</span><h3>Use the shared handover outline.</h3><p>Capture work, decisions, owners, approved budgets, relationships, risks and the incoming member’s first steps.</p><a href="/api/learn/committee/template" download>Download the handover template <ArrowDownToLine size={14}/></a></div>
    </div>
    <form className="learn-library-upload" onSubmit={handleUpload}>
      <div><span className="site-eyebrow">ADD A DOCUMENT</span><h3>{isAdmin ? 'Upload an approved PDF' : 'Upload a committee handover'}</h3><p>Only PDFs up to 10 MB are accepted. Do not include passwords, API keys or personal recovery codes.</p></div>
      <div className="learn-library-fields"><label>Document title<input name="title" maxLength={120} required placeholder="e.g. Treasury 2026–27 handover"/></label><label>Team or portfolio<select name="teamScope" defaultValue="Society-wide">{scopes.map((scope) => <option key={scope}>{scope}</option>)}</select></label><label>Document type<select name="kind" defaultValue="handover"><option value="handover">Handover</option>{isAdmin && <><option value="proposal">Proposal</option><option value="minutes">Minutes</option><option value="brief">Brief</option></>}</select></label>{isAdmin && <label>Visibility<select name="visibility" defaultValue="administrators"><option value="administrators">Administrators only</option><option value="members">All signed-in members</option></select></label>}<label className="learn-library-file">PDF file<input name="document" type="file" accept="application/pdf" required/></label><button type="submit" disabled={busy}>{busy ? <LoaderCircle className="learn-spin" size={14}/> : <Upload size={14}/>} Add to library</button></div>
      {message && <p className="learn-upload-message" role="status">{message}</p>}
    </form>
  </section>;
}
