import { mergeRedirects } from "./question-urls"; // relative: this file is loaded by next.config.ts

export type StaticRedirect = {
  source: string;
  destination: string;
  permanent: true;
};

/**
 * Permanent redirects shared between next.config.ts and the sitemap canonical/status filter: the fixed
 * rules below plus one 308 per merged question (redirectTo), generated from the question data.
 */
const FIXED_REDIRECTS: StaticRedirect[] = [
  { source: "/dashboard", destination: "/questions-answers", permanent: true },
  { source: "/dashboard/:path*", destination: "/questions-answers/:path*", permanent: true },
  // Historical 404 discovered from a code example's relative import in a React answer.
  // (/interview-questions/react/products-page had no related page: src/middleware.ts returns 410.)
  {
    source: "/interview-questions/react/revenue-chart",
    destination: "/interview-questions/react/mini-dashboard-app",
    permanent: true,
  },
  // Page 1 of any paginated topic hub lives at the topic root
  {
    source: "/interview-questions/:topic/page/1",
    destination: "/interview-questions/:topic",
    permanent: true,
  },
];

export const STATIC_REDIRECTS: StaticRedirect[] = [...FIXED_REDIRECTS, ...mergeRedirects()];

/**
 * Checks whether a relative path (e.g. "/dashboard" or "/interview-questions/react/page/1")
 * matches any configured redirect rule so the sitemap never emits redirecting URLs.
 */
export function isRedirectedPath(path: string): boolean {
  const clean = path.split("?")[0].split("#")[0];
  return STATIC_REDIRECTS.some((r) => {
    if (!r.source.includes(":")) return clean === r.source;
    const regexStr =
      "^" +
      r.source
        .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
        .replace(/:[^/]+\*/g, ".*")
        .replace(/:[^/]+/g, "[^/]+") +
      "$";
    return new RegExp(regexStr).test(clean);
  });
}
