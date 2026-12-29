'use client';

import Link from "next/link";
import {usePathname} from "next/navigation";
import {isAdminRole, isAlumniRole, marketFromPathname, marketHref} from "@/lib/markets";

// The logo returns to the dashboard of whichever team section you're in
const HomeLink = ({ className, children, userRole, userDepartment }: { className?: string; children: React.ReactNode; userRole?: string | null; userDepartment?: string | null }) => {
    const pathname = usePathname();
    const market = marketFromPathname(pathname);
    const memberPortalHome = isAlumniRole(userRole) || isAdminRole(userRole) || userDepartment === 'both';

    return (
        <Link href={memberPortalHome ? '/learn' : marketHref(market, '/')} className={className} aria-label={memberPortalHome ? 'Member portal home' : `${market === 'local' ? 'LMIT' : 'GMIT'} Portfolio home`}>
            {children}
        </Link>
    )
}

export default HomeLink
