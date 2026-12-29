import type { Metadata } from 'next';
import { EXECUTIVE_TEAM } from '@/lib/site/content';
import SitePageIntro from '@/components/site/SitePageIntro';

export const metadata: Metadata = { title: 'Our Team | UJ Invest', description: 'Meet the UJ Invest executive committee for the 2026–2027 term.' };

const groups = [
  { title: 'Executive leadership', description: 'Society-wide leadership and governance.', roles: ['President', 'Vice President', 'Secretary-General', 'Treasurer'] },
  { title: 'Investment portfolios', description: 'Global and local market portfolio leadership.', roles: ['Global Markets', 'Local Markets'] },
  { title: 'Society departments', description: 'Communications, relationships and editorial work.', roles: ['Marketing', 'Corporate Relations', 'Editorial'] },
];

export default function TeamPage() {
  return <>
    <SitePageIntro index="02" eyebrow="THE PEOPLE" title={<>A society is built<br/>by its members.</>} lead="Meet the executive committee currently serving UJ Invest for the 2026–2027 society year." />
    <section className="site-team-note"><span className="site-note-icon">i</span><p>The public records supplied so far confirm these executive names and roles. Study programmes, years of study, years served and the full subcommittee roster are awaiting confirmation and will be added once the current team list is approved.</p></section>
    <section className="site-team-groups">{groups.map((group, groupIndex) => {
      const members = EXECUTIVE_TEAM.filter((member) => group.roles.some((role) => member.role === role || member.portfolio === role));
      return <div className="site-team-group" key={group.title}><div className="site-team-group-heading"><div><span className="site-eyebrow">0{groupIndex + 1} / 03</span><h2>{group.title}</h2></div><p>{group.description}</p></div><div className="site-team-grid">{members.map((member, index) => <article className="site-person-card" key={member.name}><div className="site-person-top"><span className="site-person-number">{String(index + 1).padStart(2, '0')}</span><span className="site-person-initials" aria-hidden="true">{member.name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('')}</span></div><h3>{member.name}</h3><p className="site-person-role">{member.role}</p><div className="site-person-details"><span><b>Portfolio</b>{member.portfolio}</span><span><b>Study programme</b>To be confirmed</span><span><b>Years with UJ Invest</b>To be confirmed</span></div></article>)}</div></div>;
    })}</section>
    <section className="site-team-join"><div><span className="site-eyebrow">SUBCOMMITTEE MEMBERS</span><h2>The full team belongs here.</h2><p>Subcommittee roles and member profiles will be added after the executive committee verifies names, study programmes and joining years.</p></div><span className="site-team-count">TEAM<br/><strong>2026—27</strong></span></section>
  </>;
}
