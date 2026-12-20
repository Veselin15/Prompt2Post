import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import AdSlot from "@/components/ads/AdSlot";
import MarketingShell, { MarketingCta } from "@/components/landing/MarketingShell";
import { IDEA_NICHES, getIdeaNiche, createHref, STYLE_LABEL, titleCase } from "@/lib/marketing/ideas";
import { getNiche } from "@/lib/marketing/niches";
import { breadcrumbJsonLd, faqJsonLd, SITE_URL } from "@/lib/seo";

export function generateStaticParams() {
  return IDEA_NICHES.map((n) => ({ slug: n.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const niche = getIdeaNiche(slug);
  if (!niche) return {};
  const title = `${niche.ideas.length} Instagram Carousel Ideas for ${titleCase(niche.audience)}`;
  const description = `Ready-to-use carousel and post ideas for ${niche.audience}, each with a hook and slide outline. Open any idea in the free AI generator and get a finished carousel.`;
  return {
    title,
    description,
    alternates: { canonical: `/ideas/${niche.slug}` },
    openGraph: { title, description, url: `/ideas/${niche.slug}`, type: "article" },
  };
}

export default async function IdeasPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const niche = getIdeaNiche(slug);
  if (!niche) notFound();

  const audience = titleCase(niche.audience);
  const landing = getNiche(niche.slug);
  const idx = IDEA_NICHES.findIndex((n) => n.slug === niche.slug);
  const related = [1, 2, 3, 4, 5, 6].map((k) => IDEA_NICHES[(idx + k) % IDEA_NICHES.length]);

  const structuredData = [
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Carousel ideas", path: "/ideas" },
      { name: audience, path: `/ideas/${niche.slug}` },
    ]),
    faqJsonLd(niche.faq.map((f) => ({ question: f.q, answer: f.a }))),
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: `Instagram carousel ideas for ${niche.audience}`,
      itemListElement: niche.ideas.map((idea, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: idea.title,
        url: `${SITE_URL}/ideas/${niche.slug}#idea-${i + 1}`,
      })),
    },
  ];

  return (
    <MarketingShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />

      <section className="max-w-4xl mx-auto px-6 text-center">
        <Link
          href="/ideas"
          className="inline-flex items-center gap-2 text-xs bg-white/[0.04] border border-white/10 px-3 py-1.5 rounded-full mb-6 text-white/60 hover:text-white/85"
        >
          Carousel ideas · {audience}
        </Link>
        <h1 className="text-display font-display mb-6">
          {niche.ideas.length} Instagram carousel ideas for {niche.audience}
        </h1>
        {niche.intro.map((p) => (
          <p key={p.slice(0, 32)} className="text-white/60 text-lg max-w-2xl mx-auto mb-4 leading-relaxed">
            {p}
          </p>
        ))}
      </section>

      <AdSlot className="mt-12 px-6" />

      <section className="max-w-5xl mx-auto px-6 mt-12 grid md:grid-cols-2 gap-4">
        {niche.ideas.map((idea, i) => (
          <article key={idea.title} id={`idea-${i + 1}`} className="panel rounded-2xl p-6 flex flex-col scroll-mt-24">
            <div className="flex items-center justify-between gap-3 mb-3">
              <span className="text-xs font-semibold text-brand-300">Idea {i + 1}</span>
              <span className="text-[11px] text-white/45 bg-white/[0.05] border border-white/10 rounded-full px-2 py-0.5">
                {STYLE_LABEL[idea.style]}
              </span>
            </div>
            <h2 className="font-semibold text-lg leading-snug mb-1.5">{idea.title}</h2>
            <p className="text-white/60 text-sm mb-4">{idea.hook}</p>
            <ol className="space-y-1.5 mb-4 text-sm text-white/70">
              {idea.slides.map((s, k) => (
                <li key={s} className="flex gap-2.5">
                  <span className="text-white/30 tabular-nums w-4 shrink-0">{k + 2}</span>
                  {s}
                </li>
              ))}
            </ol>
            <p className="text-white/40 text-xs leading-relaxed mb-5">{idea.why}</p>
            <Link
              href={createHref(idea)}
              rel="nofollow"
              className="mt-auto inline-flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              Create this carousel
            </Link>
          </article>
        ))}
      </section>

      {landing && (
        <section className="max-w-3xl mx-auto px-6 mt-14 text-center">
          <Link href={`/for/${landing.slug}`} className="text-brand-300 hover:text-brand-200 text-sm inline-flex items-center gap-1.5">
            How Prompt2Post works for {landing.audience}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      )}

      <section className="max-w-3xl mx-auto px-6 mt-16">
        <h2 className="text-2xl sm:text-3xl text-center mb-8">Questions from {niche.audience}</h2>
        <div className="space-y-3">
          {niche.faq.map((item) => (
            <details
              key={item.q}
              className="panel rounded-2xl px-5 py-4 group [&_summary::-webkit-details-marker]:hidden"
            >
              <summary className="flex items-center justify-between cursor-pointer list-none font-semibold text-white/90">
                {item.q}
                <ArrowRight className="w-4 h-4 text-white/40 transition-transform group-open:rotate-90" />
              </summary>
              <p className="text-white/55 text-sm leading-relaxed mt-3">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <MarketingCta
        title="Pick an idea. Get the finished carousel."
        subtitle="Prompt2Post keeps your outline, writes every slide, and designs it in your colors. 3 free posts every month."
      />

      <AdSlot className="mt-16 px-6" />

      <section className="max-w-4xl mx-auto px-6 mt-16 text-center">
        <h2 className="text-sm font-semibold text-white/40 uppercase tracking-wider mb-4">More carousel ideas</h2>
        <div className="flex flex-wrap justify-center gap-2.5">
          {related.map((n) => (
            <Link
              key={n.slug}
              href={`/ideas/${n.slug}`}
              className="text-sm bg-white/[0.04] hover:bg-white/10 border border-white/10 text-white/55 hover:text-white px-4 py-2 rounded-full transition-colors"
            >
              Ideas for {n.audience}
            </Link>
          ))}
          <Link href="/ideas" className="text-sm text-brand-300 hover:text-brand-200 px-4 py-2">
            All {IDEA_NICHES.length} niches →
          </Link>
        </div>
      </section>
    </MarketingShell>
  );
}
