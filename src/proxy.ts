import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

export async function proxy(req: NextRequest) {
    const token = await getToken({
        req,
        secret: process.env.NEXTAUTH_SECRET,
        cookieName: "next-auth.session-token",
        secureCookie: true, // production uses secure cookies
    });
    const { pathname } = req.nextUrl;

    console.log("=== PROXY CALLED ===");
    console.log("Pathname:", pathname);
    console.log("Token exists:", !!token);
    console.log("Token isOnboarded:", token?.isOnboarded);
    console.log("typeof isOnboarded:", typeof token?.isOnboarded);
    console.log("Full token:", JSON.stringify(token));

    // Logged out → redirect to login
    if (!token && (pathname.startsWith("/dashboard") || pathname.startsWith("/onboarding"))) {
        console.log("→ Redirecting to /login (no token)");
        return NextResponse.redirect(new URL("/login", req.url));
    }

    // Logged in + explicitly false (not just falsy) → redirect to onboarding
    if (token && token.isOnboarded === false && pathname.startsWith("/dashboard")) {
        console.log("→ Redirecting to /onboarding (isOnboarded is false)");
        return NextResponse.redirect(new URL("/onboarding", req.url));
    }

    // Only redirect away from onboarding if EXPLICITLY true
    if (token && token.isOnboarded === true && pathname.startsWith("/onboarding")) {
        console.log("→ Redirecting to /dashboard (already onboarded)");
        return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // Logged in + onboarded → redirect away from auth pages
    if (token && token.isOnboarded === true && (pathname === "/login" || pathname === "/signup")) {
        console.log("→ Redirecting to /dashboard (already logged in)");
        return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    console.log("→ Allowing request through");
    return NextResponse.next();
}

export const config = {
    matcher: ["/dashboard/:path*", "/onboarding/:path*", "/login", "/signup"],
};