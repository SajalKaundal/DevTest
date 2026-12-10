import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2, Hammer, Terminal } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { CodePanel } from "@/components/devqna/CodePanel";
import { SITE, socialMeta } from "@/lib/site";
import { breadcrumb, graph, webPage } from "@/lib/schema";
import { AI_PATH, SETUP_STEPS, STAGES } from "@/lib/ai-path";
import { ALL_QUESTIONS } from "@/lib/questions";
import { questionPath, topicPath } from "@/lib/question-pages";
import { cn } from "@/lib/utils";

const title = "AI Agents & LLMs Learning Path";
const description =
  "Learn AI agents and LLMs from setup to production in five stages: how LLMs work, prompting, RAG, agents and MCP, and shipping. 50 interview questions with TypeScript examples and sources.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: AI_PATH },
  ...socialMeta(`${title} | ${SITE.name}`, description, AI_PATH),
};

const DIFF_CHIP = { Easy: "bg-emerald-300", Medium: "bg-amber-300", Hard: "bg-rose-400" } as const;
const shadow = { boxShadow: "5px 5px 0 #0b1020" };

const AI = ALL_QUESTIONS.filter((q) => q.topic === "ai-agents");
const num = (id: string) => Number(id.slice(2));

export default function AiPathPage() {
  const schema = graph(
    webPage({ path: AI_PATH, name: title, description, about: ["AI agents", "Large language models"] }),
    breadcrumb(AI_PATH, [{ name: "AI Agents & LLMs learning path", path: AI_PATH }])
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#fff8ec] text-slate-900">
      <JsonLd data={schema} />
      <SiteHeader />
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-5 pt-8 sm:pt-12 pb-16">
        <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "AI Agents & LLMs learning path" }]} />

        {/* ---------- intro ---------- */}
        <header className="mt-6">
          <span className="inline-block rounded-full bg-yellow-300 border-2 border-[#0b1020] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.12em]">
            Start to finish
          </span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">AI Agents &amp; LLMs, step by step</h1>
          <p className="mt-4 text-lg text-slate-700 max-w-3xl leading-relaxed">
            Set up once, then work through five stages in order. Each stage has 10 interview questions that build on the ones before,
            and ends with a small project that uses what you just learned. Every answer links to the papers and official docs it is based on.
          </p>
          <ol className="mt-7 grid grid-cols-[minmax(0,1fr)] sm:grid-cols-3 lg:grid-cols-6 gap-2 text-sm font-bold">
            <li>
              <a href="#setup" className="flex items-center gap-2 h-full rounded-xl border-2 border-[#0b1020] bg-[#0b1020] text-white px-3 py-2.5 hover:bg-[#2b4bff]">
                <span className="text-yellow-300">0</span> Setup
              </a>
            </li>
            {STAGES.map((s) => (
              <li key={s.n}>
                <a href={`#${s.slug}`} className="flex items-center gap-2 h-full rounded-xl border-2 border-[#0b1020] bg-white px-3 py-2.5 hover:bg-yellow-100">
                  <span className="text-[#2b4bff]">{s.n}</span> {s.title}
                </a>
              </li>
            ))}
          </ol>
        </header>

        {/* ---------- setup ---------- */}
        <section id="setup" className="mt-14 scroll-mt-24">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-3">
            <span className="w-9 h-9 rounded-lg bg-[#0b1020] text-yellow-300 flex items-center justify-center"><Terminal className="w-5 h-5" /></span>
            Stage 0: set up once
          </h2>
          <p className="mt-3 text-slate-700 max-w-3xl">About ten minutes. After this, every code example in the track runs with one command.</p>
          <ol className="mt-6 space-y-5">
            {SETUP_STEPS.map((step, i) => (
              <li key={step.title} className="rounded-2xl border-2 border-[#0b1020] bg-white p-5 sm:p-6" style={shadow}>
                <h3 className="font-extrabold text-lg flex items-center gap-3">
                  <span className="w-7 h-7 shrink-0 rounded-full bg-yellow-300 border-2 border-[#0b1020] text-sm flex items-center justify-center">{i + 1}</span>
                  {step.title}
                </h3>
                <p className="mt-2 text-slate-700 leading-relaxed">{step.body}</p>
                {step.code &&
                  (step.code.startsWith("// hello.ts") ? (
                    <div className="mt-4">
                      <CodePanel code={step.code} lang="ts" title="hello.ts" />
                    </div>
                  ) : (
                    <pre className="mt-4 rounded-xl bg-[#0b1020] text-slate-100 p-4 overflow-x-auto text-sm leading-6 font-code">
                      <code>{step.code}</code>
                    </pre>
                  ))}
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- stages ---------- */}
        {STAGES.map((s) => {
          const qs = AI.filter((q) => num(q.id) >= s.from && num(q.id) <= s.to);
          return (
            <section key={s.n} id={s.slug} className="mt-16 scroll-mt-24">
              <div className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#2b4bff]">Stage {s.n} of {STAGES.length}</div>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight">{s.title}</h2>
              <p className="mt-3 text-slate-700 max-w-3xl leading-relaxed">{s.goal}</p>

              <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
                <ol className="rounded-2xl border-2 border-[#0b1020] bg-white divide-y-2 divide-[#0b1020]/10 overflow-hidden" style={shadow}>
                  {qs.map((q) => (
                    <li key={q.id}>
                      <Link href={questionPath(q)} className="flex items-start gap-3 px-4 sm:px-5 py-3.5 hover:bg-yellow-50">
                        <span className="w-7 shrink-0 text-sm font-extrabold tabular-nums text-slate-400 pt-0.5">{num(q.id)}</span>
                        <span className="flex-1 font-semibold leading-snug">{q.question}</span>
                        <span className={cn("shrink-0 text-[11px] font-bold rounded-full px-2 py-0.5 border-2 border-[#0b1020]", DIFF_CHIP[q.difficulty])}>
                          {q.difficulty}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>

                <aside className="space-y-4">
                  <div className="rounded-2xl border-2 border-[#0b1020] bg-[#fff8ec] p-5">
                    <h3 className="font-extrabold">You will learn</h3>
                    <ul className="mt-3 space-y-2 text-sm">
                      {s.learn.map((l) => (
                        <li key={l} className="flex gap-2">
                          <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" />
                          {l}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 text-xs text-slate-600">
                      Packages: <code className="font-code bg-yellow-100 border border-yellow-300 rounded px-1">npm i {s.packages}</code>
                    </p>
                  </div>
                  <div className="rounded-2xl border-2 border-[#0b1020] bg-yellow-300 p-5" style={shadow}>
                    <h3 className="font-extrabold flex items-center gap-2">
                      <Hammer className="w-4 h-4" /> Build: {s.build.title}
                    </h3>
                    <ol className="mt-3 space-y-2 text-sm list-decimal pl-5 marker:font-bold">
                      {s.build.steps.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ol>
                  </div>
                </aside>
              </div>

              <div className="mt-5">
                <Link
                  href={`/questions-answers?topic=ai-agents&q=ai${s.from}`}
                  rel="nofollow"
                  className="inline-flex items-center gap-2 font-bold underline decoration-4 decoration-yellow-300 underline-offset-4 hover:decoration-[#2b4bff]"
                >
                  Practise stage {s.n} in the study app <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </section>
          );
        })}

        {/* ---------- finish ---------- */}
        <section className="mt-16 rounded-2xl border-2 border-[#0b1020] bg-[#0b1020] text-white p-6 sm:p-8" style={{ boxShadow: "6px 6px 0 #fde047" }}>
          <h2 className="text-2xl sm:text-3xl font-extrabold">Finished all five?</h2>
          <p className="mt-3 text-white/75 max-w-3xl leading-relaxed">
            You can explain how LLMs work, build RAG and agents with tools and MCP, and talk about evals, safety and cost like someone who has shipped
            them. Go back through the Hard questions without looking at the answers, then try question 50 as a timed system-design answer.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/questions-answers?topic=ai-agents" rel="nofollow" className="inline-flex items-center h-12 px-5 rounded-xl bg-yellow-300 text-[#0b1020] font-bold hover:bg-white">
              Open the study app
            </Link>
            <Link href={topicPath("ai-agents")} className="inline-flex items-center h-12 px-5 rounded-xl border-2 border-white/30 font-bold hover:border-white">
              All 50 questions
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
