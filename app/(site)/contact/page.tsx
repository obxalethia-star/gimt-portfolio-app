import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Mail, MessageCircleQuestion } from 'lucide-react';
import SitePageIntro from '@/components/site/SitePageIntro';
import { SOCIAL_LINKS } from '@/lib/site/content';

export const metadata: Metadata = { title: 'Contact UJ Invest', description: 'Contact the UJ Invest student investment society.' };

const faqs = [
  { q: 'What is UJ Invest?', a: 'UJ Invest is a student community at the University of Johannesburg focused on finance, investment and markets.' },
  { q: 'Is GMIT Labs already established?', a: 'No. GMIT Labs is a proposed initiative under consideration and is not yet an established company or operating lab.' },
  { q: 'How do I access the member platform?', a: 'Use the member sign-in link. Access to society tools is managed through the existing UJ Invest account system.' },
  { q: 'Are the Finance Futures Hackathon dates confirmed?', a: 'No. Programme documents contain different dates, so the public site shows dates to be confirmed.' },
];

export default function ContactPage() {
  return <>
    <SitePageIntro index="07" eyebrow="CONTACT & QUESTIONS" title={<>Let’s start<br/>a conversation.</>} lead="Reach out to UJ Invest about the society, its current portfolios, the proposed GMIT Labs initiative or future partnerships." />
    <section className="site-contact-cards"><a className="site-contact-card" href="mailto:ujinvestmentsociety@outlook.com"><Mail size={23}/><span className="site-eyebrow">EMAIL THE SOCIETY</span><strong>ujinvestmentsociety@outlook.com</strong><ArrowUpRight size={18}/></a><div className="site-contact-card"><MessageCircleQuestion size={23}/><span className="site-eyebrow">SOCIAL CHANNELS</span><div className="site-contact-social">{SOCIAL_LINKS.map((social) => <a key={social.label} href={social.href} target="_blank" rel="noreferrer">{social.label} ↗</a>)}</div></div></section>
    <section className="site-faq-section"><div className="site-section-heading"><span className="site-eyebrow">FAQ</span><h2>Good to know.</h2></div><div className="site-faq-list">{faqs.map((item, index) => <details key={item.q}><summary><span>0{index + 1}</span>{item.q}<b aria-hidden="true">+</b></summary><p>{item.a}</p></details>)}</div></section>
    <section className="site-contact-member"><div><span className="site-eyebrow">MEMBERS</span><h2>Already part of the society?</h2><p>Sign in to open the member platform.</p></div><Link href="/sign-in" className="site-button site-button-primary">Member sign in <ArrowUpRight size={17}/></Link></section>
  </>;
}
