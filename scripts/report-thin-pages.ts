/**
 * Thin-content report for the static question pages. It counts the words a visitor reads on each page
 * (answer, common mistakes and interview tip; code blocks are counted separately, not as words) and
 * writes a CSV sorted by word count, smallest first. Pages under the threshold are flagged for a
 * human to expand. Nothing here writes or generates content.
 *
 * Run: npx tsx scripts/report-thin-pages.ts [outFile=reports/thin-pages.csv] [threshold=250]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { ALL_QUESTIONS } from "../src/lib/questions";
import { CANONICAL_TWIN, plainText, questionPath } from "../src/lib/question-pages";

const out = process.argv[2] ?? "reports/thin-pages.csv";
const threshold = Number(process.argv[3] ?? 250);

const words = (md = "") => plainText(md).split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;
const csv = (v: string | number) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));

// pages that canonicalise to a twin are not indexed on their own, so they are left out
const rows = ALL_QUESTIONS.filter((q) => !CANONICAL_TWIN[q.id])
  .map((q) => {
    const answer = words(q.answer);
    const extras = words(q.mistakes) + words(q.tip);
    const codeInAnswer = (q.answer.match(/```[\s\S]*?```/g) ?? []).join("\n");
    const codeLines = [q.code ?? "", codeInAnswer].join("\n").split("\n").filter((l) => l.trim()).length;
    const path = questionPath(q);
    return {
      slug: path.split("/").pop()!,
      topic: q.topic,
      id: q.id,
      words: answer + extras,
      answer,
      extras,
      codeLines,
      thin: answer + extras < threshold,
      url: path,
    };
  })
  .sort((a, b) => a.words - b.words || a.topic.localeCompare(b.topic) || a.slug.localeCompare(b.slug));

const header = ["slug", "topic", "id", "visible_words", "answer_words", "mistakes_tip_words", "code_lines", `under_${threshold}`, "path"];
const body = rows.map((r) => [r.slug, r.topic, r.id, r.words, r.answer, r.extras, r.codeLines, r.thin ? "yes" : "", r.url].map(csv).join(","));
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, [header.join(","), ...body].join("\n") + "\n");

const thin = rows.filter((r) => r.thin);
const median = rows[Math.floor(rows.length / 2)]?.words ?? 0;
console.log(`${rows.length} indexable question pages, median ${median} visible words -> ${out}`);
console.log(`${thin.length} under ${threshold} words:`);
const byTopic = new Map<string, number>();
for (const r of thin) byTopic.set(r.topic, (byTopic.get(r.topic) ?? 0) + 1);
for (const [t, n] of [...byTopic].sort((a, b) => b[1] - a[1])) console.log(`  ${t.padEnd(12)} ${n}`);
for (const r of thin.slice(0, 15)) console.log(`  ${String(r.words).padStart(4)}  ${r.url}`);
if (thin.length > 15) console.log(`  ... and ${thin.length - 15} more in the CSV`);
