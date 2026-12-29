import type { Metadata } from 'next';
import { ArrowUpRight, Handshake } from 'lucide-react';
import SitePageIntro from '@/components/site/SitePageIntro';
import { PARTNERS } from '@/lib/site/content';

export const metadata: Metadata = { title: 'Partners | UJ Invest', description: 'Current and proposed partners connected to UJ Invest programmes.' };

export default function PartnersPage() {
  return <>
    <SitePageIntro index="06" eyebrow="COLLABORATION" title={<>Good work gets<br/>better together.</>} lead="UJ Invest works with people and organisations who help students engage with finance, investment and innovation." />
    <section className="site-partner-intro"><Handshake size={25}/><div><span className="site-eyebrow">FINANCE FUTURES PROGRAMME</span><h2>Confirmed and proposed relationships are shown separately.</h2><p>Some organisations appear in draft programme documents. Their inclusion here does not imply a signed agreement, sponsorship or commitment.</p></div></section>
    <section className="site-partner-list">{PARTNERS.map((partner, i) => <article key={partner.name}><span>0{i + 1}</span><div><h3>{partner.name}</h3><p>{partner.note}</p></div><ArrowUpRight size={18}/></article>)}</section>
  </>;
}
