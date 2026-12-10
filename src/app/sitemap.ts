import { execFileSync } from "node:child_process";
import type { MetadataRoute } from "next";
import { abs } from "@/lib/site";
import { docData } from "@/app/docData";
import { ALL_QUESTIONS } from "@/lib/questions";
import { BASE, CANONICAL_TWIN, TOPIC_IDS, lastModifiedOf, questionPath, questionsIn, questionsInPage, topicPageCount, topicPagePath } from "@/lib/question-pages";
import type { Question } from "@/lib/questions";
import { isRedirectedPath } from "@/lib/redirects";
import { AUTHORS, authorPath } from "@/data/authors";

/**
 * Generated once at build time.
 * - Question pages use their own content date (`updatedAt`, kept in content/answers/dates.json
 *   by `npm run answers:build`), so each URL's lastmod moves only when that answer changes.
 * - Topic hubs, the homepage and /questions-answers use the newest date of the questions they list.
 * - Other pages use the latest git commit that touched their own source files. Site-wide files
 *   (layout, header) are left out on purpose: a template tweak must not re-date every URL at once.
 *   If git history is unavailable, lastmod is omitted rather than faked with the build time.
 * Only canonical, 200-status URLs are listed: every path below is the exact canonical its page
 * declares, and anything matching a redirect rule or listed twice is dropped.
 */
export const dynamic = "force-static";

const commitCache = new Map<string, Date | undefined>();
function lastCommit(paths: string[]): Date | undefined {
  const key = paths.join("|");
  if (!commitCache.has(key)) commitCache.set(key, readLastCommit(paths)); // 700+ question pages share a few source sets
  return commitCache.get(key);
}

function readLastCommit(paths: string[]): Date | undefined {
  try {
    const iso = execFileSync("git", ["log", "-1", "--format=%cI", "--", ...paths], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    return iso ? new Date(iso) : undefined;
  } catch {
    return undefined;
  }
}

type Entry = MetadataRoute.Sitemap[number];

function page(
  path: string,
  sources: string[],
  priority: number,
  changeFrequency: Entry["changeFrequency"],
  images?: string[]
): Entry {
  const lastModified = lastCommit(sources);
  return {
    url: abs(path),
    ...(lastModified ? { lastModified } : {}),
    changeFrequency,
    priority,
    ...(images?.length ? { images } : {}),
  };
}

/**
 * Newest content date among the given questions (each question's own updated date, else its
 * published date). Questions with no date are skipped; with none at all, lastmod is omitted rather
 * than borrowed from a shared date.
 */
function newest(qs: Question[]): Date | undefined {
  const times = qs.map((q) => Date.parse(lastModifiedOf(q) ?? "")).filter((t) => !Number.isNaN(t));
  return times.length ? new Date(Math.max(...times)) : undefined;
}

function content(path: string, qs: Question[], priority: number, changeFrequency: Entry["changeFrequency"]): Entry {
  const lastModified = newest(qs);
  return { url: abs(path), ...(lastModified ? { lastModified } : {}), changeFrequency, priority };
}

/** Drop redirecting and duplicate URLs so the sitemap holds canonical 200 pages only. */
function canonicalOnly(entries: Entry[]): Entry[] {
  const seen = new Set<string>();
  return entries.filter((e) => {
    const path = new URL(e.url).pathname;
    if (isRedirectedPath(path) || seen.has(e.url)) return false;
    seen.add(e.url);
    return true;
  });
}

export default function sitemap(): MetadataRoute.Sitemap {
  return canonicalOnly([
    // listing pages: the newest date among the questions they list
    { ...content("/", ALL_QUESTIONS, 1, "weekly"), images: [abs("/opengraph-image")] },
    content("/questions-answers", ALL_QUESTIONS, 0.9, "weekly"),
    page("/coding-round", ["src/app/coding-round", "src/lib/coding-round-questions.ts", "src/lib/coding-round-content.ts"], 0.8, "monthly"),
    page("/playground", ["src/app/playground", "src/lib/playground"], 0.8, "monthly"),
    content(BASE, ALL_QUESTIONS, 0.9, "weekly"),
    ...TOPIC_IDS.flatMap((t) =>
      Array.from({ length: topicPageCount(t) }, (_, i) =>
        content(topicPagePath(t, i + 1), i === 0 ? questionsIn(t) : questionsInPage(t, i + 1), i === 0 ? 0.8 : 0.5, "weekly")
      )
    ),
    // duplicates canonicalise to their React Hooks twin, which is listed under its own date
    ...ALL_QUESTIONS.filter((q) => !CANONICAL_TWIN[q.id]).map((q) => content(questionPath(q), [q], 0.7, "monthly")),
    page("/ai-agents", ["src/app/ai-agents", "src/lib/ai-path.ts", "content/answers/ai-agents"], 0.8, "weekly"),
    page("/about", ["src/app/about", "src/data/authors.ts"], 0.5, "monthly"),
    // author pages list the questions each author wrote, so they carry the newest of those dates
    ...AUTHORS.map((a) => content(authorPath(a.slug), ALL_QUESTIONS.filter((q) => q.author === a.slug), 0.5, "monthly")),
    page("/contact", ["src/app/contact", "src/data/authors.ts"], 0.3, "yearly"),
    page("/privacy", ["src/app/privacy", "src/components/LegalPage.tsx"], 0.2, "yearly"),
    page("/terms", ["src/app/terms", "src/components/LegalPage.tsx"], 0.2, "yearly"),
    page("/docbar", ["src/app/docbar", "src/app/docData.ts"], 0.5, "monthly"),
    ...Object.keys(docData).map((topic) =>
      page(`/docbar/${encodeURIComponent(topic)}`, ["src/app/docbar", "src/app/docData.ts"], 0.4, "monthly")
    ),
  ]);
}
