'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LEARN_NAV } from '@/lib/learning/content';

export default function LearnNav() {
  const pathname = usePathname();
  return (
    <nav className="learn-nav" data-learn-tour="navigation" aria-label="Member development sections">
      {LEARN_NAV.map((item, index) => {
        const active = item.href === '/learn' ? pathname === '/learn' : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return <Link key={item.href} href={item.href} data-active={active} aria-current={active ? 'page' : undefined}><span>{String(index).padStart(2, '0')}</span>{item.label}</Link>;
      })}
    </nav>
  );
}
