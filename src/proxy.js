import { NextResponse } from "next/server";
import { AUTH_COOKIE } from "@/lib/authCookie";

// Runs on our server before each page. This is only the first gate: it sees
// that a cookie exists, not that its token is real. The backend decides that.
export function proxy(request) {
  const hasCookie = Boolean(request.cookies.get(AUTH_COOKIE)?.value);
  const onLogin = request.nextUrl.pathname === "/login";

  if (!hasCookie && !onLogin) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Only GET, which opens a page. Signing in is a POST and must go through.
  if (hasCookie && onLogin && request.method === "GET") {
    return NextResponse.redirect(new URL("/", request.url));
  }
}

// Everything is protected except Next.js's own files, the tab icon and the logo.
// Next.js reads this while building, so it has to be plain text, not a variable.
export const config = {
  matcher: ["/((?!_next/|favicon\\.ico$|blink-logo\\.png$).*)"],
};
