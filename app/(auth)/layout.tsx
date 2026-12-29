import Link from "next/link";
import Image from "next/image";
import {getAuth} from "@/lib/better-auth/auth";
import {headers} from "next/headers";
import {redirect} from "next/navigation";
import {homeHref} from "@/lib/markets";
import {getSessionCookie} from "better-auth/cookies";

const Layout = async ({ children }: { children : React.ReactNode }) => {
    // Read the request first: it marks the page as per-request, so builds never touch the database
    const requestHeaders = await headers()
    const hasSessionCookie = getSessionCookie(requestHeaders)
    const session = hasSessionCookie
        ? await (async () => {
            let timeout: ReturnType<typeof setTimeout> | undefined;
            const timeoutFallback = new Promise<null>((resolve) => {
                timeout = setTimeout(() => resolve(null), 2500);
            });
            const sessionLookup = (async () => {
                try {
                    return await (await getAuth()).api.getSession({ headers: requestHeaders })
                } catch (error) {
                    // Keep the sign-in form available if Atlas is unreachable; authentication still requires the database.
                    console.error('Auth layout session lookup failed:', error instanceof Error ? error.message : error)
                    return null
                }
            })();
            try {
                return await Promise.race([sessionLookup, timeoutFallback]);
            } finally {
                if (timeout) clearTimeout(timeout);
            }
        })()
        : null;

    if(session?.user) redirect(homeHref(session.user as { department?: string; teamRole?: string }))

    return (
        <main className="auth-layout">
            <section className="auth-left-section scrollbar-hide-default">
                <Link href="/" className="auth-logo">
                    <Image src="/assets/icons/logo.svg" alt="GMIT | UJ Invest logo" width={201} height={31} className='h-8 w-auto' />
                </Link>

                <div className="pb-6 lg:pb-8 flex-1">{children}</div>
            </section>

            <section className="auth-right-section">
                <div className="z-10 relative lg:mt-4 lg:mb-16">
                    <blockquote className="auth-blockquote">
                        This is the bridge between theory and finding the truth behind the passion lying dormant in you, waiting to ignite the beginning of a bright career - so let the fire burn in you, and blaze your trail.
                    </blockquote>
                    <div className="flex items-center justify-between">
                        <div>
                            <cite className="auth-testimonial-author">— Kamogelo O.</cite>
                            <p className="max-md:text-xs text-gray-500">Global Markets Executive Portfolio Manager</p>
                        </div>
                        <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <Image src="/assets/icons/star.svg" alt="Star" key={star} width={20} height={20} className="w-5 h-5" />
                            ))}
                        </div>
                    </div>
                </div>

                <div className="flex-1 relative">
                    <Image src="/assets/images/dashboard.png" alt="Dashboard Preview" width={1440} height={1150} className="auth-dashboard-preview absolute top-0" />
                </div>
            </section>
        </main>
    )
}
export default Layout
