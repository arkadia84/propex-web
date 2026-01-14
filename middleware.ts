import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  // Get country from headers
  // Vercel provides x-vercel-ip-country header
  // Cloudflare provides cf-ipcountry header
  // Other platforms may use different headers
  const country =
    request.headers.get("x-vercel-ip-country") ||
    request.headers.get("cf-ipcountry") ||
    request.headers.get("x-country-code") ||
    null;

  // Check if user is from Thailand
  if (country === "TH" || country === "THA") {
    // Allow access to the no-access page itself to prevent redirect loops
    if (request.nextUrl.pathname === "/no-access") {
      return NextResponse.next();
    }

    // Redirect to no-access page
    return NextResponse.redirect(new URL("/no-access", request.url));
  }

  return NextResponse.next();
}

// Configure which routes the middleware should run on
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, etc.)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)).*)",
  ],
};

