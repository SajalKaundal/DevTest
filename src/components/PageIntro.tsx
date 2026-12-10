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
  flush = false,
}: {
  heading: string;
  intro: string;
  topicLinks?: boolean;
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
        {intro && <p className="mt-3 text-slate-700 leading-relaxed">{intro}</p>}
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
      </div>
    </section>
  );
}
