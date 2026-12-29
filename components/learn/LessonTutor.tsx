'use client';

import { useState, type FormEvent } from 'react';
import { ExternalLink, LoaderCircle, Search, Send } from 'lucide-react';
import styles from '@/components/learn/LessonTutor.module.css';

type TutorSource = {
  id: string;
  kind: 'lesson' | 'book' | 'web';
  title: string;
  author?: string;
  chapter?: string | null;
  pageNumber?: number;
  href?: string;
  excerpt: string;
  recommended: boolean;
};

type TutorTurn = {
  question: string;
  answer: string;
  followUpQuestion: string;
  sources: TutorSource[];
  offerWebSearch: boolean;
  webSearchUnavailable: boolean;
  webSearchFailed: boolean;
  webSearchUsed: boolean;
  pending: boolean;
  error: string;
};

const emptyTurn = (question: string): TutorTurn => ({
  question,
  answer: '',
  followUpQuestion: '',
  sources: [],
  offerWebSearch: false,
  webSearchUnavailable: false,
  webSearchFailed: false,
  webSearchUsed: false,
  pending: true,
  error: '',
});

export default function LessonTutor({ section, lessonId, enabled, configured, mode = 'learning' }: { section: string; lessonId: string; enabled: boolean; configured: boolean; mode?: 'learning' | 'operations' }) {
  const [prompt, setPrompt] = useState('');
  const [turns, setTurns] = useState<TutorTurn[]>([]);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState('');
  const [statusIsError, setStatusIsError] = useState(false);

  async function ask(question: string, searchWeb: boolean, appendTurn: boolean) {
    setPending(true);
    setStatus(searchWeb ? 'Looking for a few outside explanations…' : 'Checking the shared books and lesson…');
    setStatusIsError(false);
    if (appendTurn) setTurns((current) => [...current, emptyTurn(question)]);
    else setTurns((current) => current.map((turn, index) => index === current.length - 1 ? { ...turn, pending: true, error: '' } : turn));

    try {
      const response = await fetch('/api/learn/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ section, lessonId, prompt: question, searchWeb, mode }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? 'Sigma AI could not answer. Try again.');
      const nextTurn: TutorTurn = {
        question,
        answer: result.answer,
        followUpQuestion: result.followUpQuestion ?? '',
        sources: Array.isArray(result.sources) ? result.sources : [],
        offerWebSearch: result.offerWebSearch === true,
        webSearchUnavailable: result.webSearchUnavailable === true,
        webSearchFailed: result.webSearchFailed === true,
        webSearchUsed: result.webSearchUsed === true,
        pending: false,
        error: '',
      };
      setTurns((current) => {
        if (appendTurn) return current.map((turn, index) => index === current.length - 1 ? nextTurn : turn);
        const last = current[current.length - 1];
        const mergedSources = [...last.sources];
        for (const source of nextTurn.sources) {
          const existingIndex = mergedSources.findIndex((item) => item.id === source.id);
          if (existingIndex >= 0) mergedSources[existingIndex] = { ...mergedSources[existingIndex], ...source };
          else mergedSources.push(source);
        }
        return current.map((turn, index) => index === current.length - 1 ? {
          ...nextTurn,
          answer: nextTurn.answer || turn.answer,
          sources: mergedSources,
          offerWebSearch: false,
        } : turn);
      });
      setStatus('Answer ready. Check the linked lesson or book passages for detail.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Sigma AI could not answer. Try again.';
      setTurns((current) => current.map((turn, index) => index === current.length - 1 ? { ...turn, pending: false, error: message } : turn));
      setStatus(message);
      setStatusIsError(true);
    } finally {
      setPending(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = prompt.trim();
    if (!question || pending) return;
    setPrompt('');
    void ask(question, false, true);
  }

  function searchForAnotherExplanation(question: string) {
    if (!pending) void ask(question, true, false);
  }

  return (
    <section className={styles.panel} aria-labelledby={'sigma-title-' + mode + '-' + lessonId}>
      <span className="site-eyebrow">SIGMA AI / {mode === 'operations' ? 'OPERATIONS GUIDE' : 'LEARNING GUIDE · BOOKS FIRST'}</span>
      <h2 id={'sigma-title-' + mode + '-' + lessonId}>{mode === 'operations' ? 'Plan the next event task with Sigma AI' : 'Ask Sigma AI about this topic'}</h2>
      <p className={styles.intro}>{mode === 'operations'
        ? 'Choose a Hackathon course topic, then ask Sigma to help apply that lesson. It can suggest draft materials and bounded web results as general supplements. A committee member must confirm every real owner, date, budget and decision.'
        : 'Sigma checks the current lesson and shared course books first. If you are still stuck, it can search for a few outside explanations and show their links.'}</p>
      <p className={styles.privacy}>AI can make mistakes. {mode === 'operations' ? 'Use Sigma for planning support, not as an authority on committee decisions. Do not paste private member information, contracts, credentials or handover contents.' : 'Use it to support your learning, not as your only source.'} Gemini receives this lesson, your current question and matching book passages; it does not receive private notes or earlier chat turns. When web search is used, your question is sent to the search provider.</p>

      {!enabled ? (
        <p className={styles.status} role="status">Sigma AI is temporarily turned off. Your lesson, notes and progress remain available.</p>
      ) : !configured ? (
        <p className={styles.status} role="status">Sigma AI is not configured yet. Your lesson, notes and progress remain available.</p>
      ) : (
      <>
      <form className={styles.form} onSubmit={handleSubmit}>
        <label className={styles.label} htmlFor={'sigma-prompt-' + mode + '-' + lessonId}>{mode === 'operations' ? 'What part of the event plan should we structure?' : 'What part would you like explained?'}</label>
        <textarea
          className={styles.input}
          id={'sigma-prompt-' + mode + '-' + lessonId}
          value={prompt}
          onChange={(event) => setPrompt(event.target.value.slice(0, 3000))}
          maxLength={3000}
          rows={4}
          disabled={pending}
          placeholder={mode === 'operations' ? 'For example: What readiness checks should be completed before the event?' : 'For example: I understand the model, but I’m not sure how it decides which tool to use.'}
        />
        <div className={styles.formFooter}>
          <span>{prompt.length.toLocaleString()} / 3,000 characters · 10 questions per hour</span>
          <div className={styles.actions}>
            <button className={styles.send} type="submit" disabled={pending || !prompt.trim()}>
              {pending ? <LoaderCircle size={13} className="learn-spin"/> : <Send size={13}/>} {pending ? 'Working…' : 'Ask Sigma AI'}
            </button>
          </div>
        </div>
      </form>

      <p className={styles.status} data-state={statusIsError ? 'error' : 'success'} role={statusIsError ? 'alert' : 'status'} aria-live="polite">{status}</p>

      {turns.length > 0 && (
        <div className={styles.conversation} aria-label="Sigma AI conversation">
          {turns.map((turn, index) => (
            <article className={styles.message} data-role="assistant" key={`${index}-${turn.question.slice(0, 40)}`}>
              <span className={styles.messageLabel}>YOUR QUESTION</span>
              <p>{turn.question}</p>
              <span className={styles.messageLabel}>SIGMA AI RESPONSE</span>
              {turn.pending ? <p>Checking the lesson sources…</p> : turn.answer ? <p>{turn.answer}</p> : null}
              {turn.error && <p role="alert">{turn.error}</p>}
              {turn.followUpQuestion && <p><strong>Try this next:</strong> {turn.followUpQuestion}</p>}
              {turn.sources.length > 0 && (
                <div className={styles.sourceList} aria-label="Sources used by Sigma AI">
                  {turn.sources.map((source) => (
                    <div className={styles.source} data-recommended={source.recommended ? 'true' : 'false'} key={source.id}>
                      <div className={styles.sourceHeading}>
                        <strong>{source.title}</strong>
                        <span>{source.recommended ? 'Recommended reading' : source.kind === 'book' ? 'Course book' : source.kind === 'web' ? 'Web supplement' : 'Current lesson'}</span>
                      </div>
                      {source.author && <small>{source.author}{source.chapter ? ` · ${source.chapter}` : ''}{source.pageNumber ? ` · p. ${source.pageNumber}` : ''}</small>}
                      <p>{source.excerpt}</p>
                      {source.href && (
                        <a href={source.href} target="_blank" rel="noreferrer">
                          {source.kind === 'book' ? `Open book at page ${source.pageNumber}` : 'Open source'} <ExternalLink size={12}/>
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
              {turn.webSearchUnavailable && <p>The book and lesson check is still available, but web search has not been configured yet.</p>}
              {turn.webSearchFailed && <p>Web search did not respond this time. Sigma AI used the lesson and book material it could find.</p>}
              {turn.webSearchUsed && <p>Web results are supplementary. Check the linked source before relying on them.</p>}
              {turn.offerWebSearch && !turn.pending && (
                <div className={styles.messageFoot}>
                  <button className={styles.searchButton} type="button" onClick={() => searchForAnotherExplanation(turn.question)} disabled={pending}>
                    {pending ? <LoaderCircle size={12} className="learn-spin"/> : <Search size={12}/>} Find another explanation
                  </button>
                  {turn.sources.length === 0 && <p>No matching book passage was found for this question.</p>}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
      </>
      )}
    </section>
  );
}
