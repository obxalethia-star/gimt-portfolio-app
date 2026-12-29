import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BarChart3, Globe2, Handshake, LineChart, ShieldCheck } from 'lucide-react';
import SitePageIntro from '@/components/site/SitePageIntro';

export const metadata: Metadata = { title: 'About UJ Invest', description: 'Learn about UJ Invest, the University of Johannesburg student investment society.' };

const work = [
  { icon: Globe2, title: 'Global markets', copy: 'Members explore international companies and markets through a dedicated global portfolio team.' },
  { icon: BarChart3, title: 'Local markets', copy: 'The society also follows South African listed companies and the Johannesburg Stock Exchange.' },
  { icon: LineChart, title: 'Investment thinking', copy: 'Research and portfolio discussions help members connect financial information with investment decisions.' },
  { icon: Handshake, title: 'A student community', copy: 'Portfolio, marketing, corporate relations, editorial and executive roles work together across the society.' },
];

export default function AboutPage() {
  return <>
    <SitePageIntro index="01" eyebrow="WHO WE ARE" title={<>Finance is a field<br/>you can take part in.</>} lead="UJ Invest is a University of Johannesburg student community passionate about finance, investment and the forces that shape markets." />
    <section className="site-page-body site-about-layout"><div className="site-about-quote"><span>OUR PURPOSE / 01</span><blockquote>Make financial markets more understandable, more collaborative and more accessible to students.</blockquote><span className="site-about-quote-mark">UJI</span></div><div className="site-about-copy"><p className="site-eyebrow">A SOCIETY BUILT AROUND PARTICIPATION</p><p>We bring together students with different interests to investigate businesses, follow markets and develop thoughtful investment perspectives. Our work spans local and global markets, supported by communication, relationship-building and society operations.</p><p>UJ Invest is a student society. It is not a licensed investment adviser and its market discussions are educational; they are not personal financial advice.</p><Link className="site-text-link" href="/team">See the executive committee <ArrowRight size={16}/></Link></div></section>
    <section className="site-work-section"><div className="site-section-heading"><span className="site-eyebrow">WHAT WE DO</span><h2>Our work, in four parts.</h2><p>The society’s current capabilities are grounded in the members and portfolios it has today.</p></div><div className="site-work-grid">{work.map((item, index) => <article className="site-work-card" key={item.title}><span className="site-card-index">0{index + 1}</span><item.icon size={22} strokeWidth={1.4}/><h3>{item.title}</h3><p>{item.copy}</p></article>)}</div></section>
    <section className="site-inline-cta"><div><ShieldCheck size={22}/><div><h2>Explore the members’ platform</h2><p>Market dashboards and portfolio tools are available inside the signed-in member app.</p></div></div><Link href="/sign-in" className="site-button site-button-primary">Member sign in <ArrowRight size={16}/></Link></section>
  </>;
}
