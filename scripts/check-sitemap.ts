/**
 * Checks every URL in the sitemap against a running server (`npm run build && npm start`).
 * For each URL it requests the same path from the server, without following redirects, and flags:
 *   - anything that is not a 200 (redirects, 404s, errors)
 *   - a missing canonical, or one that is not the URL itself
 *   - a robots noindex (meta tag or X-Robots-Tag)
 *   - URLs off the canonical origin, with a query string, a trailing slash, under /api/ or /data/,
 *     metadata image routes, missing lastmod, or listed twice
 *   - titles or meta descriptions shared by more than one page
 * Exits 1 when anything is flagged.
 *
 * Run: npx tsx scripts/check-sitemap.ts [server=http://localhost:3000] [origin=https://www.devqna.online]
 */
export {}; // a module, so these names do not clash with DOM globals like `origin`

const server = (process.argv[2] ?? "http://localhost:3000").replace(/\/+$/, "");
const origin = (process.argv[3] ?? process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.devqna.online").replace(/\/+$/, "");
const CONCURRENCY = 12;
const METADATA_ROUTE = /\/(opengraph-image|twitter-image|apple-icon|icon\d*)(\/|$)/;

const decode = (s: string) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'");

/** First tag matching `tag` whose attributes include attr="value"; returns another attribute's value. */
function attrOf(html: string, tag: string, match: [string, string], want: string): string | undefined {
  for (const m of html.matchAll(new RegExp(`<${tag}\\b[^>]*>`, "gi"))) {
    const t = m[0];
    const has = new RegExp(`\\b${match[0]}="${match[1]}"`, "i").test(t);
    const val = new RegExp(`\\b${want}="([^"]*)"`, "i").exec(t);
    if (has && val) return decode(val[1]);
  }
  return undefined;
}

type Result = { url: string; problems: string[]; title?: string; description?: string };

async function check(url: string, lastmod: boolean, seen: Set<string>): Promise<Result> {
  const problems: string[] = [];
  if (seen.has(url)) problems.push("listed twice");
  seen.add(url);
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return { url, problems: ["not an absolute URL"] };
  }
  if (u.origin !== origin) problems.push(`not on ${origin}`);
  if (u.search) problems.push("has a query string");
  if (u.pathname.length > 1 && u.pathname.endsWith("/")) problems.push("trailing slash");
  if (/^\/(api|data)\//.test(u.pathname)) problems.push("blocked path (/api/ or /data/)");
  if (METADATA_ROUTE.test(u.pathname)) problems.push("metadata image route");
  if (!lastmod) problems.push("no lastmod");

  const res = await fetch(server + u.pathname + u.search, { redirect: "manual" });
  if (res.status !== 200) {
    const loc = res.headers.get("location");
    problems.push(`status ${res.status}${loc ? ` -> ${loc}` : ""}`);
    return { url, problems };
  }
  const html = await res.text();
  const canonical = attrOf(html, "link", ["rel", "canonical"], "href");
  if (!canonical) problems.push("no canonical");
  else if (canonical !== url) problems.push(`canonical is ${canonical}`);
  const robots = [attrOf(html, "meta", ["name", "robots"], "content"), res.headers.get("x-robots-tag")].filter(Boolean).join(",");
  if (/noindex/i.test(robots)) problems.push(`robots: ${robots}`);
  const title = /<title[^>]*>([^<]*)<\/title>/i.exec(html)?.[1];
  const description = attrOf(html, "meta", ["name", "description"], "content");
  if (!title) problems.push("no <title>");
  if (!description) problems.push("no meta description");
  return { url, problems, title: title && decode(title), description };
}

async function main() {
  const xmlRes = await fetch(`${server}/sitemap.xml`);
  if (!xmlRes.ok) throw new Error(`GET ${server}/sitemap.xml -> ${xmlRes.status}`);
  const xml = await xmlRes.text();
  const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({
    url: decode(/<loc>([^<]*)<\/loc>/.exec(m[1])?.[1] ?? "").trim(),
    lastmod: /<lastmod>/.test(m[1]),
  }));
  console.log(`${entries.length} URLs in ${server}/sitemap.xml (checking against ${origin})`);

  const seen = new Set<string>();
  const results: Result[] = [];
  let next = 0;
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (next < entries.length) {
        const e = entries[next++];
        try {
          results.push(await check(e.url, e.lastmod, seen));
        } catch (err) {
          results.push({ url: e.url, problems: [`request failed: ${(err as Error).message}`] });
        }
      }
    })
  );

  for (const field of ["title", "description"] as const) {
    const by = new Map<string, string[]>();
    for (const r of results) if (r[field]) by.set(r[field]!, [...(by.get(r[field]!) ?? []), r.url]);
    for (const [value, urls] of by) {
      if (urls.length < 2) continue;
      for (const r of results) if (urls.includes(r.url)) r.problems.push(`same ${field} as ${urls.length - 1} other page(s): "${value.slice(0, 70)}"`);
    }
  }

  const bad = results.filter((r) => r.problems.length).sort((a, b) => a.url.localeCompare(b.url));
  for (const r of bad) console.log(`✗ ${r.url}\n    ${r.problems.join("\n    ")}`);
  console.log(`\n${results.length - bad.length}/${results.length} OK: 200, self-canonical, indexable, unique title and description.`);
  if (bad.length) {
    console.log(`${bad.length} URL(s) flagged.`);
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
