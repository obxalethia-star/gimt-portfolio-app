import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUpRight, ChartNoAxesCombined, Compass, Layers3, UsersRound } from 'lucide-react';
import { PLATFORM_AREAS, SOCIAL_LINKS } from '@/lib/site/content';

export const metadata = { title: 'UJ Invest | Student Investment Society', description: 'A University of Johannesburg student community exploring finance, investment and markets.' };

export default function PublicHomePage() {
  return (
    <>
      <section className="site-hero">
        <div className="site-hero-grid" aria-hidden="true"></div>
        <div className="site-hero-copy">
          <span className="site-eyebrow"><span className="site-live-dot"></span> UNIVERSITY OF JOHANNESBURG · STUDENT SOCIETY</span>
          <h1>Make sense of<br /><em>the markets.</em></h1>
          <p className="site-hero-lede">UJ Invest brings students together to explore investment thinking, financial markets and the ideas shaping what comes next.</p>
          <div className="site-hero-actions"><Link href="/about" className="site-button site-button-primary">Discover the society <ArrowRight size={17} /></Link><Link href="/team" className="site-button site-button-quiet">Meet this year’s team <ArrowUpRight size={16} /></Link></div>
          <div className="site-hero-social"><span>Find us</span>{SOCIAL_LINKS.map((social) => <a key={social.label} href={social.href} target="_blank" rel="noreferrer">{social.label} ↗</a>)}</div>
        </div>
        <div className="site-hero-art" aria-label="Abstract market chart illustration">
          <div className="site-art-top"><span>UJ INVEST / 2026—27</span><span>MARKETS, MADE ACCESSIBLE</span></div>
          <div className="site-art-chart"><span className="site-chart-grid site-chart-grid-a"></span><span className="site-chart-grid site-chart-grid-b"></span><span className="site-chart-grid site-chart-grid-c"></span><span className="site-chart-axis">CAPABILITY / TIME</span><svg viewBox="0 0 760 440" role="img" aria-label="A rising abstract line chart"><path className="site-chart-area" d="M0 374 C66 352 67 335 125 346 S193 319 238 326 S304 296 352 312 S409 249 463 271 S527 216 568 232 S633 141 680 168 S722 101 760 75 V440 H0Z"/><path className="site-chart-line" d="M0 374 C66 352 67 335 125 346 S193 319 238 326 S304 296 352 312 S409 249 463 271 S527 216 568 232 S633 141 680 168 S722 101 760 75"/><circle cx="680" cy="168" r="8" className="site-chart-point"/><circle cx="760" cy="75" r="5" className="site-chart-point-small"/></svg><div className="site-chart-note"><span>01 / PEOPLE</span><strong>Curiosity<br />into capability</strong><ArrowDown size={18}/></div></div>
          <div className="site-art-bottom"><span>STUDENT LED</span><span>JOHANNESBURG, ZA</span><span>EST. UJ INVEST</span></div>
        </div>
        <Link href="#what-we-do" className="site-scroll-cue"><span>Scroll to explore</span><ArrowDown size={15}/></Link>
      </section>
      <section className="site-intro-band" id="what-we-do"><div className="site-intro-label"><span className="site-eyebrow">01 / THE SOCIETY</span><span>FINANCE · RESEARCH · COMMUNITY</span></div><div><h2>One student society.<br /><span>Many ways to grow.</span></h2><p>We create space for students to learn about markets, work together on investment ideas and build the confidence to take part in conversations about capital and the economy.</p><Link className="site-text-link" href="/about">More about UJ Invest <ArrowUpRight size={16}/></Link></div></section>
      <section className="site-capabilities"><div className="site-section-heading"><span className="site-eyebrow">02 / OUR PLATFORM</span><h2>Ideas that meet<br />the real world.</h2><p>Our current work blends member-led market activity with a growing set of digital and research initiatives.</p></div><div className="site-capability-grid">{PLATFORM_AREAS.map((area, index) => {const Icon = [ChartNoAxesCombined, Compass, Layers3, UsersRound][index]; return <article className="site-capability" key={area.number}><div className="site-capability-top"><span>{area.number} / 04</span><span className="site-status">{area.status}</span></div><Icon className="site-capability-icon" strokeWidth={1.35} /><h3>{area.title}</h3><p>{area.summary}</p><Link href={index === 3 ? '/hackathon' : '/platform'} aria-label={`Learn about ${area.title}`}>Explore <ArrowUpRight size={15}/></Link></article>})}</div></section>
      <section className="site-labs-band"><div className="site-labs-label"><span className="site-eyebrow">03 / IN DEVELOPMENT</span><span className="site-labs-stamp">PROPOSED<br/>INITIATIVE</span></div><div className="site-labs-copy"><p className="site-eyebrow">A PLACE TO BUILD WHAT’S NEXT</p><h2>GMIT Labs<span className="site-asterisk">*</span></h2><p>GMIT Labs is a proposed initiative to give UJ Invest members room to experiment with finance, data and technology. It has not yet been established; the page explains the direction under consideration.</p><Link href="/labs" className="site-button site-button-outline">About the proposal <ArrowRight size={16}/></Link><small>* Proposed. Not yet established as a lab or company.</small></div><div className="site-labs-visual" aria-hidden="true"><div className="site-orbit site-orbit-outer"></div><div className="site-orbit site-orbit-inner"></div><span className="site-orbit-core">G</span><span className="site-orbit-index">IDEAS<br/>IN MOTION</span></div></section>
      <section className="site-team-cta"><div><span className="site-eyebrow">04 / THE PEOPLE BEHIND IT</span><h2>Meet the 2026—27<br />executive committee.</h2><p>See the society’s current executive leadership and portfolio structure.</p></div><Link href="/team" className="site-button site-button-primary">View the team <ArrowRight size={17}/></Link></section>
      <section className="site-contact-strip"><div><span className="site-eyebrow">STAY IN THE LOOP</span><h2>Follow the society.</h2></div><div className="site-social-row">{SOCIAL_LINKS.map((social, i) => <a key={social.label} href={social.href} target="_blank" rel="noreferrer"><span>0{i + 1}</span>{social.label}<ArrowUpRight size={16}/></a>)}</div></section>
    </>
  );
}
