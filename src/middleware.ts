import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const COOKIE = "ssr_admin";

/** Edge guard for admin UI + admin APIs. Every admin API ALSO re-checks on the server (requireAdmin). */
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/admin/login") {
    const u = req.nextUrl.clone();
    u.pathname = "/login";
    u.search = "?next=/admin";
    return NextResponse.redirect(u);
  }

  const token = req.cookies.get(COOKIE)?.value;
  let ok = false;
  if (token && process.env.JWT_SECRET) {
    try {
      const { payload } = await jwtVerify(token, new TextEncoder().encode(process.env.JWT_SECRET));
      ok = payload.typ === "admin";
    } catch {}
  }
  if (ok) return NextResponse.next();
  if (pathname.startsWith("/api/")) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.searchParams.set("next", pathname);
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };
// /admin/login is kept only as a redirect to the single website login (/login).
