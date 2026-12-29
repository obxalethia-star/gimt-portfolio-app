import Link from 'next/link';
import Image from 'next/image';
import { SITE_NAV } from '@/lib/site/content';

function SiteLinks({ mobile = false }: { mobile?: boolean }) {
  return SITE_NAV.map((item) => (
    <Link key={item.href} href={item.href} className={mobile ? 'site-mobile-link' : 'site-nav-link'}>
      {item.label}
    </Link>
  ));
}

export default function PublicHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="site-wordmark" aria-label="UJ Invest home">
          <Image src="/assets/images/ujinvest-logo-email.png" alt="" width={36} height={36} className="site-wordmark-logo" />
          <span>UJ Invest<span className="site-wordmark-sub">STUDENT INVESTMENT SOCIETY</span></span>
        </Link>
        <nav className="site-desktop-nav" aria-label="Main navigation"><SiteLinks /></nav>
        <div className="site-header-actions">
          <Link href="/sign-in" className="site-login">Member sign in</Link>
          <Link href="/sign-up" className="site-access">Access platform <span aria-hidden="true">↗</span></Link>
        </div>
        <details className="site-mobile-menu">
          <summary aria-label="Open navigation menu"><span></span><span></span><span></span></summary>
          <nav aria-label="Mobile navigation"><SiteLinks mobile /><Link href="/sign-in" className="site-mobile-link">Member sign in</Link></nav>
        </details>
      </div>
    </header>
  );
}
