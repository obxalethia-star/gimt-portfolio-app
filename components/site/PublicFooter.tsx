import Link from 'next/link';
import Image from 'next/image';
import { SOCIAL_LINKS } from '@/lib/site/content';

export default function PublicFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-main">
        <div>
          <Link href="/" className="site-wordmark"><Image src="/assets/images/ujinvest-logo-email.png" alt="" width={36} height={36} className="site-wordmark-logo" /><span>UJ Invest<span className="site-wordmark-sub">STUDENT INVESTMENT SOCIETY</span></span></Link>
          <p>Building financial understanding and practical market experience at the University of Johannesburg.</p>
        </div>
        <div className="site-footer-links"><span className="site-eyebrow">Explore</span><Link href="/about">About UJ Invest</Link><Link href="/team">Our team</Link><Link href="/labs">GMIT Labs</Link><Link href="/contact">Contact</Link></div>
        <div className="site-footer-links"><span className="site-eyebrow">Follow</span>{SOCIAL_LINKS.map((item) => <a key={item.label} href={item.href} target="_blank" rel="noreferrer">{item.label} ↗</a>)}</div>
      </div>
      <div className="site-footer-bottom"><span>UJ Invest · University of Johannesburg</span><span>GMIT Labs is a proposed initiative and is not yet established.</span></div>
    </footer>
  );
}
