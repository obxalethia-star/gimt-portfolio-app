import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { getSessionUser } from '@/lib/better-auth/session';
import { isAdminRole } from '@/lib/markets';
import { COMPETENCY_SCALE, LEARNING_TRACKS, ROLE_PATHWAYS, type LearningTrack } from '@/lib/learning/content';
import { getCommitteeProgress, getLearningCompetencies, getLearningProgress } from '@/lib/learning/server';
import { setCompetencyLevel } from '@/app/(root)/learn/actions';
import type { LearningStatus } from '@/database/models/learning-progress.model';
import LessonList from '@/components/learn/LessonList';
import CertificateUpload from '@/components/learn/CertificateUpload';
import LibraryDocuments from '@/components/learn/LibraryDocuments';
import LearningBooks from '@/components/learn/LearningBooks';
import CommunityVoiceCapstone from '@/components/learn/CommunityVoiceCapstone';
import LearningOpenTracker from '@/components/learn/LearningOpenTracker';

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }): Promise<Metadata> {
  const { section } = await params;
  const track = LEARNING_TRACKS[section];
  return { title: track ? `${track.label} | UJ Invest Learn` : `${section} | UJ Invest Learn` };
}

const handoverTopics = [
  { title: 'Mandate and responsibilities', copy: 'What the portfolio or subcommittee owns, its recurring duties and the decisions it can make.' },
  { title: 'Work in progress', copy: 'Current projects, owners, status, next action, deadlines and links to the source files.' },
  { title: 'People and relationships', copy: 'Role-based contacts, partner history, meeting context and any follow-up owed.' },
  { title: 'Budget, systems and access', copy: 'Approved budget assumptions and system inventory. Never include passwords, API keys or personal recovery codes.' },
  { title: 'Risks and lessons', copy: 'What went wrong, what worked, controls to retain and recommendations for the incoming cohort.' },
  { title: 'First 30 days', copy: 'A practical starting checklist with useful resources, calendar dates and the person to ask for help.' },
];

function HandoverPage({ members }: { members: Awaited<ReturnType<typeof getCommitteeProgress>> | null }) {
  return <div className="learn-page learn-interior-page">
    <section className="learn-track-hero"><div><span className="site-eyebrow">PEOPLE / COMMITTEE & HANDOVER</span><h1>Leave a useful trail.</h1><p>Handover is part of the role. Give the incoming executive or subcommittee member enough context to continue work without starting from zero.</p></div><a className="learn-primary-action" href="/api/learn/committee/template" download>Download the handover template <ArrowUpRight size={15}/></a></section>
    <section className="learn-handover-grid">{handoverTopics.map((topic, index) => <article key={topic.title}><span>0{index + 1}</span><h2>{topic.title}</h2><p>{topic.copy}</p></article>)}</section>
    <section className="learn-handover-note"><ShieldCheck size={19}/><p>Keep this hub internal. Check that documents contain no passwords, API keys, personal data or confidential partner information before sharing them with the next cohort.</p></section>
    {members && <section className="learn-committee-progress"><div className="learn-section-header"><div><span className="site-eyebrow">ADMIN VIEW / MEMBER LEARNING</span><h2>Committee progress</h2></div><span>{members.length} member accounts</span></div><div className="learn-member-table"><div className="learn-member-row learn-member-row-head"><span>Member</span><span>Role</span><span>Department</span><span>Lessons complete</span></div>{members.map((member) => <div className="learn-member-row" key={member.id}><strong>{member.name}</strong><span>{member.role}</span><span>{member.department}</span><span>{member.done}{member.total ? ` / ${member.total}` : ' / —'}</span></div>)}</div></section>}
    <section className="learn-handover-callout"><div><span className="site-eyebrow">TEAM LIBRARY</span><h2>Keep approved documents together.</h2><p>Programme proposals and formal documents belong in the restricted internal library.</p></div><Link href="/learn/library" className="learn-outline-action">Open the library <ArrowRight size={15}/></Link></section>
  </div>;
}

function LibraryPage({ isAdmin }: { isAdmin: boolean }) {
  return <div className="learn-page learn-interior-page">
    <section className="learn-track-hero"><div><span className="site-eyebrow">PEOPLE / PRIVATE LIBRARY</span><h1>Course books and committee knowledge.</h1><p>Find shared learning books for each subject and open a cited page for more detail. Committee handovers and programme records stay in their separate library.</p></div><div className="learn-restricted-label"><ShieldCheck size={17}/> {isAdmin ? 'Administrator access' : 'Member access'}</div></section>
    <LearningBooks isAdmin={isAdmin}/>
    <LibraryDocuments isAdmin={isAdmin}/>
  </div>;
}

function PathwaySection({ competencies }: { competencies: Awaited<ReturnType<typeof getLearningCompetencies>> }) {
  const levelByKey = new Map(competencies.map((item) => [item.competencyKey, item.level]));
  return <section className="learn-pathway-section"><div className="learn-section-header"><div><span className="site-eyebrow">YOUR ROLE / SKILL RATINGS</span><h2>Pick skills for your role.</h2></div><span>Your ratings are saved to your profile</span></div><p className="learn-scale-note">Rate each skill from 1 to 5. A 1 means you know the basic terms; a 5 means you can teach the skill to someone else. Your ratings are saved to your profile and help suggest what to practise next. They are not test results or AI judgements.</p><div className="learn-scale-grid">{COMPETENCY_SCALE.map((item) => <article key={item.value}><span>{item.value}</span><strong>{item.title}</strong><p>{item.description}</p></article>)}</div>
    <div className="learn-pathway-list">{ROLE_PATHWAYS.map((pathway) => <details className="learn-pathway" key={pathway.id} open={pathway.id === 'markets'}><summary><div><span className="site-eyebrow">{pathway.audience}</span><h3>{pathway.name}</h3><p>{pathway.summary}</p></div><span className="learn-pathway-chevron">+</span></summary><div className="learn-skill-list">{pathway.skills.map((skill) => {
      const current = levelByKey.get(skill.key);
      const needsWork = current === undefined || current < skill.target;
      return <article className="learn-skill-card" key={skill.key}><div className="learn-skill-copy"><span className="site-eyebrow">TARGET SKILL LEVEL {skill.target}</span><h4>{skill.title}</h4><p>{skill.description}</p><a href={skill.resourceUrl} target="_blank" rel="noreferrer">{skill.resourceName}<ArrowUpRight size={13}/></a></div><div className="learn-skill-rating"><strong>{current ? `Your rating: ${current}/5` : 'Not rated yet'}</strong>{needsWork && <span>Recommended next step</span>}<form action={setCompetencyLevel}><input type="hidden" name="competencyKey" value={skill.key}/><label className="sr-only" htmlFor={skill.key}>Rate {skill.title}</label><select id={skill.key} name="level" defaultValue={current ?? ''} required><option value="" disabled>Choose your level</option>{COMPETENCY_SCALE.map((level) => <option key={level.value} value={level.value}>{level.value} · {level.title}</option>)}</select><button type="submit">Save rating</button></form></div></article>;
    })}</div></details>)}</div></section>;
}

export default async function LearnSectionPage({ params, searchParams }: { params: Promise<{ section: string }>; searchParams: Promise<{ q?: string }> }) {
  const { section } = await params;
  const user = await getSessionUser();
  if (!user) redirect('/sign-in');

  if (section === 'committee') {
    const members = isAdminRole(user.teamRole) ? await getCommitteeProgress() : null;
    return <HandoverPage members={members}/>;
  }
  if (section === 'library') {
    return <LibraryPage isAdmin={isAdminRole(user.teamRole)}/>;
  }

  const track: LearningTrack | undefined = LEARNING_TRACKS[section];
  if (!track) notFound();
  const [{ q = '' }, progress] = await Promise.all([searchParams, getLearningProgress(user.id)]);
  const statusById = new Map<string, LearningStatus>(progress.map((item) => [item.lessonId, item.status]));
  const complete = track.lessons.filter((lesson) => statusById.get(lesson.id) === 'done').length;
  const percent = Math.round(complete / track.lessons.length * 100);
  const competencies = section === 'toolbox' ? await getLearningCompetencies(user.id) : [];

  return <div className="learn-page learn-interior-page">
    <LearningOpenTracker lessonId={track.lessons[0].id}/>
    <section className="learn-track-hero"><div><span className="site-eyebrow">{track.eyebrow}</span><h1>{track.title}</h1><p>{track.summary}</p></div><div className="learn-track-score"><span>YOUR PROGRESS</span><strong>{complete}<small> / {track.lessons.length}</small></strong><div className="learn-progress-track"><span style={{ width: `${percent}%` }}/></div><span>{percent}% complete</span></div></section>
    {section === 'toolbox' && <><PathwaySection competencies={competencies}/><CertificateUpload/></>}
    {section === 'intelligence' && <div className="learn-scope-note"><span className="site-eyebrow">MARKET INTELLIGENCE NOTE</span><p>The team skill plans for Global Markets, Local Markets, Marketing and Treasury are in <Link href="/learn/toolbox">Team Skills & Tools</Link>.</p></div>}
    <LessonList section={track.id} lessons={track.lessons} statusById={statusById} query={q}/>
    {section === 'agents' && <CommunityVoiceCapstone completed={complete} total={track.lessons.length}/>}
  </div>;
}
