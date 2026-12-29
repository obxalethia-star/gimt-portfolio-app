import Link from 'next/link';
import { ArrowUpRight, Check, Clock3, CircleDot } from 'lucide-react';
import { setLessonStatus } from '@/app/(root)/learn/actions';
import type { LearningLesson } from '@/lib/learning/content';
import type { LearningStatus } from '@/database/models/learning-progress.model';

export default function LessonList({ section, lessons, statusById, query = '' }: { section: string; lessons: LearningLesson[]; statusById: Map<string, LearningStatus>; query?: string }) {
  const normalized = query.trim().toLowerCase();
  const visible = normalized ? lessons.filter((lesson) => `${lesson.title} ${lesson.summary} ${lesson.outcomes.join(' ')} ${lesson.practicalOutput ?? ''}`.toLowerCase().includes(normalized)) : lessons;
  return <section className="learn-lesson-section">
    <div className="learn-lessons-heading"><div><span className="site-eyebrow">LESSONS / READ, EXPLORE, RECORD</span><h2>{visible.length} {visible.length === 1 ? 'lesson' : 'lessons'}</h2></div><form className="learn-search" method="get"><label className="sr-only" htmlFor="learn-search-input">Search lessons</label><input id="learn-search-input" name="q" type="search" placeholder="Search lessons…" defaultValue={query} /><button type="submit">Search</button></form></div>
    <p className="learn-lesson-note">Open a lesson workspace to read its steps, try a practice task and save a private checkpoint response for your own review. Responses are not scored. Approved sources may appear in the workspace. For a source that cannot be shown there, choose Open side-by-side: we ask your browser to open it separately, and this app switches to a focused lesson view. Start lesson or Continue marks the card as in progress; Mark complete records the lesson card as finished. Progress is not tracked inside external courses or videos.</p>
    {visible.length === 0 ? <p className="learn-empty">No lessons match “{query}”. Try another term.</p> : <div className="learn-lesson-grid">{visible.map((lesson, index) => {
      const status = statusById.get(lesson.id) ?? 'not_started';
      return <article className="learn-lesson-card" key={lesson.id}>
        <div className="learn-lesson-top"><span>{String(index + 1).padStart(2, '0')} / {lesson.id}</span><span className={`learn-status learn-status-${status}`}><CircleDot size={11}/>{status.replace('_', ' ')}</span></div>
        <h3>{lesson.title}</h3><p className="learn-lesson-summary">{lesson.summary}</p>
        <ul>{lesson.outcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}</ul>
        {lesson.practicalOutput && <div className="learn-lesson-practice"><span className="site-eyebrow">PRACTICE / COMMITTEE OUTPUT</span><p>{lesson.practicalOutput}</p></div>}
        <div className="learn-lesson-meta"><span><Clock3 size={13}/>{lesson.minutes} min</span><span>Checked {lesson.verifiedOn}</span></div>
        <a className="learn-source-link" href={lesson.sourceUrl} target="_blank" rel="noreferrer">Open {lesson.sourceName}<ArrowUpRight size={14}/></a>
        <Link className="learn-outline-action" href={'/learn/' + section + '/session/' + lesson.id} prefetch={false}>Open lesson workspace <ArrowUpRight size={14}/></Link>
        <form action={setLessonStatus} className="learn-lesson-actions"><input type="hidden" name="lessonId" value={lesson.id}/>{status !== 'done' ? <><button type="submit" name="status" value="in_progress">{status === 'in_progress' ? 'Continue' : 'Start lesson'} <ArrowUpRight size={14}/></button><button type="submit" name="status" value="done" className="learn-complete-button">Mark complete</button></> : <span className="learn-done-label"><Check size={15}/> Completed</span>}</form>
      </article>;
    })}</div>}
  </section>;
}
