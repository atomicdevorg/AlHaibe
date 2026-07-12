import { NextResponse, type NextRequest } from "next/server"

const SESSION_COOKIE = "elh_session"
const GUEST_COOKIE = "elh_guest"
const GUEST_TTL_MS = 1000 * 60 * 60 * 24 * 60 // 60 days

// Edge-safe random hex (no node:crypto)
function randomHex(bytes: number): string {
  const arr = new Uint8Array(bytes)
  crypto.getRandomValues(arr)
  let out = ""
  for (const b of arr) out += b.toString(16).padStart(2, "0")
  return out
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Gate /admin: require a session cookie at the edge. The admin layout still
  // verifies the actual role server-side via requireAdmin().
  if (pathname.startsWith("/admin")) {
    const session = req.cookies.get(SESSION_COOKIE)?.value
    if (!session) {
      const url = req.nextUrl.clone()
      url.pathname = "/login"
      url.searchParams.set("next", pathname)
      return NextResponse.redirect(url)
    }
  }

  const res = NextResponse.next()

  // Provision a guest token cookie so the cart works even before the user
  // adds anything. Skip for static assets.
  if (
    !req.cookies.get(GUEST_COOKIE) &&
    !pathname.startsWith("/_next") &&
    !pathname.startsWith("/api")
  ) {
    res.cookies.set(GUEST_COOKIE, randomHex(24), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: new Date(Date.now() + GUEST_TTL_MS),
    })
  }

  return res
}

export const config = {
  matcher: [
    // Run on everything except static assets and the favicon family.
    "/((?!_next/static|_next/image|favicon.ico|icon.*|apple-icon.*|robots.txt|sitemap.xml).*)",
  ],
}
