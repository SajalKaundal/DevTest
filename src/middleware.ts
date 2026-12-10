import { NextResponse, type NextRequest } from "next/server";

/**
 * 410 Gone for URLs Google found that were never real pages here. They come from code examples inside
 * answers (relative imports and fetch paths) that crawlers read as links. A 410 tells Google they are
 * gone for good, so they drop out of Search Console sooner than with a 404.
 *
 * Explicit list only: the matcher below runs this middleware for these paths and nothing else.
 */
const GONE = new Set([
  "/login",
  "/app",
  "/api/invoices",
  "/interview-questions/react/reports-chart",
  "/interview-questions/react/products-page",
  "/interview-questions/nextjs/leaflet-map",
  "/fonts/:file", // a literal route pattern from a next.config headers() example
]);

export function middleware(request: NextRequest) {
  let path = request.nextUrl.pathname;
  try {
    path = decodeURIComponent(path); // "/fonts/%3Afile" and "/fonts/:file" are the same URL
  } catch {
    // malformed escape: compare the raw path
  }
  if (!GONE.has(path)) return NextResponse.next();
  return new NextResponse("410 Gone: this page does not exist on DevQnA.\n", {
    status: 410,
    headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" },
  });
}

export const config = {
  // "/fonts/:path*" covers the literal "/fonts/:file"; anything else under /fonts passes straight through
  matcher: [
    "/login",
    "/app",
    "/api/invoices",
    "/interview-questions/react/reports-chart",
    "/interview-questions/react/products-page",
    "/interview-questions/nextjs/leaflet-map",
    "/fonts/:path*",
  ],
};
