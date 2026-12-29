import type { ReactNode } from 'react';

export default function SitePageIntro({ eyebrow, title, lead, index }: { eyebrow: string; title: ReactNode; lead: string; index: string }) {
  return (
    <section className="site-page-intro">
      <div className="site-page-index"><span className="site-eyebrow">{index} / UJ INVEST</span><span className="site-index-line" /></div>
      <div><p className="site-eyebrow">{eyebrow}</p><h1>{title}</h1><p className="site-page-lead">{lead}</p></div>
    </section>
  );
}
