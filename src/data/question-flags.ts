/**
 * Editorial flags for questions, keyed by question id (n1, r12, j43...). Kept apart from the answer
 * content so they can change without touching any answer or its last-updated date.
 *
 * This file must not use "@/..." imports: next.config.ts loads it (through src/lib/redirects.ts)
 * to build the merge redirects.
 */

/**
 * "Start here" picks shown first on each topic hub, in this order (5-10 per topic).
 * DRAFT: seeded with each topic's core concepts. Review and replace with your own picks.
 */
export const FEATURED: Record<string, string[]> = {
  nextjs: ["n1", "n3", "n5", "n62", "n61", "n59", "n139"],
  react: ["r1", "r5", "r7", "r9", "r12", "r14"],
  javascript: ["j2", "j3", "j10", "j15", "j43", "j71", "j73"],
  "html-css": ["hc5", "hc31", "hc57", "hc55", "hc76", "hc81"],
  "react-hooks": ["rh1", "rh2", "rh3", "rh5", "rh6", "rh7"],
  "ai-agents": ["ai1", "ai2", "ai11", "ai21", "ai31", "ai32"],
};

/**
 * Merged questions: id -> id of the question that replaces it. A merged question leaves the
 * sitemap, hubs, related lists and the study app, and its URL 308-redirects to the target's page.
 * The build fails if a target does not exist or is itself merged (point straight at the final page).
 * Empty until you decide on merges (see reports/duplicates.csv).
 */
export const REDIRECT_TO: Record<string, string> = {};

/**
 * Optional reviewer per question: id -> author slug from src/data/authors.ts. Shown as "Reviewed by"
 * on the question page and as `reviewedBy` in its structured data. Empty for now.
 */
export const REVIEWED_BY: Record<string, string> = {};
