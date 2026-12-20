/**
 * Data for the programmatic "/ideas/{niche}" pages: ready-to-make carousel
 * ideas per audience, each one click from a pre-filled generator. Targets the
 * "instagram carousel ideas for {audience}" / "post ideas for {audience}"
 * searches. Content lives in ideas.json (drafted with AI, then reviewed).
 */

import raw from "./ideas.json";
import type { OverlayTemplate } from "@/types";

export type IdeaStyle = "photo" | Extract<OverlayTemplate, "tweet" | "notebook" | "numbers" | "magazine">;

export interface CarouselIdea {
  title: string;
  hook: string;
  slides: string[];
  style: IdeaStyle;
  why: string;
}

export interface IdeaNiche {
  slug: string;
  audience: string;
  intro: string[];
  ideas: CarouselIdea[];
  faq: { q: string; a: string }[];
}

const STYLES = new Set(["photo", "tweet", "notebook", "numbers", "magazine"]);

export const IDEA_NICHES: IdeaNiche[] = Object.entries(
  raw as Record<string, Omit<IdeaNiche, "slug">>
).map(([slug, n]) => ({
  slug,
  audience: n.audience,
  intro: n.intro.slice(0, 2),
  ideas: n.ideas.slice(0, 12).map((i) => ({
    ...i,
    slides: (i.slides ?? []).slice(0, 6),
    style: (STYLES.has(i.style) ? i.style : "photo") as IdeaStyle,
  })),
  faq: n.faq.slice(0, 3),
}));

export function getIdeaNiche(slug: string): IdeaNiche | undefined {
  return IDEA_NICHES.find((n) => n.slug === slug);
}

export const STYLE_LABEL: Record<IdeaStyle, string> = {
  photo: "AI photo",
  tweet: "Tweet style",
  notebook: "Notebook",
  numbers: "Big numbers",
  magazine: "Magazine",
};

/** Generator link with the idea pre-filled as an outline the writer will follow. */
export function createHref(idea: CarouselIdea): string {
  const outline = [idea.title, ...idea.slides.map((s, i) => `${i + 1}. ${s}`)].join("\n");
  const params = new URLSearchParams({ topic: outline, slides: String(Math.min(10, idea.slides.length + 1)) });
  if (idea.style !== "photo") params.set("template", idea.style);
  return `/dashboard/create?${params.toString()}`;
}

/** Title-cases an audience label for headings ("real estate agents" → "Real Estate Agents"). */
export function titleCase(s: string): string {
  return s.replace(/\b([a-z])/g, (m) => m.toUpperCase()).replace(/\bAnd\b/g, "and");
}
