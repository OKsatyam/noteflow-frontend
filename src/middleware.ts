import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

export async function middleware(req: NextRequest) {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    const { pathname } = req.nextUrl;

    if (!token && (pathname.startsWith("/dashboard") || pathname.startsWith("/onboarding"))) {
        return NextResponse.redirect(new URL("/login", req.url));
    }

    if (token && !token.isOnboarded && pathname.startsWith("/dashboard")) {
        return NextResponse.redirect(new URL("/onboarding", req.url));
    }

    if (token && token.isOnboarded && (pathname === "/login" || pathname === "/signup")) {
        return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/dashboard/:path*", "/onboarding/:path*", "/login", "/signup"],
};