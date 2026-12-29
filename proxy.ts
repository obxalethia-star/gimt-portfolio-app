import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

const PUBLIC_SITE_PATHS = new Set([
    '/',
    '/about',
    '/team',
    '/platform',
    '/labs',
    '/hackathon',
    '/partners',
    '/contact',
]);

export async function proxy(request: NextRequest) {
    // The society pages are public. Dashboard, Learn and member documents still require a session.
    if (PUBLIC_SITE_PATHS.has(request.nextUrl.pathname)) {
        return NextResponse.next();
    }

    const sessionCookie = getSessionCookie(request);

    if (!sessionCookie) {
        return NextResponse.redirect(new URL("/sign-in", request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        // data/ holds public files the sign-up form needs, like the university list
        '/((?!api|_next/static|_next/image|favicon.ico|sign-in|sign-up|assets|member-portal/|data/).*)',
    ],
};
