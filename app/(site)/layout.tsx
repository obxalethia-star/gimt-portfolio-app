import PublicHeader from '@/components/site/PublicHeader';
import PublicFooter from '@/components/site/PublicFooter';

export default function PublicSiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site-shell">
      <PublicHeader />
      <main>{children}</main>
      <PublicFooter />
    </div>
  );
}
