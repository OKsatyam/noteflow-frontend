import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

export async function proxy(req: NextRequest) {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    const { pathname } = req.nextUrl;

    // Logged out → redirect to login
    if (!token && (pathname.startsWith("/dashboard") || pathname.startsWith("/onboarding"))) {
        return NextResponse.redirect(new URL("/login", req.url));
    }

    // Logged in + explicitly false (not just falsy) → redirect to onboarding
    if (token && token.isOnboarded === false && pathname.startsWith("/dashboard")) {
        return NextResponse.redirect(new URL("/onboarding", req.url));
    }

    // Only redirect away from onboarding if EXPLICITLY true
    if (token && token.isOnboarded === true && pathname.startsWith("/onboarding")) {
        return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // Logged in + onboarded → redirect away from auth pages
    if (token && token.isOnboarded === true && (pathname === "/login" || pathname === "/signup")) {
        return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/dashboard/:path*", "/onboarding/:path*", "/login", "/signup"],
};