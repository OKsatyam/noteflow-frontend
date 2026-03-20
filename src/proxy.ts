import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

export async function proxy(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const { pathname } = req.nextUrl;

  // Logged out → trying to access protected routes
  if (!token && (pathname.startsWith("/dashboard") || pathname.startsWith("/onboarding"))) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Logged in + not onboarded → trying to access dashboard
  if (token && !token.isOnboarded && pathname.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL("/onboarding", req.url));
  }

  // Logged in + onboarded → trying to access auth pages
  if (token && token.isOnboarded && (pathname === "/login" || pathname === "/signup")) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/onboarding/:path*", "/login", "/signup"],
};
