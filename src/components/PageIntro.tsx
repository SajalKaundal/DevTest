import Link from "next/link";
import { TOPIC_IDS, TOPIC_INFO, topicPath } from "@/lib/question-routes";

/**
 * Text and links rendered with a full-screen client app (study app, coding round, playground), so the
 * page's HTML carries real content and crawlable links before any JavaScript runs.
 * Renders nothing when there is neither an intro nor topic links to show.
 */
export function AppPageIntro({
  heading,
  intro,
  topicLinks = false,
  startHere = [],
  flush = false,
}: {
  heading: string;
  intro: string;
  topicLinks?: boolean;
  /** "Start here" links (featured questions), shown under their own H2 */
  startHere?: { href: string; label: string; topic: string }[];
  /** inside a page that has its own footer below: no top rule, no extra bottom clearance */
  flush?: boolean;
}) {
  if (!intro && !topicLinks) return null;
  return (
    <section
      aria-label={heading}
      className={
        flush
          ? "text-[#0b1020] px-4 sm:px-6 pt-4 pb-10"
          : // the extra bottom space keeps the links clear of the floating mascot in the corner
            "bg-[#fff8ec] text-[#0b1020] border-t-2 border-[#0b1020] px-4 sm:px-6 pt-8 pb-[calc(var(--tabbar)+7rem)]"
      }
    >
      <div className="max-w-4xl mx-auto">
        <h2 className="text-xl font-extrabold">{heading}</h2>
        {intro
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean)
          .map((p, i) => (
            <p key={i} className="mt-3 text-slate-700 leading-relaxed">{p}</p>
          ))}
        {topicLinks && (
          <nav aria-label="Interview questions by topic" className="mt-4">
            <ul className="flex flex-wrap gap-2 text-sm font-bold">
              {TOPIC_IDS.map((t) => (
                <li key={t}>
                  <Link href={topicPath(t)} className="inline-block px-3 py-1.5 rounded-full border-2 border-[#0b1020] bg-white hover:bg-yellow-100">
                    {TOPIC_INFO[t].label} interview questions
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
        {startHere.length > 0 && (
          <>
            <h2 className="mt-8 text-xl font-extrabold">Start here</h2>
            <ol className="mt-3 grid gap-2 sm:grid-cols-2 text-sm">
              {startHere.map((s) => (
                <li key={s.href}>
                  <Link href={s.href} className="flex items-start gap-2 p-3 rounded-xl border-2 border-[#0b1020] bg-yellow-100 font-bold leading-snug hover:bg-yellow-200">
                    <span className="flex-1">{s.label}</span>
                    <span className="shrink-0 text-xs font-bold text-slate-500">{s.topic}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </section>
  );
}
