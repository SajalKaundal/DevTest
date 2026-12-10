#!/usr/bin/env node
/**
 * Builds src/lib/answers/<topic>.json from the readable sources in content/answers/<topic>/*.md
 *
 * Source format (one file holds many entries):
 *
 *   === j12 | M | What is block scope?
 *   <answer in Markdown>
 *   --- meta
 *   <140-155 char complete-sentence meta description>
 *   --- updated
 *   <YYYY-MM-DD or ISO timestamp>
 *   --- code
 *   <code example>
 *
 * Writing the content as plain text means code with backticks and ${} needs no escaping.
 *
 * Extra sections live in content/extras/<topic>.md, keyed by question id, so the answers stay
 * readable on their own:
 *
 *   === rh1
 *   --- mistakes
 *   <Markdown list of common mistakes>
 *   --- followups
 *   r80, rh4, r69          (ids of other questions; each must exist)
 *   --- tip
 *   <one-line interview tip>
 *
 * Last-updated dates (the sitemap's lastmod): an explicit `--- updated` wins. Otherwise
 * content/answers/dates.json keeps a content hash and date per entry, and an entry's date
 * changes only when its own content does. An entry seen for the first time is dated from
 * `git blame` on its lines (today if they are uncommitted). Each entry also keeps a fixed
 * `published` date: the commit that first added its `=== id |` header. Commit dates.json with the content.
 */
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";

const ROOT = new URL("..", import.meta.url).pathname;
const SRC = join(ROOT, "content/answers");
const OUT = join(ROOT, "src/lib/answers");
const LEVEL = { E: "Easy", M: "Medium", H: "Hard" };
const HEADER = /^=== (\S+) \| ([EMH]) \| (.+)$/;

const DATES_FILE = join(SRC, "dates.json");

if (!existsSync(OUT)) mkdirSync(OUT, { recursive: true });

const today = () => new Date().toISOString().slice(0, 10);
const prevDates = existsSync(DATES_FILE) ? JSON.parse(readFileSync(DATES_FILE, "utf8")) : {};
const nextDates = {};

/** Newest commit date per line of a file (1-based), from git blame; empty if git is unavailable. */
function blameDates(path) {
  try {
    const out = execFileSync("git", ["blame", "--line-porcelain", "--", path], {
      cwd: ROOT,
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
      stdio: ["ignore", "pipe", "ignore"],
    });
    const dates = [];
    let line = 0;
    for (const l of out.split("\n")) {
      if (/^[0-9a-f]{40} \d+ \d+/.test(l)) line = Number(l.split(" ")[2]);
      else if (l.startsWith("committer-time ")) dates[line] = Number(l.slice(15));
    }
    return dates;
  } catch {
    return [];
  }
}

/**
 * First-published date per entry ("topic/id" -> YYYY-MM-DD): the commit that first added its
 * `=== id |` header, found in one pass over git history. Read only for entries whose published
 * date is not yet stored; once stored in dates.json it never changes.
 */
let firstAdded = null;
function firstAddedDates() {
  const found = {};
  try {
    const out = execFileSync(
      "git",
      ["log", "--reverse", "--format=@@commit %cI", "-p", "--unified=0", "--no-renames", "--", "content/answers"],
      { cwd: ROOT, encoding: "utf8", maxBuffer: 512 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] }
    );
    let date = null;
    let topic = null;
    for (const l of out.split("\n")) {
      if (l.startsWith("@@commit ")) date = l.slice(9, 19);
      else if (l.startsWith("+++ b/content/answers/")) topic = l.slice(22).split("/")[0];
      else if (date && topic && l.startsWith("+=== ")) {
        const h = HEADER.exec(l.slice(1));
        if (h) found[`${topic}/${h[1]}`] ??= date;
      }
    }
  } catch {
    // no git history: published dates fall back to the entry's first known date
  }
  return found;
}

let problems = 0;

/** content/extras/<topic>.md -> { id: { x: mistakes, f: [ids], t: tip } } */
const EXTRAS_DIR = join(ROOT, "content/extras");
const EXTRA_HEADER = /^=== (\S+)\s*$/;
function readExtras(topic) {
  const path = join(EXTRAS_DIR, `${topic}.md`);
  const extras = {};
  if (!existsSync(path)) return extras;
  let cur = null;
  let part = null;
  const flush = () => {
    if (!cur) return;
    const x = cur.mistakes.join("\n").trim();
    const f = cur.followups.join(",").split(/[\s,]+/).filter(Boolean);
    const t = cur.tip.join(" ").replace(/\s+/g, " ").trim();
    if (extras[cur.id]) {
      console.error(`extras/${topic}.md: ${cur.id} is defined twice`);
      problems++;
    }
    extras[cur.id] = { ...(x ? { x } : {}), ...(f.length ? { f } : {}), ...(t ? { t } : {}) };
  };
  for (const line of readFileSync(path, "utf8").replace(/\r\n/g, "\n").split("\n")) {
    const h = EXTRA_HEADER.exec(line);
    const sec = /^--- (mistakes|followups|tip)\s*$/.exec(line.trim());
    if (h) {
      flush();
      cur = { id: h[1], mistakes: [], followups: [], tip: [] };
      part = null;
    } else if (cur && sec) part = sec[1];
    else if (cur && part) cur[part].push(line);
  }
  flush();
  return extras;
}
const allIds = new Set();
const followupRefs = []; // [from, to] pairs, checked once every topic is read
for (const topic of readdirSync(SRC, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)) {
  const out = {};
  const extras = readExtras(topic);
  const files = readdirSync(join(SRC, topic)).filter((f) => f.endsWith(".md")).sort();
  for (const file of files) {
    const lines = readFileSync(join(SRC, topic, file), "utf8").replace(/\r\n/g, "\n").split("\n");
    let blame = null; // only run git blame on files that hold a new or changed entry
    let cur = null;
    let part = "a";
    const flush = (end) => {
      if (!cur) return;
      const a = cur.a.join("\n").trim();
      const c = cur.c.join("\n").replace(/\s+$/, "");
      const m = cur.m.join(" ").replace(/\s+/g, " ").trim();
      const u = cur.u.join("").trim();
      if (!a || !c) {
        console.error(`${topic}/${file}: ${cur.id} is missing its ${!a ? "answer" : "code"}`);
        problems++;
      }
      if (out[cur.id]) {
        console.error(`${topic}/${file}: ${cur.id} is defined twice`);
        problems++;
      }
      const ex = extras[cur.id];
      // extras join the hash only when present, so adding none leaves existing dates untouched
      const hash = createHash("sha1").update(JSON.stringify(ex ? [cur.q, cur.d, a, c, m, ex] : [cur.q, cur.d, a, c, m])).digest("hex").slice(0, 12);
      allIds.add(cur.id);
      for (const to of ex?.f ?? []) followupRefs.push([`${topic}/${cur.id}`, to]);
      const key = `${topic}/${cur.id}`;
      let date = prevDates[key]?.hash === hash ? prevDates[key].date : undefined;
      if (!date && prevDates[key]) date = today(); // edited since the last build
      if (!date) {
        blame ??= blameDates(`content/answers/${topic}/${file}`);
        const times = blame.slice(cur.start, end + 1).filter(Boolean);
        date = times.length ? new Date(Math.max(...times) * 1000).toISOString().slice(0, 10) : today();
      }
      let published = prevDates[key]?.published;
      if (!published) {
        firstAdded ??= firstAddedDates();
        published = firstAdded[key] ?? date;
      }
      if (published > date) published = date; // never published after its own last update
      nextDates[key] = { hash, date, published };
      out[cur.id] = {
        q: cur.q,
        d: cur.d,
        a,
        c,
        ...(m ? { m } : {}),
        ...(ex ?? {}),
        u: u || date,
        s: file.replace(/\.md$/, ""), // subtopic: the source file, e.g. "04-rendering-perf"
      };
    };
    for (const [i, line] of lines.entries()) {
      const h = HEADER.exec(line);
      if (h) {
        flush(i);
        cur = { id: h[1], d: LEVEL[h[2]], q: h[3].trim(), a: [], m: [], u: [], c: [], start: i + 1 };
        part = "a";
      } else if (cur && line.trim() === "--- meta") {
        part = "m";
      } else if (cur && line.trim() === "--- updated") {
        part = "u";
      } else if (cur && line.trim() === "--- code") {
        part = "c";
      } else if (cur) {
        cur[part].push(line);
      }
    }
    flush(lines.length);
  }
  for (const id of Object.keys(extras)) {
    if (!out[id]) {
      console.error(`extras/${topic}.md: ${id} has no answer in content/answers/${topic}`);
      problems++;
    }
  }
  writeFileSync(join(OUT, `${topic}.json`), JSON.stringify(out, null, 1) + "\n");
  console.log(`${topic}: ${Object.keys(out).length} answers -> src/lib/answers/${topic}.json`);
}
for (const [from, to] of followupRefs) {
  if (to === from.split("/")[1] || !allIds.has(to)) {
    console.error(`${from}: follow-up "${to}" is ${allIds.has(to) ? "the question itself" : "not a known question id"}`);
    problems++;
  }
}
const sorted = Object.fromEntries(Object.entries(nextDates).sort(([a], [b]) => a.localeCompare(b, "en", { numeric: true })));
writeFileSync(DATES_FILE, JSON.stringify(sorted, null, 1) + "\n");
if (problems) {
  console.error(`${problems} problem(s)`);
  process.exit(1);
}
