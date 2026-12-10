import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { abs } from "@/lib/site";
import { breadcrumb, graph, webPage } from "@/lib/schema";
import {
  BASE,
  DIFFICULTIES,
  TOPIC_INFO,
  TOPIC_PAGE_SIZE,
  questionPath,
  questionsIn,
  questionsInPage,
  topicPageCount,
  topicPagePath,
  topicPath,
  topicSummary,
  featuredIn,
  groupBySubtopic,
} from "@/lib/question-pages";
import type { Topic } from "@/lib/topics";
import { cn } from "@/lib/utils";
import { AI_PATH } from "@/lib/ai-path";
import { TOPIC_INTROS } from "@/lib/page-intros";

const paragraphs = (text: string) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

const DIFF_CHIP = { Easy: "bg-emerald-300", Medium: "bg-amber-300", Hard: "bg-rose-400" } as const;

export function TopicHubView({ topic, page }: { topic: Topic; page: number }) {
  const { label, blurb } = TOPIC_INFO[topic];
  const all = questionsIn(topic);
  const totalPages = topicPageCount(topic);
  const items = questionsInPage(topic, page);
  const startIdx = (page - 1) * TOPIC_PAGE_SIZE;
  const path = topicPagePath(topic, page);
  const title = page <= 1 ? `${label} interview questions and answers` : `${label} interview questions — Page ${page} of ${totalPages}`;
  const description = topicSummary(topic, page);
  const listId = `${abs(path)}#questions`;
  const featured = featuredIn(topic);
  const groups = groupBySubtopic(items);

  const trail =
    page <= 1
      ? [{ name: "Interview questions", href: BASE }, { name: label }]
      : [{ name: "Interview questions", href: BASE }, { name: label, href: topicPath(topic) }, { name: `Page ${page}` }];

  const schemaTrail =
    page <= 1
      ? [
          { name: "Interview questions", path: BASE },
          { name: label, path },
        ]
      : [
          { name: "Interview questions", path: BASE },
          { name: label, path: topicPath(topic) },
          { name: `Page ${page}`, path },
        ];

  const schema = graph(
    webPage({
      path,
      name: title,
      description,
      type: "CollectionPage",
      mainEntity: listId,
      about: [label],
      imagePath: `${topicPath(topic)}/opengraph-image`,
    }),
    breadcrumb(path, schemaTrail),
    {
      "@type": "ItemList",
      "@id": listId,
      name: title,
      numberOfItems: items.length,
      itemListElement: items.map((q, i) => ({
        "@type": "ListItem",
        position: startIdx + i + 1,
        name: q.question,
        url: abs(questionPath(q)),
      })),
    }
  );

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="min-h-screen flex flex-col bg-[#fff8ec] text-slate-900">
      <JsonLd data={schema} />
      <SiteHeader />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-5 pt-10 sm:pt-14 pb-16">
        <Breadcrumbs trail={trail} />
        <h1 className="mt-4 text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.05] max-w-3xl">
          {page <= 1 ? `${all.length} ${label} interview questions and answers` : `${label} interview questions (${startIdx + 1}–${startIdx + items.length} of ${all.length})`}
        </h1>
        <p className="mt-4 text-lg text-slate-700 max-w-2xl leading-relaxed">{blurb}</p>
        {page <= 1 &&
          paragraphs(TOPIC_INTROS[topic]).map((p, i) => (
            <p key={i} className="mt-3 text-slate-700 max-w-2xl leading-relaxed">{p}</p>
          ))}

        {topic === "ai-agents" && page <= 1 && (
          <Link
            href={AI_PATH}
            className="mt-6 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 rounded-2xl border-2 border-[#0b1020] bg-[#0b1020] text-white p-4 sm:p-5 max-w-3xl hover:bg-[#151b33]"
          >
            <span className="font-extrabold text-yellow-300">New to AI engineering?</span>
            <span className="text-white/80 text-sm flex-1">Follow the learning path: a 10-minute setup, then five stages in order, each ending with a small project.</span>
            <span className="font-bold whitespace-nowrap">Start here →</span>
          </Link>
        )}

        <div className="mt-6 flex flex-wrap gap-3 items-center">
          <Link
            href={`/questions-answers?topic=${topic}`}
            rel="nofollow"
            className="h-11 px-5 rounded-xl bg-yellow-300 border-2 border-[#0b1020] font-extrabold flex items-center shadow-[3px_3px_0_#0b1020] hover:-translate-y-0.5 transition-transform"
          >
            Practice {label} in the study app
          </Link>
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            {DIFFICULTIES.map((d) => (
              <span key={d} className={cn("px-3 py-2 rounded-xl border-2 border-[#0b1020]", DIFF_CHIP[d])}>
                {d}: {all.filter((q) => q.difficulty === d).length}
              </span>
            ))}
          </div>
        </div>

        {page <= 1 && featured.length > 0 && (
          <section className="mt-10 max-w-4xl" aria-labelledby="start-here">
            <h2 id="start-here" className="text-2xl font-extrabold">Start here</h2>
            <p className="mt-1 text-slate-600">The {label} questions to know first.</p>
            <ol className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {featured.map((q) => (
                <li key={q.id}>
                  <Link
                    href={questionPath(q)}
                    className="h-full flex items-start gap-3 p-3.5 rounded-xl border-2 border-[#0b1020] bg-yellow-100 hover:bg-yellow-200 transition-colors"
                  >
                    <span className="flex-1 font-bold leading-snug">{q.question}</span>
                    <span className={cn("shrink-0 text-[11px] font-bold rounded-full px-2 py-0.5 border border-[#0b1020]", DIFF_CHIP[q.difficulty])}>
                      {q.difficulty}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        )}

        {totalPages > 1 && <PaginationNav topic={topic} page={page} pageNumbers={pageNumbers} className="mt-8" />}

        {/* every question on this page as a plain link, under an H2 per subtopic */}
        {groups.map((g, gi) => {
          const first = startIdx + items.indexOf(g.items[0]);
          const continued = gi === 0 && page > 1 && questionsInPage(topic, page - 1).at(-1)?.section === g.items[0].section;
          return (
            <section key={`${g.key}-${first}`} className="mt-10" aria-labelledby={`sub-${first}`}>
              <h2 id={`sub-${first}`} className="text-2xl font-extrabold">
                {g.label}
                {continued && <span className="ml-2 text-base font-bold text-slate-500">(continued)</span>}
              </h2>
              <ol className="mt-4 grid gap-2.5 md:grid-cols-2" start={first + 1}>
                {g.items.map((q, i) => (
                  <li key={q.id}>
                    <Link
                      href={questionPath(q)}
                      className="h-full flex items-start gap-3 p-3.5 rounded-xl border-2 border-[#0b1020]/15 bg-white hover:border-[#0b1020] hover:bg-yellow-50 transition-colors"
                    >
                      <span className="font-code text-xs font-bold text-slate-400 mt-1 tabular-nums w-8 shrink-0">{first + i + 1}</span>
                      <span className="flex-1 font-semibold leading-snug">{q.question}</span>
                      <span className={cn("shrink-0 text-[11px] font-bold rounded-full px-2 py-0.5 border border-[#0b1020]", DIFF_CHIP[q.difficulty])}>
                        {q.difficulty}
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
          );
        })}

        {totalPages > 1 && <PaginationNav topic={topic} page={page} pageNumbers={pageNumbers} className="mt-10" />}
      </main>
      <SiteFooter />
    </div>
  );
}

function PaginationNav({
  topic,
  page,
  pageNumbers,
  className,
}: {
  topic: Topic;
  page: number;
  pageNumbers: number[];
  className?: string;
}) {
  const total = pageNumbers.length;
  return (
    <nav aria-label="Pagination" className={cn("flex flex-wrap items-center gap-2", className)}>
      {page > 1 && (
        <Link
          href={topicPagePath(topic, page - 1)}
          rel="prev"
          className="h-10 px-3.5 rounded-xl border-2 border-[#0b1020] bg-white font-bold text-sm inline-flex items-center gap-1.5 hover:bg-yellow-100"
        >
          <ArrowLeft className="w-4 h-4" /> Prev
        </Link>
      )}
      {pageNumbers.map((p) => (
        <Link
          key={p}
          href={topicPagePath(topic, p)}
          aria-current={p === page ? "page" : undefined}
          className={cn(
            "h-10 min-w-10 px-3 rounded-xl border-2 border-[#0b1020] font-extrabold text-sm inline-flex items-center justify-center",
            p === page ? "bg-[#0b1020] text-yellow-300" : "bg-white hover:bg-yellow-100"
          )}
        >
          {p}
        </Link>
      ))}
      {page < total && (
        <Link
          href={topicPagePath(topic, page + 1)}
          rel="next"
          className="h-10 px-3.5 rounded-xl border-2 border-[#0b1020] bg-white font-bold text-sm inline-flex items-center gap-1.5 hover:bg-yellow-100"
        >
          Next <ArrowRight className="w-4 h-4" />
        </Link>
      )}
    </nav>
  );
}
