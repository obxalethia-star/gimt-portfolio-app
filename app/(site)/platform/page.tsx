import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, LockKeyhole } from 'lucide-react';
import SitePageIntro from '@/components/site/SitePageIntro';
import { PLATFORM_AREAS } from '@/lib/site/content';

export const metadata: Metadata = { title: 'Platform | UJ Invest', description: 'The member tools and initiatives supporting UJ Invest.' };

export default function PlatformPage() {
  return <>
    <SitePageIntro index="03" eyebrow="TOOLS & INITIATIVES" title={<>A platform for<br/>investment ideas.</>} lead="UJ Invest combines a working member market dashboard with longer-term research and technology concepts that are still taking shape." />
    <section className="site-platform-list">{PLATFORM_AREAS.map((item) => <article className="site-platform-row" key={item.number}><span className="site-platform-number">{item.number}</span><div><span className="site-eyebrow">{item.status}</span><h2>{item.title}</h2></div><p>{item.summary}</p><ArrowUpRight size={20}/></article>)}</section>
    <section className="site-platform-access"><div className="site-access-symbol"><LockKeyhole size={24}/></div><div><span className="site-eyebrow">MEMBER ACCESS</span><h2>The trading terminal is for society members.</h2><p>Sign in to access the Global Markets and Local Markets dashboards and related portfolio tools.</p></div><Link className="site-button site-button-primary" href="/sign-in">Sign in <ArrowUpRight size={16}/></Link></section>
  </>;
}
