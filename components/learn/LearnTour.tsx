'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

const TOUR_STORAGE_KEY = 'uj-invest-learn-tour-v1';

const TOUR_STEPS = [
  {
    target: 'navigation',
    title: 'Use the tabs to move around',
    description: 'These tabs open pages inside the UJ Invest member platform. Overview brings you back to this starting page; the other tabs open a subject, a skills page or committee information.',
  },
  {
    target: 'routes',
    title: 'Choose a subject area',
    description: 'A subject card opens its lesson list inside UJ Invest. It is a set of lessons you can work through, not a link straight to another website. The subjects cover AI agents, putting apps online, blockchain, company and market research, skills for your role, and planning the UJ Invest × Roostoo event.',
  },
  {
    target: 'learning-flow',
    title: 'Open a lesson workspace',
    description: 'Choose Open lesson workspace on a course card. This app contains the lesson material plus Study, Practice, and Notes & Sigma AI tabs. Sigma AI explains course topics from the lesson and shared books first; its separate operations mode helps draft event-readiness plans from approved course material. Open side-by-side asks your browser to open the course separately and switches this app to a focused lesson view. If it opens as a tab, move that tab to its own window. On Windows, use Windows + Right Arrow for the course, then switch back and use Windows + Left Arrow for this app. Hugging Face and your browser decide how long sign-in lasts.',
  },
  {
    target: 'progress',
    title: 'Record your progress here',
    description: 'Continue learning opens your next lesson workspace. Start lesson or Continue saves that lesson as in progress; Mark complete saves the lesson as finished. Checkpoint responses are saved privately for your own review, but they are not marked right or wrong. The app does not record which steps you read or what you did on another website.',
  },
  {
    target: 'practice',
    title: 'Practise remembering key ideas',
    description: 'Flashcards show a question first; flip one to see the answer. They are quick revision practice. Flipping a card does not change your saved lesson progress.',
  },
  {
    target: 'roadmaps',
    title: 'Choose skills for your team role',
    description: 'In Team Skills & Tools, choose your department and rate each skill from 1 to 5. Your ratings are saved here and help point out skills to practise next. They are your own estimates, not a test result or an AI judgement.',
  },
  {
    target: 'handover',
    title: 'Find the capstone and handover spaces',
    description: 'After you finish the AI Agents lessons, the app recommends Community Voice as a capstone project. You practise having an AI retrieve trusted documents before answering; this is called retrieval-augmented generation (RAG). The project walkthrough opens inside its guide when available, but UJ Invest does not track work done in that course. Committee & Handover is a separate space for committee continuity.',
  },
] as const;

export default function LearnTour() {
  const pathname = usePathname();
  const isOverview = pathname === '/learn';
  const [isOpen, setIsOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const launchRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const step = TOUR_STEPS[stepIndex];
  const isLastStep = stepIndex === TOUR_STEPS.length - 1;

  useEffect(() => {
    if (!isOverview || window.localStorage.getItem(TOUR_STORAGE_KEY)) return;
    const timeout = window.setTimeout(() => setIsOpen(true), 350);
    return () => window.clearTimeout(timeout);
  }, [isOverview]);

  const closeTour = useCallback(() => {
    window.localStorage.setItem(TOUR_STORAGE_KEY, 'dismissed');
    setIsOpen(false);
    window.requestAnimationFrame(() => launchRef.current?.focus());
  }, []);

  const finishTour = useCallback(() => {
    window.localStorage.setItem(TOUR_STORAGE_KEY, 'complete');
    setIsOpen(false);
    window.requestAnimationFrame(() => launchRef.current?.focus());
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const target = document.querySelector<HTMLElement>(`[data-learn-tour="${step.target}"]`);
    target?.setAttribute('data-learn-tour-active', 'true');
    target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const focusTimeout = window.setTimeout(() => dialogRef.current?.focus(), 0);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeTour();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('button:not(:disabled), a[href]'));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimeout);
      target?.removeAttribute('data-learn-tour-active');
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [closeTour, isOpen, step.target]);

  if (!isOverview) return null;

  return (
    <div className="learn-tour-control">
      <button
        ref={launchRef}
        type="button"
        className="learn-tour-launch"
        onClick={() => {
          setStepIndex(0);
          setIsOpen(true);
        }}
      >
        <span aria-hidden="true">?</span> How to use this learning hub
      </button>

      {isOpen && (
        <>
          <div className="learn-tour-backdrop" aria-hidden="true" />
          <section
            ref={dialogRef}
            className="learn-tour-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="learn-tour-title"
            tabIndex={-1}
          >
            <div className="learn-tour-progress-label">
              <span>HOW THE LEARNING HUB WORKS</span>
              <span aria-live="polite">{String(stepIndex + 1).padStart(2, '0')} / {String(TOUR_STEPS.length).padStart(2, '0')}</span>
            </div>
            <div className="learn-tour-progress"><span style={{ width: `${((stepIndex + 1) / TOUR_STEPS.length) * 100}%` }} /></div>
            <div className="learn-tour-heading">
              <h2 id="learn-tour-title">{step.title}</h2>
              <button type="button" className="learn-tour-close" onClick={closeTour} aria-label="Close walkthrough"><X size={17} /></button>
            </div>
            <p>{step.description}</p>
            {isLastStep && (
              <div className="learn-tour-links">
                <Link href="/learn/agents" onClick={finishTour}>Open AI Agents lessons <ChevronRight size={14} /></Link>
                <Link href="/learn/committee" onClick={finishTour}>Open Committee & Handover <ChevronRight size={14} /></Link>
              </div>
            )}
            <div className="learn-tour-actions">
              <button type="button" className="learn-tour-back" onClick={() => setStepIndex((current) => Math.max(0, current - 1))} disabled={stepIndex === 0}>
                <ChevronLeft size={15} /> Back
              </button>
              <button type="button" className="learn-tour-skip" onClick={closeTour}>Skip tour</button>
              <button type="button" className="learn-tour-next" onClick={isLastStep ? finishTour : () => setStepIndex((current) => current + 1)}>
                {isLastStep ? 'Finish' : 'Next'} {!isLastStep && <ChevronRight size={15} />}
              </button>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
