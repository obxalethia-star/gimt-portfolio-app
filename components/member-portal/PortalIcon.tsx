type PortalIconName =
  | 'dashboard' | 'chat' | 'lesson' | 'tasks' | 'team' | 'sigma'
  | 'search' | 'filter' | 'more' | 'bell' | 'dots' | 'left' | 'right'
  | 'heart' | 'profileBell' | 'profileBook' | 'profileChat' | 'plus' | 'play';

export default function PortalIcon({
  name,
  className,
}: {
  name: PortalIconName;
  className?: string;
}) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <use href={`/member-portal/design-icons.svg#portal-${name}`} />
    </svg>
  );
}
