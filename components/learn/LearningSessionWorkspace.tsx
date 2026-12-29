'use client';

import { useEffect, useState, useTransition, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ExternalLink, Maximize2, Minimize2, RefreshCw } from 'lucide-react';
import { setLearningSourceCoverage } from '@/app/(root)/learn/actions';
import LearningOpenTracker from '@/components/learn/LearningOpenTracker';
import type { LearningMaterialSource } from '@/lib/learning/material';
import styles from '@/components/learn/LearningSession.module.css';

type WorkspaceSource = LearningMaterialSource & { embedUrl: string | null };
type WorkspaceTab = 'study' | 'practice' | 'notes';

export default function LearningSessionWorkspace({
  lessonId,
  sectionId,
  trackLabel,
  trackEyebrow,
  lessonNumber,
  lessonCount,
  lessonTitle,
  lessonSummary,
  completed,
  percent,
  status,
  sources,
  initialCoveredSourceIds,
  studyContent,
  practiceContent,
  notesContent,
  statusControls,
  previous,
  next,
}: {
  lessonId: string;
  sectionId: string;
  trackLabel: string;
  trackEyebrow: string;
  lessonNumber: number;
  lessonCount: number;
  lessonTitle: string;
  lessonSummary: string;
  completed: number;
  percent: number;
  status: string;
  sources: WorkspaceSource[];
  initialCoveredSourceIds: string[];
  studyContent: ReactNode;
  practiceContent: ReactNode;
  notesContent: ReactNode;
  statusControls: ReactNode;
  previous: { title: string; href: string } | null;
  next: { title: string; href: string } | null;
}) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('study');
  const [selectedSourceId, setSelectedSourceId] = useState(sources[0]?.id ?? '');
  const [coveredIds, setCoveredIds] = useState(() => new Set(initialCoveredSourceIds));
  const [pendingIds, setPendingIds] = useState(() => new Set<string>());
  const [coverageMessages, setCoverageMessages] = useState<Record<string, string>>({});
  const [leftPercent, setLeftPercent] = useState(43);
  const [frameVersion, setFrameVersion] = useState(0);
  const [popupMessage, setPopupMessage] = useState('');
  const [focusMode, setFocusMode] = useState(false);
  const [isSaving, startTransition] = useTransition();
  const source = sources.find((item) => item.id === selectedSourceId) ?? sources[0];
  const coveredCount = sources.filter((item) => coveredIds.has(item.id)).length;

  useEffect(() => {
    document.body.classList.toggle('learn-side-by-side-focus', focusMode);
    return () => document.body.classList.remove('learn-side-by-side-focus');
  }, [focusMode]);

  function resizeWorkspace(event: PointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const bounds = event.currentTarget.parentElement?.getBoundingClientRect();
    if (!bounds?.width) return;
    const ratio = ((event.clientX - bounds.left) / bounds.width) * 100;
    setLeftPercent(Math.min(66, Math.max(32, ratio)));
  }

  function adjustWorkspace(amount: number) {
    setLeftPercent((current) => Math.min(66, Math.max(32, current + amount)));
  }

  function moveTabFocus(event: KeyboardEvent<HTMLButtonElement>, currentTab: WorkspaceTab) {
    const order: WorkspaceTab[] = ['study', 'practice', 'notes'];
    const currentIndex = order.indexOf(currentTab);
    const nextIndex = event.key === 'ArrowRight'
      ? (currentIndex + 1) % order.length
      : event.key === 'ArrowLeft'
        ? (currentIndex + order.length - 1) % order.length
        : event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? order.length - 1
            : currentIndex;
    if (nextIndex === currentIndex) return;
    event.preventDefault();
    const nextTab = order[nextIndex];
    setActiveTab(nextTab);
    event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`[data-tab-id="${nextTab}"]`)?.focus();
  }

  function openSideBySide(sourceToOpen = source) {
    if (!sourceToOpen) return;
    setPopupMessage('');
    const screenInfo = window.screen;
    const width = Math.min(screenInfo.availWidth, Math.max(320, Math.floor(screenInfo.availWidth * 0.5)));
    const height = screenInfo.availHeight;
    const left = Math.round(window.screenX + window.outerWidth - width);
    const top = window.screenY;
    const popup = window.open(sourceToOpen.url, 'gmit-learning-source', `popup=yes,width=${width},height=${height},left=${left},top=${top}`);
    if (!popup) {
      setPopupMessage('Your browser blocked the separate window. Allow pop-ups for UJ Invest, or use “New tab” instead.');
      return;
    }
    popup.opener = null;
    popup.focus();
    setFocusMode(true);
  }

  function updateCoverage(sourceId: string, checked: boolean) {
    const wasCovered = coveredIds.has(sourceId);
    setCoveredIds((current) => {
      const nextIds = new Set(current);
      if (checked) nextIds.add(sourceId);
      else nextIds.delete(sourceId);
      return nextIds;
    });
    setPendingIds((current) => new Set(current).add(sourceId));
    setCoverageMessages((current) => ({ ...current, [sourceId]: checked ? 'Saving…' : 'Saving change…' }));

    const formData = new FormData();
    formData.set('lessonId', lessonId);
    formData.set('sourceId', sourceId);
    formData.set('covered', String(checked));
    startTransition(async () => {
      const result = await setLearningSourceCoverage(formData);
      setPendingIds((current) => {
        const nextIds = new Set(current);
        nextIds.delete(sourceId);
        return nextIds;
      });
      if (result.status === 'error') {
        setCoveredIds((current) => {
          const nextIds = new Set(current);
          if (wasCovered) nextIds.add(sourceId);
          else nextIds.delete(sourceId);
          return nextIds;
        });
      }
      setCoverageMessages((current) => ({ ...current, [sourceId]: result.message }));
    });
  }

  const tabContent = activeTab === 'study' ? studyContent : activeTab === 'practice' ? practiceContent : notesContent;

  return (
    <div className={'learn-page learn-interior-page ' + styles.sessionPage}>
      <LearningOpenTracker lessonId={lessonId}/>
      <Link className={styles.backLink} href={'/learn/' + sectionId}><ArrowLeft size={15}/> Back to {trackLabel} lessons</Link>

      <header className={styles.sessionHeader}>
        <div className={styles.sessionHeading}>
          <span className="site-eyebrow">{trackEyebrow} / LESSON {lessonNumber} OF {lessonCount}</span>
          <h1>{lessonTitle}</h1>
          <p>{lessonSummary}</p>
        </div>
        <div className={styles.sessionProgress}>
          <div><span>SUBJECT PROGRESS</span><strong>{completed}<small> / {lessonCount}</small></strong></div>
          <div className={styles.sessionProgressTrack}><span style={{ width: percent + '%' }}/></div>
          <p>{percent}% · current lesson {status.replace('_', ' ')}</p>
          {statusControls}
        </div>
      </header>

      <div className={styles.splitWorkspace} data-focus-mode={focusMode} style={{ gridTemplateColumns: focusMode ? 'minmax(0, 1fr)' : `minmax(0, calc(${leftPercent}% - 3px)) 6px minmax(0, calc(${100 - leftPercent}% - 3px))` }}>
        <section className={styles.lessonPane} aria-label="Lesson work">
          {focusMode && <div className={styles.focusBar}>
            <p>If the course opened as a tab, move it to its own window first. On Windows, press <kbd>Windows</kbd> + <kbd>→</kbd> to snap the course right, then switch back here and press <kbd>Windows</kbd> + <kbd>←</kbd>.</p>
            {popupMessage && <span className={styles.focusPopupMessage} role="status">{popupMessage}</span>}
            <button className={styles.focusExitButton} type="button" onClick={() => setFocusMode(false)}><Minimize2 size={13}/> Exit focused view</button>
          </div>}
          <div className={styles.workspaceTabs} role="tablist" aria-label="Lesson workspace sections">
            {([
              ['study', 'Study this lesson'],
              ['practice', 'Practice'],
              ['notes', 'Notes & Sigma AI'],
            ] as const).map(([id, label]) => <button key={id} id={'learning-tab-' + id} type="button" role="tab" tabIndex={activeTab === id ? 0 : -1} aria-selected={activeTab === id} aria-controls="learning-workspace-panel" data-tab-id={id} data-active={activeTab === id} onKeyDown={(event) => moveTabFocus(event, id)} onClick={() => setActiveTab(id)}>{label}</button>)}
          </div>

          <div className={styles.lessonPaneScroll} id="learning-workspace-panel" role="tabpanel" aria-labelledby={'learning-tab-' + activeTab} tabIndex={0}>
            {activeTab === 'study' && (
              <section className={styles.sourceGuide} aria-labelledby="source-guide-heading">
                <span className="site-eyebrow">RECOMMENDED COURSE OF ACTION</span>
                <h2 id="source-guide-heading">Study each listed source, then check it off here</h2>
                <p>Open each course, lesson or reference below. Complete or read the material that relates to this lesson, then return and tick its box. {focusMode ? 'Open a source beside this lesson when you need to revisit it.' : 'You can choose a source to view it in the panel on the right.'}</p>
                <p className={styles.sourceSelfReport}>This checklist is your confirmation. UJ Invest cannot see or automatically track activity on another website.</p>
                <div className={styles.sourceCoverageCount}>{coveredCount} of {sources.length} sources marked covered</div>
                <ul className={styles.sourceChecklist}>
                  {sources.map((item) => {
                    const checked = coveredIds.has(item.id);
                    const pending = pendingIds.has(item.id) || isSaving;
                    return <li key={item.id} data-selected={item.id === source?.id}>
                      <label className={styles.sourceCheckRow}>
                        <input type="checkbox" checked={checked} disabled={pending} onChange={(event) => updateCoverage(item.id, event.currentTarget.checked)} aria-label={'Mark ' + item.title + ' covered'} />
                        <span><strong>{item.title}</strong><small>{item.relationship}</small></span>
                      </label>
                      <div className={styles.sourceRowActions}>
                        <button type="button" aria-pressed={item.id === source?.id} onClick={() => { setSelectedSourceId(item.id); setPopupMessage(''); if (focusMode) openSideBySide(item); }}>{focusMode ? 'Open beside lesson' : 'View in panel'} <ArrowRight size={12}/></button>
                        <a href={item.url} target="_blank" rel="noreferrer">Open source <ExternalLink size={12}/></a>
                      </div>
                      {coverageMessages[item.id] && <small className={styles.sourceSaveMessage} aria-live="polite">{coverageMessages[item.id]}</small>}
                    </li>;
                  })}
                </ul>
              </section>
            )}
            {tabContent}
          </div>
        </section>

        <div
          className={styles.workspaceResizeHandle}
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize lesson and source panels"
          aria-valuemin={32}
          aria-valuemax={66}
          aria-valuenow={leftPercent}
          tabIndex={0}
          onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); }}
          onPointerMove={resizeWorkspace}
          onPointerUp={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); }}
          onKeyDown={(event) => { if (event.key === 'ArrowLeft') adjustWorkspace(-2); if (event.key === 'ArrowRight') adjustWorkspace(2); }}
        />

        <section className={styles.sourcePane} aria-label="Selected course or reference">
          <div className={styles.resourceToolbar}>
            <div className={styles.resourceAddress} title={source?.url ?? ''}><span>↗</span>{source?.url ?? 'Select a lesson source'}</div>
            <button className={styles.toolbarIconButton} type="button" aria-label="Reload selected source" disabled={!source || !source.embedUrl} onClick={() => setFrameVersion((version) => version + 1)}><RefreshCw size={14}/></button>
            <button className={styles.toolbarButton} type="button" onClick={() => openSideBySide()} disabled={!source}><Maximize2 size={13}/> Open side-by-side</button>
            {source && <a className={styles.toolbarButton} href={source.url} target="_blank" rel="noreferrer">New tab <ExternalLink size={13}/></a>}
          </div>
          {popupMessage && <p className={styles.popupMessage} role="status">{popupMessage}</p>}
          <div className={styles.sourcePaneTitle}>
            <strong>{source?.title ?? 'Lesson source'}</strong>
            <span>{source?.relationship ?? 'Choose a source from the checklist.'}</span>
          </div>
          <div className={styles.resourceViewport}>
            {source?.embedUrl ? (
              <iframe key={source.id + '-' + frameVersion} className={styles.resourceFrame} src={source.embedUrl} title={source.title + ' learning source'} loading="lazy" referrerPolicy="no-referrer" allow="clipboard-read; clipboard-write" />
            ) : (
              <div className={styles.embedFallback}>
                <div className={styles.embedFallbackIcon}>↗</div>
                <h2>This source opens outside the lesson panel</h2>
                <p>Some course sites block embedded viewing. This app follows the provider’s frame rules and does not bypass them. Open the site beside this workspace or in a new tab, then return here to mark the source covered.</p>
                <div className={styles.embedFallbackActions}>
                  <button className={'learn-primary-action ' + styles.primaryButton} type="button" onClick={() => openSideBySide()} disabled={!source}><Maximize2 size={14}/> Open side-by-side</button>
                  {source && <a className={styles.secondaryButton} href={source.url} target="_blank" rel="noreferrer">New tab <ExternalLink size={14}/></a>}
                </div>
                <small>Side-by-side asks your browser to open the source in a separate window. The browser may open a tab or block pop-ups instead. On Windows, use Windows + Left Arrow and Windows + Right Arrow to snap the app and course beside each other.</small>
              </div>
            )}
          </div>
        </section>
      </div>

      <nav className={styles.lessonNav} aria-label="Move between lessons">
        {previous ? <Link href={previous.href}><span><ArrowLeft size={12}/> Previous lesson</span>{previous.title}</Link> : <span/>}
        {next ? <Link href={next.href}><span>Next lesson <ArrowRight size={12}/></span>{next.title}</Link> : <Link href={'/learn/' + sectionId}><span>Subject complete <ArrowRight size={12}/></span>Return to {trackLabel}</Link>}
      </nav>
      <p className="learn-lesson-note">External sites may require their own account. Only the source checklist, lesson status, in-app practice, notes and checkpoints are saved here.</p>
    </div>
  );
}
