/**
 * Content audit for every question page (merged ones included, marked inSitemap=no). One row per
 * question with its size, code, extras and dates, plus a priority:
 *   high: a "Start here" pick (featured), or a title that matches a line in data/priority-queries.txt
 *   low:  everything else
 * Sorted by priority, then word count ascending, so the thinnest important pages come first.
 * Reads content only; changes nothing.
 *
 * Run: npx tsx scripts/content-audit.ts [outFile=reports/content-audit.csv]
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { EVERY_QUESTION } from "../src/lib/questions";
import { CANONICAL_TWIN, plainText, questionDates } from "../src/lib/question-pages";
import { slugOf } from "../src/lib/question-urls";

const out = process.argv[2] ?? "reports/content-audit.csv";
const QUERIES_FILE = "data/priority-queries.txt";

/** One search query per line; blank lines and lines starting with # are ignored. */
const queries = existsSync(QUERIES_FILE)
  ? readFileSync(QUERIES_FILE, "utf8")
      .split("\n")
      .map((l) => l.trim().toLowerCase())
      .filter((l) => l && !l.startsWith("#"))
  : [];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
/** A query matches a title when every word of the query appears in it. */
const matchQuery = (title: string) => {
  const t = ` ${norm(title)} `;
  return queries.find((q) => norm(q).split(" ").every((w) => t.includes(` ${w} `)));
};

const words = (md = "") => plainText(md).split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;
const listItems = (md = "") => md.split("\n").filter((l) => /^\s*(?:[-*+]|\d+\.)\s+/.test(l)).length;
const csv = (v: string | number) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));

const rows = EVERY_QUESTION.map((q) => {
  const { published, modified } = questionDates(q);
  const fenced = (q.answer.match(/```[\s\S]*?```/g) ?? []).join("\n");
  const codeLines = [q.code ?? "", fenced].join("\n").split("\n").filter((l) => l.trim()).length;
  const matched = matchQuery(q.question);
  return {
    slug: slugOf(q),
    topic: q.topic,
    wordCount: words(q.answer) + words(q.mistakes) + words(q.tip),
    hasCodeExample: q.code?.trim() || fenced ? "yes" : "no",
    codeLines,
    numberOfMistakes: listItems(q.mistakes),
    numberOfFollowUps: q.followUps?.length ?? 0,
    publishedAt: published ?? "",
    updatedAt: modified ?? "",
    inSitemap: CANONICAL_TWIN[q.id] || q.redirectTo ? "no" : "yes",
    priority: q.featured || matched ? "high" : "low",
    reason: [q.featured ? "featured" : "", matched ? `query: ${matched}` : ""].filter(Boolean).join("; "),
    id: q.id,
    title: q.question,
  };
}).sort((a, b) => (a.priority === b.priority ? a.wordCount - b.wordCount : a.priority === "high" ? -1 : 1));

const cols = Object.keys(rows[0]) as (keyof (typeof rows)[number])[];
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, [cols.join(","), ...rows.map((r) => cols.map((c) => csv(r[c])).join(","))].join("\n") + "\n");

const high = rows.filter((r) => r.priority === "high");
console.log(`${rows.length} question pages -> ${out}`);
console.log(`${high.length} high priority (${high.filter((r) => r.reason.includes("featured")).length} featured, ${high.filter((r) => r.reason.includes("query")).length} matching ${queries.length} queries in ${QUERIES_FILE}${existsSync(QUERIES_FILE) ? "" : " (file not found)"})`);
console.log(`${rows.filter((r) => r.inSitemap === "yes").length} in the sitemap, ${rows.filter((r) => r.hasCodeExample === "no").length} without a code example, ${rows.filter((r) => r.numberOfMistakes === 0).length} without common mistakes`);
