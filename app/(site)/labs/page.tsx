import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, FlaskConical, Layers3, Orbit } from 'lucide-react';
import SitePageIntro from '@/components/site/SitePageIntro';

export const metadata: Metadata = { title: 'GMIT Labs | UJ Invest', description: 'The proposed direction for GMIT Labs at UJ Invest.' };

export default function LabsPage() {
  return <>
    <SitePageIntro index="04" eyebrow="A PROPOSED INITIATIVE" title={<>GMIT Labs is<br/>still taking shape.</>} lead="GMIT Labs is an idea UJ Invest is exploring: a place where students can work across finance, markets, data and technology." />
    <section className="site-lab-status"><div className="site-lab-status-mark"><FlaskConical size={25}/></div><div><span className="site-eyebrow">CURRENT STATUS</span><h2>Not yet established.</h2><p>GMIT Labs is not currently an established company or operating lab. This page describes an initiative under consideration, not an existing entity.</p></div><span className="site-lab-badge">PROPOSED</span></section>
    <section className="site-lab-story"><div><span className="site-eyebrow">THE DIRECTION</span><h2>Connect what students know with what they can build.</h2></div><div><p>The proposal is to create an applied environment for members to explore investment research, market data and financial technology through collaborative projects. The work would grow from UJ Invest’s current member capacity and would need the society’s approval, resources and appropriate university governance before it becomes operational.</p><p>Any future lab structure, programme, partnerships or services would be shared here only after they are confirmed.</p></div></section>
    <section className="site-lab-principles">{[{icon: Orbit, title: 'Explore', text: 'Start with real questions from markets and financial services.'}, {icon: Layers3, title: 'Prototype', text: 'Build practical concepts with transparent assumptions and responsible use of data.'}, {icon: FlaskConical, title: 'Review', text: 'Test ideas with people who can challenge the analysis and its limits.'}].map((item, i) => <article key={item.title}><span>0{i + 1}</span><item.icon size={24}/><h3>{item.title}</h3><p>{item.text}</p></article>)}</section>
    <section className="site-inline-cta"><div><FlaskConical size={22}/><div><h2>Start with UJ Invest</h2><p>Follow the society as this proposal develops.</p></div></div><Link href="/team" className="site-button site-button-primary">Meet the committee <ArrowRight size={16}/></Link></section>
  </>;
}
