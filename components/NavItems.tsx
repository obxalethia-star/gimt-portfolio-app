'use client'

import {NAV_ITEMS} from "@/lib/constants";
import Link from "next/link";
import {usePathname} from "next/navigation";
import SearchCommand from "@/components/SearchCommand";
import {NavLinkContent} from "@/components/RollText";
import {cn} from "@/lib/utils";
import {isAlumniRole, marketFromPathname, marketHref} from "@/lib/markets";

type NavItemsProps = {
    initialStocks: StockWithWatchlistStatus[];
    initialLocalStocks: StockWithWatchlistStatus[];
    // Administrators also get a link to their console
    showAdmin?: boolean;
    userRole?: string | null;
    className?: string;
};

const NavItems = ({ initialStocks, initialLocalStocks, showAdmin = false, userRole, className }: NavItemsProps) => {
    const pathname = usePathname()
    // Links stay inside the Local Markets (LMIT) section while you're in it
    const market = marketFromPathname(pathname)
    const hrefFor = (path: string) => path.startsWith('/learn') ? path : marketHref(market, path)
    const navItems = isAlumniRole(userRole) ? NAV_ITEMS.filter(({ href }) => href === '/learn') : NAV_ITEMS;

    const isActive = (path: string) => {
        const href = hrefFor(path);
        if (path === '/') return pathname === href;
        if (path === '/learn') return pathname === '/learn' || pathname.startsWith('/learn/');

        return pathname.startsWith(href);
    }

    return (
        <ul className={cn("nav-list", className)}>
            {navItems.map(({ href, label }) => {
                if(href === '/search') return (
                    <li key="search-trigger">
                        <SearchCommand
                            key={market}
                            renderAs="text"
                            label={<NavLinkContent label={label} />}
                            ariaLabel={label}
                            className="nav-link"
                            market={market}
                            initialStocks={market === 'local' ? initialLocalStocks : initialStocks}
                        />
                    </li>
                )

                return <li key={href}>
                    <Link
                        href={hrefFor(href)}
                        className="nav-link"
                        aria-label={label}
                        data-active={isActive(href)}
                        aria-current={isActive(href) ? 'page' : undefined}
                    >
                        <NavLinkContent label={label} />
                    </Link>
                </li>
            })}
            {showAdmin && (
                <li>
                    <Link
                        href="/admin"
                        className="nav-link"
                        aria-label="Admin"
                        data-active={pathname.startsWith('/admin')}
                        aria-current={pathname.startsWith('/admin') ? 'page' : undefined}
                    >
                        <NavLinkContent label="Admin" />
                    </Link>
                </li>
            )}
        </ul>
    )
}
export default NavItems
