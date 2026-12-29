'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { ArrowDownToLine, FileBadge2, LoaderCircle, Upload } from 'lucide-react';

type Certificate = { id: string; name: string; mimeType: string; fileSize: number; createdAt: string };

export default function CertificateUpload() {
  const [items, setItems] = useState<Certificate[]>([]);
  const [message, setMessage] = useState('Loading your private certificate list…');
  const [busy, setBusy] = useState(false);

  async function getCertificates(): Promise<Certificate[]> {
    const response = await fetch('/api/learn/certificates', { cache: 'no-store' });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error ?? 'Could not load certificates.');
    return result.certificates as Certificate[];
  }

  async function load() {
    try {
      const certificates = await getCertificates();
      setItems(certificates);
      setMessage(certificates.length ? '' : 'No certificates uploaded yet.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not load certificates.'); }
  }

  useEffect(() => {
    let active = true;
    getCertificates()
      .then((certificates) => {
        if (!active) return;
        setItems(certificates);
        setMessage(certificates.length ? '' : 'No certificates uploaded yet.');
      })
      .catch((error: unknown) => {
        if (active) setMessage(error instanceof Error ? error.message : 'Could not load certificates.');
      });
    return () => { active = false; };
  }, []);

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setMessage('');
    try {
      const formData = new FormData(form);
      const response = await fetch('/api/learn/certificates', { method: 'POST', body: formData });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? 'Upload failed.');
      form.reset();
      await load();
      setMessage('Certificate added to your private profile.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Upload failed.'); }
    finally { setBusy(false); }
  }

  return <section className="learn-certificates"><div className="learn-cert-heading"><div><span className="site-eyebrow">PRIVATE PROFILE / EVIDENCE</span><h2>Your certificates</h2><p>Files are visible only to you. Upload a PDF, JPG or PNG up to 4 MB.</p></div><FileBadge2 size={26}/></div>
    <form className="learn-upload-form" onSubmit={handleUpload}><label htmlFor="certificate-file">Choose certificate <span>PDF, JPG or PNG · 4 MB max</span></label><input id="certificate-file" name="certificate" type="file" accept="application/pdf,image/jpeg,image/png" required/><button type="submit" disabled={busy}>{busy ? <LoaderCircle className="learn-spin" size={15}/> : <Upload size={15}/>} Upload privately</button></form>
    {message && <p className="learn-upload-message" role="status">{message}</p>}
    {items.length > 0 && <ul className="learn-certificate-list">{items.map((certificate) => <li key={certificate.id}><FileBadge2 size={17}/><span><strong>{certificate.name}</strong><small>{new Date(certificate.createdAt).toLocaleDateString()} · {(certificate.fileSize / 1024).toFixed(0)} KB</small></span><a href={`/api/learn/certificates/${certificate.id}`} aria-label={`Download ${certificate.name}`}><ArrowDownToLine size={16}/></a></li>)}</ul>}
    <p className="learn-privacy-note">Certificate files are stored with your member ID. Other members cannot list or download them.</p>
  </section>;
}
