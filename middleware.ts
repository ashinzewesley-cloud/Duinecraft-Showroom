import { NextResponse, type NextRequest } from "next/server";

const MUTATING = new Set(["POST", "PUT", "PATCH", "DELETE"]);

// The admin lives on its own, unlinked path. The old public paths are gone so
// nobody stumbles into the sign-in from the storefront or an old bookmark.
const RETIRED = (pathname: string) =>
  pathname === "/login" ||
  pathname === "/admin" ||
  pathname.startsWith("/admin/");

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (RETIRED(pathname)) {
    return new NextResponse("Not found", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  if (MUTATING.has(request.method)) {
    const origin = request.headers.get("origin");
    if (origin) {
      let originHost = "";
      try {
        originHost = new URL(origin).host;
      } catch {
        originHost = "";
      }
      if (originHost && originHost !== request.headers.get("host")) {
        return NextResponse.json(
          { error: "Cross-origin request blocked." },
          { status: 403 },
        );
      }
    }
  }

  const response = NextResponse.next();

  if (pathname.startsWith("/studio") || pathname.startsWith("/api")) {
    response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  return response;
}

export const config = {
  matcher: ["/studio/:path*", "/api/:path*", "/admin", "/admin/:path*", "/login"],
};
