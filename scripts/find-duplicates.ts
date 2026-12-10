/**
 * Near-duplicate report. Compares every pair of live questions and flags:
 *   - similar titles: Jaccard similarity of normalized title word sets >= 0.6
 *   - similar answers: TF-IDF cosine similarity of the answer prose >= 0.75 (code blocks ignored)
 *   - the same concept in two topics (e.g. useEffect cleanup in React and in React Hooks), with looser
 *     thresholds (title >= 0.5 or answer >= 0.6) because those pages compete with each other directly
 * Writes reports/duplicates.csv, strongest pairs first. Nothing is merged: to merge, add the pair to
 * REDIRECT_TO in src/data/question-flags.ts.
 *
 * Run: npx tsx scripts/find-duplicates.ts [outFile=reports/duplicates.csv]
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { ALL_QUESTIONS, type Question } from "../src/lib/questions";
import { CANONICAL_TWIN, plainText, questionDates } from "../src/lib/question-pages";
import { slugOf } from "../src/lib/question-urls";

const out = process.argv[2] ?? "reports/duplicates.csv";
const TITLE_MIN = 0.6;
const CONTENT_MIN = 0.75;
const CROSS_TITLE_MIN = 0.5;
const CROSS_CONTENT_MIN = 0.6;

// pure function words only: "why", "when", "use", "inside", "vs" change what a question asks, so they stay
const STOP = new Set("a an the is are was were do does did you your we of to for and or it its this that be by as at what whats how".split(" "));
const titleWords = (s: string) =>
  new Set(
    s
      .toLowerCase()
      .replace(/[`'"’()?:.,!<>]/g, " ")
      .split(/[^a-z0-9#+-]+/)
      .map((w) => w.replace(/^-+|-+$/g, ""))
      .filter((w) => w && !STOP.has(w))
  );
const jaccard = (a: Set<string>, b: Set<string>) => {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const w of a) if (b.has(w)) inter++;
  return inter / (a.size + b.size - inter);
};

const tokens = (s: string) => plainText(s).toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !STOP.has(w));
const words = (s = "") => plainText(s).split(/\s+/).filter(Boolean).length;

const qs: Question[] = ALL_QUESTIONS;
const docs = qs.map((q) => tokens(q.answer));
const df = new Map<string, number>();
for (const d of docs) for (const w of new Set(d)) df.set(w, (df.get(w) ?? 0) + 1);
const N = docs.length;
const vectors = docs.map((d) => {
  const tf = new Map<string, number>();
  for (const w of d) tf.set(w, (tf.get(w) ?? 0) + 1);
  const v = new Map<string, number>();
  let norm = 0;
  for (const [w, c] of tf) {
    const x = (1 + Math.log(c)) * Math.log(N / (df.get(w) ?? 1));
    v.set(w, x);
    norm += x * x;
  }
  norm = Math.sqrt(norm) || 1;
  for (const [w, x] of v) v.set(w, x / norm);
  return v;
});
const cosine = (a: Map<string, number>, b: Map<string, number>) => {
  const [small, big] = a.size < b.size ? [a, b] : [b, a];
  let s = 0;
  for (const [w, x] of small) s += x * (big.get(w) ?? 0);
  return s;
};

const titles = qs.map((q) => titleWords(q.question));
const published = qs.map((q) => questionDates(q).published ?? "");
const lengths = qs.map((q) => words(q.answer));

type Row = { a: number; b: number; titleSim: number; contentSim: number; reason: string; cross: boolean };
const rows: Row[] = [];
for (let i = 0; i < qs.length; i++) {
  for (let j = i + 1; j < qs.length; j++) {
    const titleSim = jaccard(titles[i], titles[j]);
    const contentSim = cosine(vectors[i], vectors[j]);
    const cross = qs[i].topic !== qs[j].topic;
    const reasons: string[] = [];
    if (titleSim >= TITLE_MIN) reasons.push("similar title");
    if (contentSim >= CONTENT_MIN) reasons.push("similar answer");
    if (cross && !reasons.length && (titleSim >= CROSS_TITLE_MIN || contentSim >= CROSS_CONTENT_MIN)) reasons.push("same concept across topics");
    if (reasons.length) rows.push({ a: i, b: j, titleSim, contentSim, reason: reasons.join(" + "), cross });
  }
}
rows.sort((x, y) => Math.max(y.titleSim, y.contentSim) - Math.max(x.titleSim, x.contentSim));

/**
 * Keep the page that is already canonical for a known twin; otherwise the older page (it has had longer
 * to earn links), and on a tie the longer answer.
 */
const keep = (i: number, j: number) => {
  if (CANONICAL_TWIN[qs[i].id] === qs[j].id) return j;
  if (CANONICAL_TWIN[qs[j].id] === qs[i].id) return i;
  if (published[i] && published[j] && published[i] !== published[j]) return published[i] < published[j] ? i : j;
  return lengths[i] >= lengths[j] ? i : j;
};
const handled = (i: number, j: number) => CANONICAL_TWIN[qs[i].id] === qs[j].id || CANONICAL_TWIN[qs[j].id] === qs[i].id;

const csv = (v: string | number) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
const header = ["slugA", "slugB", "topicA", "topicB", "titleSim", "contentSim", "suggestedKeep", "reason", "crossTopic", "alreadyCanonicalised", "idA", "idB", "titleA", "titleB"];
const lines = rows.map((r) => {
  const A = qs[r.a];
  const B = qs[r.b];
  return [
    slugOf(A), slugOf(B), A.topic, B.topic, r.titleSim.toFixed(2), r.contentSim.toFixed(2), slugOf(qs[keep(r.a, r.b)]),
    r.reason, r.cross ? "yes" : "", handled(r.a, r.b) ? "yes" : "", A.id, B.id, A.question, B.question,
  ].map(csv).join(",");
});
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, [header.join(","), ...lines].join("\n") + "\n");

const count = (f: (r: Row) => boolean) => rows.filter(f).length;
const top = rows.reduce((m, r) => Math.max(m, r.contentSim), 0);
console.log(`${qs.length} live questions, ${(qs.length * (qs.length - 1)) / 2} pairs compared -> ${out}`);
console.log(
  `${rows.length} flagged: ${count((r) => r.titleSim >= TITLE_MIN)} similar titles, ${count((r) => r.contentSim >= CONTENT_MIN)} similar answers, ` +
    `${count((r) => r.cross)} across topics, ${count((r) => handled(r.a, r.b))} already canonicalised (CANONICAL_TWIN); highest answer similarity among flagged pairs: ${top.toFixed(2)}`
);
console.log("Note: title similarity compares word sets, so word order is ignored (\"client inside server\" matches \"server inside client\").");
