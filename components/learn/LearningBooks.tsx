'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { BookOpen, ExternalLink, LoaderCircle, RefreshCw, Upload } from 'lucide-react';
import styles from '@/components/learn/LearningBooks.module.css';

type Book = {
  id: string;
  title: string;
  author: string;
  publisher: string;
  edition: string;
  courseTags: string[];
  chapterMap: { title: string; startPage: number }[];
  fileSize: number;
  indexStatus: 'uploading' | 'queued' | 'indexing' | 'ready' | 'failed';
  pageCount: number | null;
  indexMessage: string | null;
};

const MAX_BOOK_SIZE = 50 * 1024 * 1024;

export default function LearningBooks({ isAdmin }: { isAdmin: boolean }) {
  const [books, setBooks] = useState<Book[]>([]);
  const [message, setMessage] = useState('Loading the learning book library…');
  const [messageState, setMessageState] = useState<'status' | 'error'>('status');
  const [busy, setBusy] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  async function getBooks(): Promise<Book[]> {
    const response = await fetch('/api/learn/books', { cache: 'no-store' });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error ?? 'The learning books could not be loaded.');
    return result.books as Book[];
  }

  async function loadBooks(): Promise<boolean> {
    try {
      const nextBooks = await getBooks();
      setBooks(nextBooks);
      setMessage(nextBooks.length ? '' : 'No approved course books have been added yet.');
      setMessageState('status');
      return true;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'The learning books could not be loaded.');
      setMessageState('error');
      return false;
    }
  }

  useEffect(() => {
    let active = true;
    getBooks()
      .then((nextBooks) => {
        if (!active) return;
        setBooks(nextBooks);
        setMessage(nextBooks.length ? '' : 'No approved course books have been added yet.');
        setMessageState('status');
      })
      .catch((error: unknown) => {
        if (!active) return;
        setMessage(error instanceof Error ? error.message : 'The learning books could not be loaded.');
        setMessageState('error');
      });
    return () => { active = false; };
  }, []);

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const file = fields.get('book');
    if (!(file instanceof File) || file.size === 0 || file.type !== 'application/pdf') {
      setMessage('Choose a text-based PDF book.');
      setMessageState('error');
      return;
    }
    if (file.size > MAX_BOOK_SIZE) {
      setMessage('This book is larger than 50 MB.');
      setMessageState('error');
      return;
    }

    const chapters = String(fields.get('chapters') ?? '').split(/\r?\n/).flatMap((line) => {
      const match = line.trim().match(/^(\d+)\s*[|:]\s*(.+)$/);
      return match ? [{ startPage: Number(match[1]), title: match[2].trim().slice(0, 160) }] : [];
    }).slice(0, 100);
    const courseTags = String(fields.get('courseTags') ?? '').split(',').map((tag) => tag.trim()).filter(Boolean).slice(0, 8);

    setBusy(true);
    setUploadProgress(0);
    setMessage('Preparing the book upload…');
    setMessageState('status');
    try {
      const initialized = await fetch('/api/learn/books/uploads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: fields.get('title'),
          author: fields.get('author'),
          publisher: fields.get('publisher'),
          edition: fields.get('edition'),
          courseTags,
          chapterMap: chapters,
          fileName: file.name,
          fileSize: file.size,
        }),
      });
      const upload = await initialized.json();
      if (!initialized.ok) throw new Error(upload.error ?? 'The book upload could not be started.');

      for (let part = 0; part < upload.expectedParts; part += 1) {
        const start = part * upload.chunkSize;
        const chunk = file.slice(start, Math.min(start + upload.chunkSize, file.size));
        let saved = false;
        let lastError = 'A book part could not be uploaded.';
        for (let retry = 0; retry < 2 && !saved; retry += 1) {
          try {
            const response = await fetch(`/api/learn/books/uploads/${upload.uploadId}/parts?part=${part}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/octet-stream' },
              body: chunk,
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error ?? lastError);
            saved = true;
          } catch (error) {
            lastError = error instanceof Error ? error.message : lastError;
          }
        }
        if (!saved) throw new Error(`${lastError} Submit the form again to restart the upload.`);
        setUploadProgress(Math.round(((part + 1) / upload.expectedParts) * 100));
      }

      const completed = await fetch(`/api/learn/books/uploads/${upload.uploadId}/complete`, { method: 'POST' });
      const completion = await completed.json();
      if (!completed.ok) throw new Error(completion.error ?? 'The upload could not be finished.');
      form.reset();
      setMessage('Book received. Its searchable pages are being prepared.');
      setMessageState('status');
      if (await loadBooks()) {
        setMessage('Book received. Its searchable pages are being prepared.');
        setMessageState('status');
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'The book upload failed.');
      setMessageState('error');
    } finally {
      setBusy(false);
      setUploadProgress(null);
    }
  }

  async function retryIndexing(bookId: string) {
    setBusy(true);
    setMessage('Retrying book indexing…');
    setMessageState('status');
    try {
      const response = await fetch(`/api/learn/books/${bookId}/reindex`, { method: 'POST' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? 'Book indexing could not be retried.');
      if (await loadBooks()) setMessage('Book indexing has been queued again.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Book indexing could not be retried.');
      setMessageState('error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={styles.section} aria-labelledby="learning-books-heading">
      <div className={styles.header}>
        <div>
          <span className="site-eyebrow">COURSE BOOKS / SHARED LEARNING LIBRARY</span>
          <h2 id="learning-books-heading">Find a book for the topic</h2>
          <p>Approved books give the learning tutor a first place to look. The tutor can point to the exact page, and to a chapter when the chapter guide is available.</p>
        </div>
        <BookOpen size={23} aria-hidden="true"/>
      </div>

      {books.length ? (
        <div className={styles.grid}>
          {books.map((book) => (
            <article className={styles.book} key={book.id}>
              <span className={styles.eyebrow}>{book.indexStatus === 'ready' ? `${book.pageCount ?? 0} PAGES · SEARCHABLE` : book.indexStatus.toUpperCase()}</span>
              <h3>{book.title}</h3>
              <p className={styles.bookMeta}>{book.author}{book.edition ? ` · ${book.edition}` : ''}{book.publisher ? ` · ${book.publisher}` : ''}</p>
              {!!book.courseTags.length && <div className={styles.tags}>{book.courseTags.map((tag) => <span key={tag}>{tag}</span>)}</div>}
              {book.indexStatus === 'ready' && book.chapterMap.length > 0 && (
                <ul className={styles.chapterList} aria-label={`Chapters in ${book.title}`}>
                  {book.chapterMap.slice(0, 6).map((chapter) => (
                    <li key={`${chapter.startPage}-${chapter.title}`}>
                      <a href={`/api/learn/books/${book.id}#page=${chapter.startPage}`} target="_blank" rel="noreferrer">
                        {chapter.title} · p. {chapter.startPage}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              {book.indexStatus === 'ready' ? (
                <a className={styles.openLink} href={`/api/learn/books/${book.id}#page=1`} target="_blank" rel="noreferrer">
                  Open book <ExternalLink size={13}/>
                </a>
              ) : (
                <>
                  <p className={styles.bookMeta}>{book.indexMessage ?? 'The book will appear to members once its pages are ready.'}</p>
                  {isAdmin && (book.indexStatus === 'failed' || book.indexStatus === 'queued') && <button className={styles.retry} type="button" onClick={() => void retryIndexing(book.id)} disabled={busy}><RefreshCw size={12}/> {book.indexStatus === 'queued' ? 'Requeue indexing' : 'Retry indexing'}</button>}
                </>
              )}
            </article>
          ))}
        </div>
      ) : <p className={styles.empty}>{message}</p>}

      {isAdmin && (
        <form className={styles.upload} onSubmit={handleUpload}>
          <span className="site-eyebrow">ADMIN / ADD A COURSE BOOK</span>
          <h3>Add an approved learning book</h3>
          <p>Upload a text-based PDF up to 50 MB. Add one chapter per line as “PDF page | chapter title”; that helps the tutor connect a passage to the right chapter. Scanned and password-protected PDFs cannot be indexed.</p>
          <div className={styles.fields}>
            <label>Book title<input name="title" required maxLength={160} placeholder="e.g. A practical guide to valuation"/></label>
            <label>Author<input name="author" required maxLength={120}/></label>
            <label>Publisher<input name="publisher" maxLength={120}/></label>
            <label>Edition or year<input name="edition" maxLength={80}/></label>
            <label className={styles.wide}>Course topics<input name="courseTags" placeholder="AI agents, cloud, market research"/></label>
            <label className={styles.wide}>Chapter map<textarea name="chapters" placeholder={'1 | Introduction\n24 | Chapter 1: Core concepts\n68 | Chapter 2: Applications'}/></label>
            <label className={styles.wide}>PDF book<input name="book" type="file" accept="application/pdf,.pdf" required/></label>
            <button className={styles.submit} type="submit" disabled={busy}>
              {busy ? <LoaderCircle size={14} className="learn-spin"/> : <Upload size={14}/>} {busy ? 'Uploading…' : 'Add book to library'}
            </button>
          </div>
          {uploadProgress !== null && <div className={styles.progress} role="progressbar" aria-label="Book upload progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={uploadProgress}><span style={{ width: `${uploadProgress}%` }}/></div>}
        </form>
      )}
      {message && <p className={styles.message} data-state={messageState} role={messageState === 'error' ? 'alert' : 'status'}>{message}</p>}
    </section>
  );
}
