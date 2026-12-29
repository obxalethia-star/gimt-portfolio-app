import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CalendarClock, Gauge, Lightbulb, ShieldCheck } from 'lucide-react';
import SitePageIntro from '@/components/site/SitePageIntro';
import { HACKATHON_TRACKS } from '@/lib/site/content';

export const metadata: Metadata = { title: 'Finance Futures Hackathon | UJ Invest', description: 'The proposed UJ Invest × Roostoo Finance Futures Hackathon for 2027.' };

export default function HackathonPage() {
  return <>
    <SitePageIntro index="05" eyebrow="UJ INVEST × ROOSTOO · PROPOSED 2027 PROGRAMME" title={<>Finance Futures:<br/><em>build what’s next.</em></>} lead="A proposed student hackathon exploring investment management, AI, market risk and optional blockchain applications." />
    <section className="site-event-banner"><div><span className="site-eyebrow">EVENT TIMING</span><strong>Dates to be confirmed</strong><span>Programme documents differ on the schedule. No countdown is shown until dates are confirmed.</span></div><CalendarClock size={30} strokeWidth={1.4}/></section>
    <section className="site-hackathon-content"><div className="site-section-heading"><span className="site-eyebrow">CHALLENGE AREAS</span><h2>Four routes into<br />finance futures.</h2><p>The draft programme invites teams to build and defend an idea with evidence, working code or a clear concept and thoughtful risk analysis.</p></div><div className="site-challenge-list">{HACKATHON_TRACKS.map((track, i) => <article key={track}><span>0{i + 1}</span><h3>{track}</h3><ArrowRight size={19}/></article>)}</div></section>
    <section className="site-event-standards"><div><Gauge size={25}/><span className="site-eyebrow">WHAT STRONG WORK LOOKS LIKE</span><h2>Clear reasoning.<br/>Responsible execution.</h2></div><div className="site-standard-points"><p>Teams should be able to explain their assumptions, show how their work runs and describe what could go wrong.</p><p>The proposal sets out portfolio and risk analysis standards, reproducible code or research, a concise presentation and clear risk disclosure. Final standards and judging arrangements remain subject to confirmation.</p><p><ShieldCheck size={17}/> Any data, AI and intellectual-property rules will be shared through the approved event process.</p></div></section>
    <section className="site-hackathon-cta"><Lightbulb size={24}/><div><span className="site-eyebrow">A PROPOSAL IN DEVELOPMENT</span><h2>Help shape the next version.</h2><p>Partnerships, mentors, dates and event requirements will be updated when confirmed.</p></div><Link href="/contact" className="site-button site-button-primary">Contact UJ Invest <ArrowRight size={16}/></Link></section>
  </>;
}
