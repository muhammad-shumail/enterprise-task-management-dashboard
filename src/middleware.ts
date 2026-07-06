import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, DEMO_CREDENTIALS } from "@/lib/constants";

const PROTECTED_PATHS = ["/dashboard", "/tasks"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // AuthContext only ever sets this cookie's value to the demo user's email, so
  // anything else (a stale, tampered, or garbage value) is treated as no session.
  const hasSession = request.cookies.get(AUTH_COOKIE_NAME)?.value === DEMO_CREDENTIALS.email;

  const isProtectedPath = PROTECTED_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );

  if (isProtectedPath && !hasSession) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname === "/login" && hasSession) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  const response = NextResponse.next();

  if (isProtectedPath) {
    // Without this, the browser's bfcache can restore a fully-rendered,
    // already-authenticated page on back/forward navigation — a real
    // navigation that never reaches this middleware, so logging out
    // wouldn't be enough to keep the back button from showing it.
    response.headers.set("Cache-Control", "no-store");
  }

  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/tasks/:path*", "/login"],
};
