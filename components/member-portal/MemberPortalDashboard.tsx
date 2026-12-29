'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import FlashcardDeck from '@/components/learn/FlashcardDeck';
import LessonTutor from '@/components/learn/LessonTutor';
import PortalIcon from './PortalIcon';
import styles from './MemberPortalDashboard.module.css';

type CourseCard = {
  id: string;
  label: string;
  title: string;
  summary: string;
  lessonCount: number;
  completed: number;
  href: string;
  firstLessonHref: string;
  category: 'technical' | 'markets' | 'team' | 'event';
};

type ActiveLesson = {
  id: string;
  section: string;
  trackLabel: string;
  title: string;
  summary: string;
  minutes: number;
  href: string;
};

type RecentLesson = ActiveLesson | null;
type AssistantMode = 'learning' | 'operations';
type CourseFilter = 'all' | CourseCard['category'];
type OperationsLesson = { id: string; title: string };
type PortalColleague = { id: string; name: string; role: string; department: string; image: string | null };

const COVER_BY_TRACK: Record<string, string> = {
  agents: '/member-portal/covers/agents.png',
  cloud: '/member-portal/covers/work-plan.png',
  blockchain: '/member-portal/covers/blockchain.png',
  intelligence: '/member-portal/covers/handover.png',
  toolbox: '/member-portal/covers/forage.png',
  hackathon: '/member-portal/covers/agm.png',
};

const FILTERS: { id: CourseFilter; label: string }[] = [
  { id: 'all', label: 'All subjects' },
  { id: 'technical', label: 'Technology' },
  { id: 'markets', label: 'Markets' },
  { id: 'team', label: 'Role skills' },
  { id: 'event', label: 'Hackathon' },
];

const WORK_ART = ['cloud', 'hackathon', 'intelligence'];
const COURSE_ORDER = ['agents', 'blockchain', 'toolbox', 'cloud', 'intelligence', 'hackathon'];

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] ?? '').join('').toUpperCase() || 'UJ';
}

function CourseArtwork({ trackId }: { trackId: string }) {
  return <div className={styles.artwork}>
    <Image src={COVER_BY_TRACK[trackId] ?? COVER_BY_TRACK.agents} alt="" fill sizes="(max-width: 900px) 88vw, 270px" />
    <span className={styles.artworkSave}><PortalIcon name="heart"/></span>
  </div>;
}

function MemberAvatar({ name, image, className }: { name: string; image?: string | null; className?: string }) {
  return <span className={[styles.avatar, className].filter(Boolean).join(' ')}>
    {image ? <Image src={image} alt="" fill sizes="48px" unoptimized/> : initials(name)}
  </span>;
}

function CourseProgress({ completed, total, label = 'Lessons completed' }: { completed: number; total: number; label?: string }) {
  const percent = total ? Math.round((completed / total) * 100) : 0;
  return <div className={styles.progressWrap}>
    <div className={styles.progressTrack} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={completed}>
      <span style={{ width: `${percent}%` }}/>
    </div>
  </div>;
}

export default function MemberPortalDashboard({
  memberName,
  completedLessons,
  totalLessons,
  courses,
  activeLessons,
  recentLesson,
  colleagues,
  memberImage,
  canViewPortfolio,
  portfolioHref,
  operationsLessons,
  tutorEnabled,
  tutorConfigured,
  canReviewAssessments,
}: {
  memberName: string;
  completedLessons: number;
  totalLessons: number;
  courses: CourseCard[];
  activeLessons: ActiveLesson[];
  recentLesson: RecentLesson;
  colleagues: PortalColleague[];
  memberImage: string | null;
  canViewPortfolio: boolean;
  portfolioHref: string;
  operationsLessons: OperationsLesson[];
  tutorEnabled: boolean;
  tutorConfigured: boolean;
  canReviewAssessments: boolean;
}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<CourseFilter>('all');
  const [filterOpen, setFilterOpen] = useState(false);
  const [assistantMode, setAssistantMode] = useState<AssistantMode | null>(null);
  const [operationsLessonId, setOperationsLessonId] = useState(() =>
    operationsLessons.find((lesson) => lesson.id === 'event-readiness')?.id ?? operationsLessons[0]?.id ?? '',
  );
  const [flashcardsOpen, setFlashcardsOpen] = useState(false);
  const courseScroller = useRef<HTMLDivElement>(null);
  const workingScroller = useRef<HTMLDivElement>(null);
  const displayName = memberName.trim() || 'Member';
  const firstName = displayName.split(/\s+/)[0];
  const defaultLesson = recentLesson ?? {
    id: 'agents-foundations', section: 'agents', trackLabel: 'AI agents',
    title: 'Agentic AI foundations: models, tools and workflows', summary: 'Start with the basic parts of an AI agent.',
    minutes: 30, href: '/learn/agents/session/agents-foundations',
  };

  const filteredCourses = useMemo(() => {
    const text = query.trim().toLowerCase();
    return courses
      .filter((course) => (filter === 'all' || course.category === filter)
        && (!text || `${course.label} ${course.title} ${course.summary}`.toLowerCase().includes(text)))
      .sort((a, b) => COURSE_ORDER.indexOf(a.id) - COURSE_ORDER.indexOf(b.id));
  }, [courses, filter, query]);

  const suggested = useMemo(() => {
    if (activeLessons.length) return activeLessons.slice(0, 3).map((lesson) => ({
      id: lesson.id,
      section: lesson.section,
      trackLabel: lesson.trackLabel,
      title: lesson.title,
      summary: lesson.summary,
      minutes: lesson.minutes,
      href: lesson.href,
      active: true,
    }));
    return ['agents', 'blockchain', 'toolbox'].flatMap((id) => {
      const course = courses.find((item) => item.id === id);
      if (!course) return [];
      return [{
        id: course.id,
        section: course.id,
        trackLabel: course.label,
        title: course.title,
        summary: course.summary,
        minutes: 0,
        href: course.firstLessonHref,
        active: false,
      }];
    });
  }, [activeLessons, courses]);

  useEffect(() => {
    const appChrome = Array.from(document.querySelectorAll<HTMLElement>('header.nav-shell, .learn-shell > .learn-page-heading, .learn-shell > .learn-nav'));
    const previousInert = appChrome.map((element) => element.inert);
    appChrome.forEach((element) => { element.inert = true; });
    return () => appChrome.forEach((element, index) => { element.inert = previousInert[index]; });
  }, []);

  useEffect(() => {
    if (!assistantMode && !flashcardsOpen) return;
    const previousOverflow = document.body.style.overflow;
    const frame = document.querySelector<HTMLElement>(`.${styles.frame}`);
    const previousFrameInert = frame?.inert ?? false;
    if (frame) frame.inert = true;
    const handleModalKeys = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setAssistantMode(null);
        setFlashcardsOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const dialog = document.querySelector<HTMLElement>(`.${styles.modalBackdrop} [role="dialog"]`);
      const focusable = dialog?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (!focusable?.length) { event.preventDefault(); return; }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleModalKeys);
    return () => {
      document.body.style.overflow = previousOverflow;
      if (frame) frame.inert = previousFrameInert;
      window.removeEventListener('keydown', handleModalKeys);
    };
  }, [assistantMode, flashcardsOpen]);

  function scrollCourses(direction: -1 | 1) {
    courseScroller.current?.scrollBy({ left: direction * 290, behavior: 'smooth' });
  }

  function scrollWorking(direction: -1 | 1) {
    workingScroller.current?.scrollBy({ left: direction * 290, behavior: 'smooth' });
  }

  const bannerTrack = recentLesson
    ? courses.find((course) => course.id === recentLesson.section)
    : courses.find((course) => course.id === 'hackathon');
  const bannerTitle = bannerTrack?.title ?? 'UJ INVEST × ROOSTOO Hackathon Training Course';
  const bannerHref = bannerTrack?.href ?? '/learn/hackathon';

  return <div className={styles.portal}>
    <div className={styles.frame}>
      <aside className={styles.sidebar}>
        <Link href="/learn" className={styles.wordmark} aria-label="UJ Invest member portal home">
          <Image src="/assets/icons/ujinvest-logo.svg" alt="" width={36} height={42} priority/>
          <span><strong>UJINVEST</strong><small>PORTAL</small></span>
        </Link>

        <div className={styles.navGroup}>
          <span className={styles.groupLabel}>OVERVIEW</span>
          <Link className={styles.navLink} data-active="true" href="/learn"><PortalIcon name="dashboard"/>Dashboard</Link>
          <button className={styles.navLink} type="button" onClick={() => setAssistantMode('learning')}><PortalIcon name="chat"/>Chat</button>
          <Link className={styles.navLink} href={defaultLesson.href}><PortalIcon name="lesson"/>Lesson</Link>
          <Link className={styles.navLink} href="/learn/hackathon"><PortalIcon name="tasks"/>Tasks</Link>
          <Link className={styles.navLink} href="/team"><PortalIcon name="team"/>Team</Link>
          {canViewPortfolio && <Link className={styles.portfolioSubLink} href={portfolioHref}>GMIT Portfolio</Link>}
        </div>

        <div className={styles.navGroup + ' ' + styles.colleagues}>
          <span className={styles.groupLabel}>COLLEAGUES</span>
          {colleagues.map((colleague) => <Link className={styles.colleagueLink} href="/team" key={colleague.id}>
            <MemberAvatar name={colleague.name} image={colleague.image} className={styles.colleagueAvatar}/>
            <span><strong>{colleague.name}</strong><small>{colleague.role}</small></span>
          </Link>)}
          {!colleagues.length && <span className={styles.directoryEmpty}>Your member network will appear here.</span>}
        </div>

        <div className={styles.sigmaLinks}>
          <button type="button" onClick={() => setAssistantMode('learning')} aria-label="Open Sigma AI for learning guidance"><PortalIcon name="sigma"/>SIGMA AI</button>
          <button type="button" onClick={() => setAssistantMode('operations')} aria-label="Open Sigma AI for hackathon operations guidance"><PortalIcon name="sigma"/>SIGMA AI</button>
        </div>
      </aside>

      <main className={styles.main}>
        <div className={styles.mobileBar}>
          <Link href="/learn" className={styles.wordmark} aria-label="UJ Invest member portal home">
            <Image src="/assets/icons/ujinvest-logo.svg" alt="" width={31} height={36}/>
            <span><strong>UJINVEST</strong><small>PORTAL</small></span>
          </Link>
          <div className={styles.mobileActions}><Link href="/profile" aria-label="Open profile"><MemberAvatar name={displayName} image={memberImage}/></Link><button type="button" onClick={() => setAssistantMode('learning')} aria-label="Open Sigma AI"><PortalIcon name="sigma"/></button></div>
        </div>

        <div className={styles.topbar}>
          <label className={styles.searchBox}>
            <PortalIcon name="search"/>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search your course here…" aria-label="Search learning courses"/>
            {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear course search">×</button>}
          </label>
          <div className={styles.filterWrap}>
            <button type="button" className={styles.filterButton} aria-label="Filter learning courses" aria-expanded={filterOpen} onClick={() => setFilterOpen((open) => !open)}><PortalIcon name="filter"/></button>
            {filterOpen && <div className={styles.filterMenu} role="group" aria-label="Course category filter">
              {FILTERS.map((item) => <button type="button" key={item.id} data-selected={filter === item.id} onClick={() => { setFilter(item.id); setFilterOpen(false); }}>{item.label}</button>)}
            </div>}
          </div>
        </div>

        <nav className={styles.mobileNav} aria-label="Member portal navigation">
          <Link href="/learn" aria-current="page"><PortalIcon name="dashboard"/>Home</Link>
          <Link href={defaultLesson.href}><PortalIcon name="lesson"/>Lessons</Link>
          <Link href="/learn/hackathon"><PortalIcon name="tasks"/>Tasks</Link>
          <Link href="/team"><PortalIcon name="team"/>Team</Link>
          {canViewPortfolio && <Link href={portfolioHref}>GMIT Portfolio</Link>}
        </nav>

        <section className={styles.hero} aria-labelledby="portal-hero-title">
          <div className={styles.heroWave} aria-hidden="true"><Image src="/member-portal/banner-wave.png" alt="" fill sizes="(max-width: 900px) calc(100vw - 44px), (max-width: 1280px) 72vw, 58vw" loading="eager" fetchPriority="high"/></div>
          <span className={styles.heroEyebrow}>ONLINE COURSE</span>
          <h1 id="portal-hero-title">{bannerTitle}</h1>
          <Link className={styles.heroAction} href={bannerHref}>Continue <span><PortalIcon name="play"/></span></Link>
        </section>

        <div className={styles.quickLinks} aria-label="Member learning shortcuts">
          <Link href="/learn/hackathon/session/event-readiness"><span><PortalIcon name="bell"/></span><small>HACKATHON</small><strong>Training course</strong><PortalIcon className={styles.quickMore} name="dots"/></Link>
          <button type="button" onClick={() => setFlashcardsOpen(true)}><span><PortalIcon name="profileBook"/></span><small>ACTIVE RECALL</small><strong>Review flashcards</strong><PortalIcon className={styles.quickMore} name="dots"/></button>
          <Link href="/learn/library"><span><PortalIcon name="profileChat"/></span><small>COURSE LIBRARY</small><strong>Books and references</strong><PortalIcon className={styles.quickMore} name="dots"/></Link>
        </div>

        <section className={styles.contentSection} aria-labelledby="continue-working-title">
          <div className={styles.sectionHeading}>
            <h2 id="continue-working-title">Continue Working</h2>
            <div className={styles.arrows}>
              <button type="button" onClick={() => scrollWorking(-1)} aria-label="Scroll work cards left"><PortalIcon name="left"/></button>
              <button type="button" onClick={() => scrollWorking(1)} aria-label="Scroll work cards right"><PortalIcon name="right"/></button>
            </div>
          </div>
          <div className={styles.focusGrid} ref={workingScroller}>
            {suggested.map((item, index) => {
              const progress = courses.find((course) => course.id === item.section);
              return <Link className={styles.focusCard} href={item.href} key={item.id}>
                <CourseArtwork trackId={WORK_ART[index % WORK_ART.length]}/>
                <span className={styles.tags}><span>{item.active ? 'IN PROGRESS' : item.trackLabel}</span></span>
                <h3>{item.title}</h3>
                <CourseProgress completed={progress?.completed ?? 0} total={progress?.lessonCount ?? 0} label={`${item.trackLabel} lessons completed`}/>
                <span className={styles.cardOwner}><MemberAvatar name={displayName} image={memberImage}/><span>{displayName}<small>{item.active ? 'Pick up where you left off' : 'Start this course'}</small></span></span>
              </Link>;
            })}
          </div>
        </section>

        <section className={styles.contentSection} aria-labelledby="continue-learning-title">
          <div className={styles.sectionHeading}>
            <h2 id="continue-learning-title">Continue Learning</h2>
            <div className={styles.arrows}>
              <button type="button" onClick={() => scrollCourses(-1)} aria-label="Scroll courses left"><PortalIcon name="left"/></button>
              <button type="button" onClick={() => scrollCourses(1)} aria-label="Scroll courses right"><PortalIcon name="right"/></button>
            </div>
          </div>
          {filteredCourses.length ? <div className={styles.courseRail} ref={courseScroller}>
            {filteredCourses.map((course) => <Link className={styles.courseCard} href={course.href} key={course.id}>
              <CourseArtwork trackId={course.id}/>
              <div className={styles.tags}><span>{course.label}</span>{['agents', 'blockchain', 'cloud', 'hackathon'].includes(course.id) && <span>HACKATHON</span>}</div>
              <h3>{course.title}</h3>
              <CourseProgress completed={course.completed} total={course.lessonCount} label={`${course.title} lessons completed`}/>
              <span className={styles.cardOwner}><MemberAvatar name={displayName} image={memberImage}/><span>{displayName}<small>Your learning progress</small></span></span>
            </Link>)}
          </div> : <p className={styles.emptyState}>No course matches that search. Try another word or choose a different filter.</p>}
        </section>

        <section className={styles.mentorSection} aria-labelledby="mentor-heading">
          <div className={styles.sectionHeading}><h2 id="mentor-heading">Your Mentor</h2><Link href="/learn/support">See All</Link></div>
          <div className={styles.mentorTableWrap}>
            <table className={styles.mentorTable}>
              <thead><tr><th>MENTOR NAME &amp; DATE</th><th>COURSE TYPE</th><th>COURSE TITLE</th><th>ACTIONS</th></tr></thead>
              <tbody><tr><td colSpan={4}>No mentoring sessions have been assigned yet.</td></tr></tbody>
            </table>
          </div>
        </section>

        <div className={styles.footerLinks}>
          <Link href="/learn/committee">Committee hub and handover</Link>
          <Link href="/learn/support">Member support</Link>
          {canReviewAssessments && <Link href="/learn/assessments/review">Practical work review</Link>}
          <span>{completedLessons} / {totalLessons} lessons complete · Your in-app progress is private to your account.</span>
        </div>
      </main>

      <aside className={styles.profilePanel}>
        <div className={styles.profileTop}><h2>Your Profile</h2><Link href="/profile" aria-label="Open profile"><PortalIcon name="more"/></Link></div>
        <Link href="/profile" className={styles.profileSummary}>
          <span className={styles.profileRing}><MemberAvatar name={displayName} image={memberImage}/></span>
          <strong>Good Morning {firstName}</strong>
          <small>Continue Your Journey And Achieve Your Target</small>
        </Link>
        <div className={styles.profileActions}>
          <Link href="/learn/support" aria-label="Member support"><PortalIcon name="profileBell"/></Link>
          <Link href="/learn/library" aria-label="Course library"><PortalIcon name="profileBook"/></Link>
          <button type="button" aria-label="Open Sigma AI learning guide" onClick={() => setAssistantMode('learning')}><PortalIcon name="profileChat"/></button>
        </div>
        <div className={styles.networkHeading}><h3>Your Network</h3><Link href="/team" aria-label="Open team directory"><PortalIcon name="plus"/></Link></div>
        <div className={styles.networkList}>
          {colleagues.map((colleague) => <div className={styles.networkPerson} key={colleague.id}>
            <MemberAvatar name={colleague.name} image={colleague.image} className={styles.networkAvatar}/>
            <span><strong>{colleague.name}</strong><small>{colleague.role} · {colleague.department}</small></span>
            <Link href="/team" className={styles.networkView} aria-label={`View ${colleague.name} in the team directory`}>View</Link>
          </div>)}
          {!colleagues.length && <p className={styles.networkEmpty}>Your member network will appear here.</p>}
        </div>
        <Link href="/team" className={styles.seeAll}>See All</Link>
      </aside>
    </div>

    {assistantMode && <div className={styles.modalBackdrop} onMouseDown={(event) => { if (event.currentTarget === event.target) setAssistantMode(null); }}>
      <section className={styles.assistantModal} role="dialog" aria-modal="true" aria-labelledby="sigma-modal-title">
        <header><div><span className={styles.eyebrow}>UJ INVEST / MEMBER GUIDE</span><h2 id="sigma-modal-title">Sigma AI · {assistantMode === 'learning' ? 'Learning guidance' : 'Hackathon operations'}</h2></div><button type="button" autoFocus onClick={() => setAssistantMode(null)} aria-label="Close Sigma AI" className={styles.closeButton}>×</button></header>
        <p className={styles.modalNotice}>{assistantMode === 'learning'
          ? 'Sigma uses the selected lesson and approved course books first. When needed, it can offer a small, bounded web search. Check its sources; AI can make mistakes.'
          : 'Sigma uses the selected Hackathon lesson and shared course books first. If configured, it may show bounded web results as general supplements. Suggestions are drafts; it cannot confirm committee decisions, owners, dates or approvals.'}</p>
        {assistantMode === 'operations' && <label className={styles.operationsTopic}>
          Hackathon planning topic
          <select aria-label="Choose a Hackathon operations topic" value={operationsLessonId} onChange={(event) => setOperationsLessonId(event.target.value)}>
            {operationsLessons.map((lesson) => <option key={lesson.id} value={lesson.id}>{lesson.title}</option>)}
          </select>
        </label>}
        <LessonTutor key={assistantMode === 'operations' ? `operations-${operationsLessonId}` : `learning-${defaultLesson.id}`} section={assistantMode === 'operations' ? 'hackathon' : defaultLesson.section} lessonId={assistantMode === 'operations' ? operationsLessonId : defaultLesson.id} mode={assistantMode} enabled={tutorEnabled} configured={tutorConfigured}/>
      </section>
    </div>}

    {flashcardsOpen && <div className={styles.modalBackdrop} onMouseDown={(event) => { if (event.currentTarget === event.target) setFlashcardsOpen(false); }}>
      <section className={styles.flashcardModal} role="dialog" aria-modal="true" aria-labelledby="flashcard-modal-title">
        <header><div><span className={styles.eyebrow}>ACTIVE RECALL</span><h2 id="flashcard-modal-title">Review your flashcards</h2></div><button type="button" autoFocus onClick={() => setFlashcardsOpen(false)} aria-label="Close flashcards" className={styles.closeButton}>×</button></header>
        <FlashcardDeck />
      </section>
    </div>}
  </div>;
}
