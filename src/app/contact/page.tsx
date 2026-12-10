import Link from "next/link";
import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { AUTHORS, DEFAULT_AUTHOR, authorPath } from "@/data/authors";
import { SITE, socialMeta } from "@/lib/site";
import { breadcrumb, graph, ids, webPage } from "@/lib/schema";

const PATH = "/contact";
const title = "Contact";
const description = `How to reach ${SITE.name}: email ${SITE.contactEmail} to report a mistake in an answer, suggest a question or ask about the site.`;

export const metadata: Metadata = {
  title: `Contact ${SITE.name}`,
  description,
  alternates: { canonical: PATH },
  ...socialMeta(`Contact | ${SITE.name}`, description, PATH),
};

export default function ContactPage() {
  const author = AUTHORS.find((a) => a.slug === DEFAULT_AUTHOR)!;
  const schema = graph(
    { ...webPage({ path: PATH, name: `Contact ${SITE.name}`, description, mainEntity: ids.organization }), "@type": "ContactPage" },
    breadcrumb(PATH, [{ name: title, path: PATH }])
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#fff8ec] text-slate-900">
      <JsonLd data={schema} />
      <SiteHeader />
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-5 pt-10 sm:pt-14 pb-16">
        <Breadcrumbs trail={[{ name: title }]} />
        <h1 className="mt-6 text-3xl sm:text-4xl font-extrabold tracking-tight">Contact {SITE.name}</h1>
        <p className="mt-4 text-lg text-slate-700 leading-relaxed">
          Found a mistake in an answer, want a question covered, or have a question about the site? Email is the best way to reach us.
        </p>

        <a
          href={`mailto:${SITE.contactEmail}`}
          className="mt-6 inline-flex items-center gap-2 h-12 px-5 rounded-xl bg-yellow-300 border-2 border-[#0b1020] font-extrabold shadow-[3px_3px_0_#0b1020] hover:-translate-y-0.5 transition-transform"
        >
          <Mail className="w-5 h-5" /> {SITE.contactEmail}
        </a>

        <h2 className="mt-12 text-2xl font-extrabold">Reporting a mistake</h2>
        <p className="mt-3 text-slate-700 leading-relaxed">
          Include the link to the question and what you think is wrong. Corrected answers show a new &quot;Last updated&quot; date.
        </p>

        <h2 className="mt-10 text-2xl font-extrabold">Who you are writing to</h2>
        <p className="mt-3 text-slate-700 leading-relaxed">
          {SITE.name} is run by{" "}
          <Link href={authorPath(author.slug)} className="font-semibold text-[#2b4bff] underline underline-offset-2">{author.name}</Link>, {author.role}. You can also find {author.name.split(" ")[0]} on{" "}
          {author.sameAs.map((s, i) => (
            <span key={s.url}>
              {i > 0 && (i === author.sameAs.length - 1 ? " and " : ", ")}
              <a href={s.url} rel="me noopener" target="_blank" className="font-semibold text-[#2b4bff] underline underline-offset-2">{s.label}</a>
            </span>
          ))}
          .
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
