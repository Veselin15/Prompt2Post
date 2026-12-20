import type { Metadata } from "next";
import Link from "next/link";
import MarketingShell, { MarketingCta } from "@/components/landing/MarketingShell";
import { IDEA_NICHES } from "@/lib/marketing/ideas";
import { breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Instagram Carousel Ideas for Every Niche",
  description: `Ready-to-use Instagram carousel ideas for ${IDEA_NICHES.length} niches, from fitness coaches to florists. Each idea has a hook and slide outline you can turn into a finished carousel free.`,
  alternates: { canonical: "/ideas" },
};

export default function IdeasIndex() {
  return (
    <MarketingShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Carousel ideas", path: "/ideas" }])),
        }}
      />
      <section className="max-w-4xl mx-auto px-6 text-center">
        <h1 className="text-display font-display mb-6">Instagram carousel ideas for every niche</h1>
        <p className="text-white/60 text-lg max-w-2xl mx-auto leading-relaxed">
          Pick your field and get twelve carousel ideas, each with a hook, a slide-by-slide outline and the
          visual style that suits it. One click opens the idea in the generator, ready to make.
        </p>
      </section>
      <section className="max-w-5xl mx-auto px-6 mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {IDEA_NICHES.map((n) => (
          <Link
            key={n.slug}
            href={`/ideas/${n.slug}`}
            className="panel hover-lift rounded-2xl px-5 py-4 flex flex-col gap-1"
          >
            <span className="font-semibold">Carousel ideas for {n.audience}</span>
            <span className="text-white/45 text-xs line-clamp-1">e.g. {n.ideas[0]?.title}</span>
          </Link>
        ))}
      </section>
      <MarketingCta
        title="Have your own idea?"
        subtitle="Type a topic or paste your outline. Prompt2Post writes and designs the whole carousel."
      />
    </MarketingShell>
  );
}
