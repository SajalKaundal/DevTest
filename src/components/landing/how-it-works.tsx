"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CountUp, useInView } from "@/components/landing/motion";

export type Level = "Easy" | "Medium" | "Hard";

export interface LevelStat {
  level: Level;
  count: number;
  /** question counts per topic label, topics with zero omitted */
  byTopic: { id: string; label: string; count: number }[];
}

const STYLE: Record<Level, { bar: string; dot: string; note: string }> = {
  Easy: { bar: "bg-emerald-400", dot: "bg-emerald-400", note: "Refresh the basics" },
  Medium: { bar: "bg-yellow-300", dot: "bg-yellow-300", note: "Build confidence" },
  Hard: { bar: "bg-pink-400", dot: "bg-pink-400", note: "Interview-level depth" },
};

const EASE = "cubic-bezier(.22,1,.36,1)";

/** Difficulty split of the real question bank, animated in when scrolled into view. */
export function DifficultyMeter({ stats, total }: { stats: LevelStat[]; total: number }) {
  const [ref, seen] = useInView<HTMLDivElement>(0.35);
  return (
    <div ref={ref} className="mt-9 space-y-3">
      {stats.map((s, i) => {
        const pct = total ? (s.count / total) * 100 : 0;
        const delay = i * 180;
        const st = STYLE[s.level];
        // open the topic with the most questions at this level, so the filtered list is never empty
        const top = [...s.byTopic].sort((a, b) => b.count - a.count)[0];
        return (
          <Link
            key={s.level}
            href={`/questions-answers?${top ? `topic=${top.id}&` : ""}difficulty=${s.level}`}
            rel="nofollow"
            className="group block rounded-xl p-3 -mx-3 transition-colors hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-300"
            style={{
              opacity: seen ? 1 : 0,
              transform: seen ? "none" : "translateY(12px)",
              transition: `opacity .6s ${EASE} ${delay}ms, transform .6s ${EASE} ${delay}ms`,
            }}
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className="flex items-center gap-2.5">
                <span className={`w-2.5 h-2.5 rounded-full ${st.dot}`} aria-hidden />
                <span className="font-bold text-lg">{s.level}</span>
                <span className="hidden sm:inline text-slate-400">· {st.note}</span>
              </span>
              <span className="text-right">
                <span className="font-extrabold text-lg">
                  <CountUp to={s.count} duration={1200 + delay} />
                </span>
                <span className="text-slate-400"> questions · {Math.round(pct)}%</span>
              </span>
            </div>

            <div
              className="mt-2.5 h-3 rounded-full overflow-hidden bg-white/15"
              role="img"
              aria-label={`${s.level}: ${s.count} of ${total} questions, ${Math.round(pct)} percent`}
            >
              <div
                className={`relative h-full rounded-full overflow-hidden ${st.bar} group-hover:brightness-110`}
                style={{
                  width: seen ? `${Math.max(pct, 2)}%` : "0%",
                  transition: `width 1.2s ${EASE} ${delay + 150}ms`,
                }}
              >
                {seen && (
                  <span
                    aria-hidden
                    className="anim-shine absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/60 to-transparent"
                    style={{ animationDelay: `${delay + 1250}ms` }}
                  />
                )}
              </div>
            </div>

            <div className="mt-2 flex items-center justify-between gap-3 text-sm text-slate-400">
              <span className="truncate">
                {s.byTopic.map((t, j) => (
                  <span key={t.label}>
                    {j > 0 && <span aria-hidden> · </span>}
                    {t.label} <span className="text-slate-200 tabular-nums">{t.count}</span>
                  </span>
                ))}
              </span>
              <span className="shrink-0 font-semibold text-slate-200 transition-transform group-hover:translate-x-1" aria-hidden>
                →
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

/** Toggles true while the element is on screen, so looping animations only run when visible. */
function useOnScreen<T extends Element>() {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, on] as const;
}

/* ---- the three little illustrations (looping CSS animations, see globals.css "three steps") ---- */

function PickGraphic() {
  return (
    <div className="relative h-full p-4">
      <div className="flex gap-1.5 text-xs font-semibold">
        {["Next.js", "React", "JS"].map((t, i) => (
          <span
            key={t}
            className={`w-16 h-7 rounded-full flex items-center justify-center ${i === 1 ? "hiw-a hiw-pill bg-yellow-300 text-[#0b1020]" : "bg-white/[.06] text-slate-300"}`}
          >
            {t}
          </span>
        ))}
      </div>
      <div className="relative mt-3.5 w-[216px] h-8 rounded-lg bg-white/[.06] text-xs font-semibold text-slate-300 grid grid-cols-3">
        <span aria-hidden className="hiw-a hiw-thumb absolute inset-y-0 left-0 w-1/3 rounded-lg bg-pink-400/25 ring-1 ring-pink-400" style={{ transform: "translateX(200%)" }} />
        {["Easy", "Medium", "Hard"].map((d) => (
          <span key={d} className="relative flex items-center justify-center mix-blend-normal">
            {d}
          </span>
        ))}
      </div>
      <p className="hiw-a hiw-cap mt-4 text-[11px] text-slate-400 font-code">React · Hard · 9 questions</p>
      {/* pointer */}
      <svg
        aria-hidden
        className="hiw-a hiw-cursor absolute left-0 top-0 w-[18px] h-[18px] drop-shadow"
        style={{ ["--c1x" as string]: "112px", ["--c1y" as string]: "30px", ["--c2x" as string]: "190px", ["--c2y" as string]: "76px" }}
        viewBox="0 0 24 24"
      >
        <path d="M4 2l15 9-6.5 1.5L9 19z" fill="#fff" stroke="#0b1020" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function RunGraphic() {
  return (
    <div className="h-full p-4 font-code text-[11px] sm:text-xs leading-5">
      <div className="flex items-center justify-between">
        <span className="flex gap-1" aria-hidden>
          <span className="w-2 h-2 rounded-full bg-white/20" />
          <span className="w-2 h-2 rounded-full bg-white/20" />
          <span className="w-2 h-2 rounded-full bg-white/20" />
        </span>
        <span className="hiw-a hiw-run px-2 py-0.5 rounded bg-yellow-300 text-[#0b1020] font-sans font-bold text-[11px]">Run ▶</span>
      </div>
      <div className="mt-2.5 text-slate-200">
        <div className="hiw-a hiw-l1 whitespace-nowrap"><span className="text-pink-300">const</span> add = (a) =&gt; (b) =&gt; a + b;</div>
        <div className="hiw-a hiw-l2 whitespace-nowrap"><span className="text-pink-300">const</span> plus2 = add(<span className="text-amber-300">2</span>);</div>
        <div className="hiw-a hiw-l3 whitespace-nowrap">console.log(plus2(<span className="text-amber-300">3</span>));</div>
      </div>
      <div className="hiw-a hiw-out mt-2.5 rounded-md bg-black/40 border border-white/10 px-2.5 py-1.5 text-emerald-300">
        <span className="text-slate-500">›</span> 5
      </div>
    </div>
  );
}

function TrackGraphic() {
  const rows = ["Closures", "Event loop", "useEffect"];
  return (
    <div className="h-full p-4">
      <ul className="space-y-2 text-xs font-semibold text-slate-200">
        {rows.map((r, i) => (
          <li key={r} className="flex items-center gap-2.5">
            <span className={`hiw-a hiw-c${i + 1} relative w-4 h-4 rounded border-2 border-emerald-400 bg-emerald-400 flex items-center justify-center`}>
              <svg aria-hidden className={`hiw-a hiw-t${i + 1} w-2.5 h-2.5`} viewBox="0 0 12 12">
                <path d="M2 6.5l2.5 2.5L10 3.5" fill="none" stroke="#0b1020" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            {r}
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-center justify-between text-[11px] text-slate-400">
        <span>Mastered</span>
        <span className="font-code grid">
          {[0, 1, 2, 3].map((n) => (
            <span key={n} className={`hiw-a hiw-n${n} [grid-area:1/1] text-right`}>
              {n} / 3
            </span>
          ))}
        </span>
      </div>
      <div className="mt-1.5 h-2 rounded-full bg-white/10 overflow-hidden">
        <div className="hiw-a hiw-bar h-full rounded-full bg-emerald-400" />
      </div>
    </div>
  );
}

const GRAPHICS = [PickGraphic, RunGraphic, TrackGraphic];

/** Three numbered cards, each with a small looping illustration of that step. */
export function Steps({ steps }: { steps: { title: string; body: string }[] }) {
  const [ref, on] = useOnScreen<HTMLOListElement>();
  const [seenRef, seen] = useInView<HTMLDivElement>(0.2);
  return (
    <div ref={seenRef}>
      <ol ref={ref} className={`grid md:grid-cols-3 gap-5 m-snap-row ${on ? "hiw-on" : ""}`}>
        {steps.map((s, i) => {
          const Graphic = GRAPHICS[i] ?? GRAPHICS[0];
          const delay = i * 140;
          return (
            <li
              key={s.title}
              className="rounded-2xl border border-white/10 bg-white/[.03] overflow-hidden flex flex-col"
              style={{
                opacity: seen ? 1 : 0,
                transform: seen ? "none" : "translateY(16px)",
                transition: `opacity .6s ${EASE} ${delay}ms, transform .6s ${EASE} ${delay}ms`,
              }}
            >
              <div aria-hidden className="h-40 border-b border-white/10 bg-[#11172b] overflow-hidden">
                <Graphic />
              </div>
              <div className="p-5 sm:p-6 flex-1">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-yellow-300 text-[#0b1020] text-sm font-black flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold leading-snug">{s.title}</h3>
                </div>
                <p className="mt-3 text-slate-300 leading-relaxed">{s.body}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
