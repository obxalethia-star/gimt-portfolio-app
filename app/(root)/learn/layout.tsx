import LearnNav from '@/components/learn/LearnNav';
import LearnTour from '@/components/learn/LearnTour';

export const metadata = { title: 'Learn | UJ Invest' };

export default function LearnLayout({ children }: { children: React.ReactNode }) {
  return <div className="learn-shell"><div className="learn-page-heading"><div><span className="site-eyebrow">UJ INVEST / MEMBER DEVELOPMENT</span><p>Training, practice and committee continuity</p></div><div className="learn-heading-actions"><span className="learn-private-label">PRIVATE · SIGNED-IN MEMBERS</span><LearnTour /></div></div><LearnNav />{children}</div>;
}
