import { NextRequest, NextResponse } from "next/server";
import { COOKIE_NAME, verifySessionToken } from "@/lib/sessionEdge";

/**
 * Route protection.
 *
 * Every page under `(dashboard)` is client-rendered and used to be reachable
 * without a session — the installed PWA in particular opened straight onto an
 * empty dashboard. The middleware now gates those URLs before anything renders,
 * and sends signed-in users away from the login/register screens.
 */

/** URL prefixes rendered by the `(dashboard)` route group. */
const PROTECTED_PREFIXES = [
  "/dashboard",
  "/tasks",
  "/habits",
  "/journal",
  "/mood",
  "/challenges",
  "/achievements",
  "/analytics",
  "/calendar",
  "/settings",
  "/profile",
];

/** Screens that make no sense once you are signed in. */
const GUEST_ONLY_PAGES = ["/login", "/register"];

function matchesPrefix(pathname: string, prefixes: string[]) {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function clearSessionCookie(response: NextResponse) {
  response.cookies.set({
    name: COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
}

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const token = req.cookies.get(COOKIE_NAME)?.value;
  const session = await verifySessionToken(token, process.env.JWT_SECRET);

  if (matchesPrefix(pathname, PROTECTED_PREFIXES) && !session) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    // Send the visitor back where they were headed once they sign in.
    if (pathname !== "/dashboard") {
      url.searchParams.set("next", `${pathname}${search}`);
    }
    const response = NextResponse.redirect(url);
    // Drop a stale/forged cookie so it is not retried on every request.
    if (token) clearSessionCookie(response);
    return response;
  }

  if (matchesPrefix(pathname, GUEST_ONLY_PAGES) && session) {
    const requested = req.nextUrl.searchParams.get("next");
    const safeNext =
      requested && requested.startsWith("/") && !requested.startsWith("//")
        ? requested
        : "/dashboard";
    const url = req.nextUrl.clone();
    url.pathname = safeNext.split("?")[0];
    url.search = safeNext.includes("?") ? safeNext.slice(safeNext.indexOf("?")) : "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Everything except API routes, Next internals and static assets.
     * Keeping `/api` out means route handlers stay the single place that
     * decides whether a request is authorised.
     */
    "/((?!api|_next/static|_next/image|favicon.ico|icon.svg|manifest.webmanifest|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|css|js|map|txt|xml|woff|woff2)$).*)",
  ],
};
