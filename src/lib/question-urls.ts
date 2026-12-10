/**
 * Question URLs, duplicate canonicals and merge redirects, computed from the question data.
 *
 * Relative imports only: next.config.ts loads this file (through src/lib/redirects.ts) to emit the
 * merge redirects, and a broken merge (missing target, chain or loop) throws there, failing the build.
 */
import { EVERY_QUESTION, type Question } from "./questions";
import { BASE, TOPIC_IDS } from "./question-routes";

function slugify(s: string) {
  const full = s
    .toLowerCase()
    .replace(/[`'"’]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (full.length <= 80) return full;
  const cut = full.slice(0, 80);
  return cut.slice(0, cut.lastIndexOf("-")) || cut; // end on a whole word
}

/*
 * Slugs are unique per topic; a repeated title gets its id appended. Built from every question, merged
 * ones included, so merging a question never shifts another question's URL.
 */
const SLUG_BY_ID = new Map<string, string>();
const BY_SLUG = new Map<string, Question>();
for (const t of TOPIC_IDS) {
  const seen = new Set<string>();
  for (const q of EVERY_QUESTION.filter((x) => x.topic === t)) {
    let slug = slugify(q.question) || q.id;
    if (seen.has(slug)) slug = `${slug}-${q.id}`;
    seen.add(slug);
    SLUG_BY_ID.set(q.id, slug);
    BY_SLUG.set(`${t}/${slug}`, q);
  }
}

export const BY_ID = new Map(EVERY_QUESTION.map((q) => [q.id, q]));
export const slugOf = (q: Question) => SLUG_BY_ID.get(q.id)!;
export const findBySlug = (topic: string, slug: string) => BY_SLUG.get(`${topic}/${slug}`);
/** A question's own URL, whatever its canonical is. */
export const ownPath = (q: Question) => `${BASE}/${q.topic}/${slugOf(q)}`;

/**
 * Near-duplicate questions: the React set repeats the dedicated React Hooks questions. Each duplicate
 * keeps its URL (old links, bookmarks and study-app progress keep working), but every link, canonical
 * tag and sitemap entry uses the stronger React Hooks page, so Google indexes one page per question.
 */
export const CANONICAL_TWIN: Record<string, string> = {
  r43: "rh1", // useState
  r45: "rh2", // useEffect
  r49: "rh3", // useContext
  r59: "rh4", // useReducer
  r53: "rh5", // useCallback
  r52: "rh6", // useMemo
  r50: "rh7", // useRef
  r61: "rh8", // useLayoutEffect
  r63: "rh9", // useImperativeHandle
  n115: "n107", // Next.js asks "How do you protect routes using middleware?" twice; the first page is canonical
};

/**
 * Problems with the merge data (REDIRECT_TO in src/data/question-flags.ts): a target that does not
 * exist, a question merged into itself, or a target that is itself merged (a chain; point the entry
 * straight at the final page instead).
 */
export function mergeProblems(): string[] {
  const problems: string[] = [];
  for (const q of EVERY_QUESTION) {
    if (!q.redirectTo) continue;
    const target = BY_ID.get(q.redirectTo);
    if (!target) problems.push(`${q.id} redirects to "${q.redirectTo}", which is not a question id`);
    else if (target.id === q.id) problems.push(`${q.id} redirects to itself`);
    else if (target.redirectTo) problems.push(`${q.id} -> ${target.id} is a chain: ${target.id} itself redirects to ${target.redirectTo}`);
  }
  return problems;
}

/** The live question a merged one ends up at, following any chain (A -> B -> C gives C). */
export function finalTarget(q: Question): Question {
  const seen = new Set<string>();
  let cur = q;
  while (cur.redirectTo) {
    if (seen.has(cur.id)) throw new Error(`redirectTo loop through ${[...seen].join(" -> ")}`);
    seen.add(cur.id);
    const next = BY_ID.get(cur.redirectTo);
    if (!next) throw new Error(`${cur.id} redirects to unknown question "${cur.redirectTo}"`);
    cur = next;
  }
  return cur;
}

/** The canonical URL for a question: merged ones resolve to their final target, duplicates to their twin. */
export function canonicalPath(q: Question): string {
  const live = finalTarget(q);
  const twin = CANONICAL_TWIN[live.id] && BY_ID.get(CANONICAL_TWIN[live.id]);
  return ownPath(twin && !twin.redirectTo ? twin : live);
}

/** One permanent (308) redirect per merged question, straight to its final page. Throws on bad data. */
export function mergeRedirects(): { source: string; destination: string; permanent: true }[] {
  const problems = mergeProblems();
  if (problems.length) {
    throw new Error(`Invalid redirectTo in src/data/question-flags.ts:\n  ${problems.join("\n  ")}`);
  }
  return EVERY_QUESTION.filter((q) => q.redirectTo).map((q) => ({
    source: ownPath(q),
    destination: canonicalPath(q),
    permanent: true as const,
  }));
}
