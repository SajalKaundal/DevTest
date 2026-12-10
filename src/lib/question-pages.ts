import { ALL_QUESTIONS, type Difficulty, type Question, type Topic } from "@/lib/questions";
import { BASE, TOPIC_IDS, TOPIC_INFO, topicPath } from "@/lib/question-routes";
import CONTENT_DATES from "../../content/answers/dates.json";

// light route helpers live in question-routes.ts so client components can use them without the question bank
export { BASE, TOPIC_INFO, TOPIC_IDS, isTopic, topicPath, topicPagePath } from "@/lib/question-routes";

/**
 * Static, crawlable pages for every interview question:
 *   /interview-questions                  all topics
 *   /interview-questions/<topic>          every question in a topic
 *   /interview-questions/<topic>/<slug>   one question with its full answer
 * The interactive study app at /questions-answers stays the place to practice.
 */

export const DIFFICULTIES: Difficulty[] = ["Easy", "Medium", "Hard"];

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

/* slugs are unique per topic; a repeated title gets its id appended */
const SLUG_BY_ID = new Map<string, string>();
const BY_SLUG = new Map<string, Question>();
for (const t of TOPIC_IDS) {
  const seen = new Set<string>();
  for (const q of ALL_QUESTIONS.filter((x) => x.topic === t)) {
    let slug = slugify(q.question) || q.id;
    if (seen.has(slug)) slug = `${slug}-${q.id}`;
    seen.add(slug);
    SLUG_BY_ID.set(q.id, slug);
    BY_SLUG.set(`${t}/${slug}`, q);
  }
}

export const TOPIC_PAGE_SIZE = 40;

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

const ownPath = (q: Question) => `${BASE}/${q.topic}/${SLUG_BY_ID.get(q.id)}`;
/** The canonical URL for a question: its own page, or its twin's page when it is a known duplicate. */
export const questionPath = (q: Question): string => {
  const twin = CANONICAL_TWIN[q.id] && ALL_QUESTIONS.find((x) => x.id === CANONICAL_TWIN[q.id]);
  return twin ? ownPath(twin) : ownPath(q);
};
export const studyAppPath = (q: Question) => `/questions-answers?topic=${q.topic}&q=${q.id}`;

export const questionsIn = (t: Topic) => ALL_QUESTIONS.filter((q) => q.topic === t);
export const topicPageCount = (t: Topic) => Math.max(1, Math.ceil(questionsIn(t).length / TOPIC_PAGE_SIZE));
export const questionsInPage = (t: Topic, page: number) => {
  const all = questionsIn(t);
  const start = (page - 1) * TOPIC_PAGE_SIZE;
  return all.slice(start, start + TOPIC_PAGE_SIZE);
};
export const allTopicPageParams = () =>
  TOPIC_IDS.flatMap((topic) => {
    const count = topicPageCount(topic);
    return Array.from({ length: Math.max(0, count - 1) }, (_, idx) => ({ topic, page: String(idx + 2) }));
  });
const BY_ID = new Map(ALL_QUESTIONS.map((q) => [q.id, q]));
export const questionById = (id: string) => BY_ID.get(id);
/** Follow-up questions, one per canonical URL, never linking back to the page itself. */
export const followUpsOf = (q: Question) => {
  const seen = new Set([questionPath(q)]);
  return (q.followUps ?? [])
    .map(questionById)
    .filter((x): x is Question => !!x && !seen.has(questionPath(x)) && !!seen.add(questionPath(x)));
};
export const findQuestion = (t: string, slug: string) => BY_SLUG.get(`${t}/${slug}`);
export const allQuestionParams = () =>
  ALL_QUESTIONS.map((q) => ({ topic: q.topic, slug: SLUG_BY_ID.get(q.id)! }));

/** Markdown answer -> plain text, for meta descriptions and llms.txt summaries. */
export function plainText(md: string) {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*\d+\.\s+/gm, "")
    .replace(/^\s*>\s?/gm, "") // blockquote markers only, so "=>" and "a > b" survive
    .replace(/(^|[^\w])_{1,2}([^_\s][^_]*?)_{1,2}(?![\w])/g, "$1$2") // _emphasis_, not NEXT_PUBLIC_ or __dirname
    .replace(/[*|]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Meta description for a question page: prefers the per-question written 140-155 char
 * summary (`q.meta`), falling back to whole sentences. When the sentences that fit are too short
 * to describe the page (a one-word "Yes." opener), the opening text is cut at a word boundary instead.
 */
export function summary(q: Question, max = 155) {
  if (q.meta) return q.meta;
  const text = plainText(q.answer);
  if (text.length <= max) return text;
  // a sentence ends at . ! or ? followed by a space or the end, so "Object.freeze" and "Next.js" stay whole
  const sentences = text.match(/[\s\S]+?[.!?](?=\s|$)/g) ?? [text];
  let out = "";
  for (const s of sentences) {
    const candidate = out ? `${out} ${s.trim()}` : s.trim();
    if (candidate.length > max) break;
    out = candidate;
  }
  if (out.length >= 90) return out;
  const cut = text.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.\-–(]+$/, "") + "…";
}

/** Complete-sentence 140-155 char meta description for topic and paginated topic hub pages. */
export function topicSummary(t: Topic, page = 1): string {
  const { label } = TOPIC_INFO[t];
  const qs = questionsIn(t);
  const totalPages = topicPageCount(t);
  if (page <= 1) {
    const candidate = `Browse ${qs.length} ${label} interview questions with detailed answers, common mistakes, and practical code examples for frontend interviews.`;
    if (candidate.length <= 155) return candidate;
    return `${qs.length} ${label} interview questions with detailed answers, common mistakes, and code examples for frontend interview prep.`;
  }
  const start = (page - 1) * TOPIC_PAGE_SIZE + 1;
  const end = Math.min(qs.length, page * TOPIC_PAGE_SIZE);
  const candidate = `Page ${page} of ${totalPages}: ${label} interview questions ${start} to ${end} with detailed explanations, common mistakes, and code examples.`;
  if (candidate.length <= 155) return candidate;
  return `Page ${page} of ${totalPages}: ${label} interview questions ${start}–${end} with explanations, mistakes to avoid, and code examples.`;
}

/**
 * Related questions in the same topic. Questions carry no tags, so the strongest signal is the same
 * difficulty: nearest same-difficulty questions in list order first (the list is grouped by
 * sub-topic), then the nearest of any difficulty, then a deterministic spread across the topic.
 */
export function relatedQuestions(q: Question, count = 8) {
  const list = questionsIn(q.topic);
  const i = list.findIndex((x) => x.id === q.id);
  const picks: Question[] = [];
  const add = (x?: Question) => x && x.id !== q.id && !picks.includes(x) && picks.push(x);
  const byDistance = list
    .map((x, j) => ({ x, d: Math.abs(j - i) }))
    .filter(({ x }) => x.id !== q.id)
    .sort((a, b) => a.d - b.d);
  for (const { x } of byDistance) {
    if (picks.length >= Math.ceil(count / 2)) break;
    if (x.difficulty === q.difficulty) add(x);
  }
  add(list[i + 1]);
  add(list[i - 1]);
  for (let k = 1; picks.length < count && k < list.length; k++) add(list[(i + k * 37) % list.length]);
  return picks.slice(0, count);
}

export const prevNext = (q: Question) => {
  const list = questionsIn(q.topic);
  const i = list.findIndex((x) => x.id === q.id);
  return { prev: list[i - 1], next: list[i + 1] };
};

/** Same language pick as the study app, so code blocks highlight the same way. */
export function codeLang(q: Question): "js" | "ts" | "html" | "css" {
  const t = (q.code ?? "").trimStart();
  if (t.startsWith("<")) return "html";
  if (q.topic === "html-css" && !/\b(const|let|function|=>)\b/.test(q.code ?? "")) return "css";
  if (q.topic === "javascript") return "js";
  return "ts";
}

const DATES = CONTENT_DATES as Record<string, { date: string; published?: string }>;

/**
 * Content dates for a question page. `modified` is the page's last-modified date (see lastModifiedOf),
 * so the visible date, JSON-LD dateModified and sitemap lastmod stay identical. `published` is the commit that
 * first added the answer (content/answers/dates.json), never later than `modified`.
 */
export function questionDates(q: Question): { published?: string; modified?: string } {
  let published = DATES[`${q.topic}/${q.id}`]?.published;
  if (published && q.updatedAt && published > q.updatedAt.slice(0, 10)) published = q.updatedAt;
  // no updated date: the published date is the last known change; neither: no date at all
  const modified = q.updatedAt ?? published;
  return { published: published ?? modified, modified };
}

/**
 * The single last-modified value for a question page: sitemap lastmod, the visible "Last updated"
 * and JSON-LD dateModified all read this. Undefined when the question has no date of its own.
 */
export const lastModifiedOf = (q: Question): string | undefined => questionDates(q).modified;

/** "3 December 2026" for an ISO date, formatted in UTC so build machines agree. */
export const formatDate = (iso: string) =>
  new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
