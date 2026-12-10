import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { AUTHORS, authorBySlug, authorPath } from "@/data/authors";
import { SITE, socialMeta } from "@/lib/site";
import { breadcrumb, graph, ids, person, webPage } from "@/lib/schema";
import { ALL_QUESTIONS } from "@/lib/questions";
import { CANONICAL_TWIN, TOPIC_IDS, TOPIC_INFO, questionPath, topicPath } from "@/lib/question-pages";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => AUTHORS.map((a) => ({ slug: a.slug }));

/** Every live question this author wrote, one per canonical URL. */
const writtenBy = (slug: string) => ALL_QUESTIONS.filter((q) => q.author === slug && !CANONICAL_TWIN[q.id]);

function describe(slug: string) {
  const a = authorBySlug(slug)!;
  const qs = writtenBy(slug);
  const topics = TOPIC_IDS.filter((t) => qs.some((q) => q.topic === t)).map((t) => TOPIC_INFO[t].label);
  const list = topics.join(", ").replace(/, ([^,]*)$/, " and $1");
  return `${a.name}, ${a.role}, writes the ${SITE.name} interview answers: ${qs.length} questions on ${list}.`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = authorBySlug(slug);
  if (!a) return {};
  const path = authorPath(slug);
  const title = `${a.name}, ${a.role}`;
  const description = describe(slug);
  return {
    title,
    description,
    alternates: { canonical: path },
    ...socialMeta(`${title} | ${SITE.name}`, description, path, "website"),
  };
}

export default async function AuthorPage({ params }: Props) {
  const { slug } = await params;
  const a = authorBySlug(slug);
  if (!a) notFound();

  const path = authorPath(slug);
  const qs = writtenBy(slug);
  const byTopic = TOPIC_IDS.map((t) => ({ t, items: qs.filter((q) => q.topic === t) })).filter((g) => g.items.length);
  const initials = a.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2);

  const schema = graph(
    { ...webPage({ path, name: `${a.name}, ${a.role}`, description: describe(slug), mainEntity: ids.person(slug) }), "@type": "ProfilePage" },
    breadcrumb(path, [{ name: a.name, path }]),
    person(a)
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#fff8ec] text-slate-900">
      <JsonLd data={schema} />
      <SiteHeader />
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-5 pt-8 sm:pt-12 pb-16">
        <Breadcrumbs trail={[{ name: a.name }]} />

        <div className="mt-6 flex items-center gap-5">
          {a.avatar ? (
            <img src={a.avatar} alt={a.name} width={96} height={96} className="w-24 h-24 rounded-2xl border-2 border-[#0b1020] object-cover shadow-[4px_4px_0_#0b1020]" />
          ) : (
            <span aria-hidden className="w-24 h-24 shrink-0 rounded-2xl border-2 border-[#0b1020] bg-yellow-300 flex items-center justify-center text-3xl font-black shadow-[4px_4px_0_#0b1020]">
              {initials}
            </span>
          )}
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">{a.name}</h1>
            <p className="mt-1 text-lg text-slate-700">{a.role}</p>
          </div>
        </div>

        <p className="mt-6 text-lg text-slate-700 leading-relaxed">{describe(slug)}</p>
        {a.bio && <p className="mt-4 text-lg text-slate-700 leading-relaxed">{a.bio}</p>}

        {a.experience.length > 0 && (
          <section className="mt-10" aria-labelledby="experience">
            <h2 id="experience" className="text-2xl font-extrabold">Experience</h2>
            {a.experience.map((p, i) => (
              <p key={i} className="mt-3 text-slate-700 leading-relaxed">{p}</p>
            ))}
          </section>
        )}

        <section className="mt-10" aria-labelledby="links">
          <h2 id="links" className="text-2xl font-extrabold">Find {a.name.split(" ")[0]} online</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {a.sameAs.map((s) => (
              <li key={s.url}>
                <a href={s.url} rel="me noopener" target="_blank" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border-2 border-[#0b1020] bg-white font-bold text-sm hover:bg-yellow-100">
                  {s.label} <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
            ))}
            <li>
              <Link href="/contact" className="inline-flex items-center px-3 py-1.5 rounded-full border-2 border-[#0b1020] bg-white font-bold text-sm hover:bg-yellow-100">
                Contact
              </Link>
            </li>
          </ul>
        </section>

        <section className="mt-12" aria-labelledby="written">
          <h2 id="written" className="text-2xl font-extrabold">Questions written by {a.name}</h2>
          {byTopic.map(({ t, items }) => (
            <div key={t} className="mt-6">
              <h3 className="text-lg font-extrabold">
                <Link href={topicPath(t)} className="hover:text-[#2b4bff]">{TOPIC_INFO[t].label}</Link>{" "}
                <span className="text-sm font-bold text-slate-500">({items.length})</span>
              </h3>
              <ul className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2 text-sm">
                {items.map((q) => (
                  <li key={q.id}>
                    <Link href={questionPath(q)} className="block py-1 text-slate-700 hover:text-[#2b4bff] leading-snug">{q.question}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
