import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { getPostById, updatePostSlides } from "@/lib/db";
import { composeSlide } from "@/lib/image/compositor";
import { renderSlide } from "@/lib/image/render-slide";
import {
  uploadSlideImage,
  uploadSlideBackground,
  readSlideBackground,
  rebuildZip,
} from "@/lib/image/storage";
import { rewriteSlideCopy } from "@/lib/ai/groq";
import { POST_FORMATS, DEFAULT_FORMAT, resolveFormat, isTextTemplate } from "@/types";
import type { PostStructure, FormatSpec } from "@/types";
import type { ComposeOptions } from "@/lib/image/compositor";

function designOpts(
  structure: PostStructure | undefined,
  fmt: FormatSpec,
  index: number,
  total: number
): ComposeOptions {
  return {
    width: fmt.width,
    height: fmt.height,
    template: structure?.template,
    accentColor: structure?.accent_color,
    handle: structure?.handle,
    displayName: structure?.display_name,
    textAmount: structure?.text_amount,
    fontTheme: structure?.font_theme,
    headlineCase: structure?.headline_case,
    textAlign: structure?.text_align,
    slideIndex: index,
    slideTotal: total,
  };
}

export const runtime = "nodejs";
export const maxDuration = 120;

type SlideAction = "recompose" | "reimage" | "rewrite";

const MAX_HEADLINE = 90;
const MAX_BODY = 420;
const MAX_KICKER = 40;

function clean(value: unknown, max: number): string | undefined {
  if (typeof value !== "string") return undefined;
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

/**
 * Edit a single slide of an existing post in place:
 *   • recompose — re-render the text overlay (optionally with edited copy) on the
 *     stored AI background. No new image generation, so it's instant and free.
 *   • reimage   — fetch a fresh AI background (new seed) and composite over it.
 *   • rewrite   — AI rewrites the headline/body (same idea, sharper words), then
 *     re-composites on the stored background. No image-generation call.
 *
 * Either way only this one slide is rewritten — the monthly post quota is untouched.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const post = await getPostById(id);
  if (!post || post.user_id !== userId) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    index?: number;
    action?: SlideAction;
    headline?: string;
    body?: string;
    kicker?: string;
  };

  const index = Number(body.index);
  const action: SlideAction =
    body.action === "reimage" || body.action === "rewrite" ? body.action : "recompose";
  if (!Number.isInteger(index) || index < 0 || index >= post.slides.length) {
    return NextResponse.json({ error: "Invalid slide index" }, { status: 400 });
  }

  const slideNumber = index + 1;
  const structure = post.structure;
  const fmt = POST_FORMATS[resolveFormat(structure?.format)] ?? POST_FORMATS[DEFAULT_FORMAT];

  // Apply any text edits to the target slide.
  const current = post.slides[index];
  const headline = clean(body.headline, MAX_HEADLINE);
  const bodyText = clean(body.body, MAX_BODY);
  const kicker = clean(body.kicker, MAX_KICKER);

  const editedSlide = {
    ...current,
    ...(headline !== undefined ? { headline } : {}),
    ...(bodyText !== undefined ? { body: bodyText } : {}),
    ...(kicker !== undefined ? { kicker } : {}),
  };

  if (!editedSlide.headline?.trim()) {
    return NextResponse.json({ error: "Headline can't be empty" }, { status: 400 });
  }

  try {
    // ── 0. AI rewrite: fresh copy for this slide, same idea sharper words ────
    if (action === "rewrite") {
      const fresh = await rewriteSlideCopy(
        post.topic,
        structure?.tone ?? "",
        current.headline,
        current.body,
        structure?.text_amount ?? "balanced"
      );
      editedSlide.headline = fresh.headline;
      editedSlide.body = fresh.body;
    }

    // ── 1+2. Background + composite, using the post's saved design ──────────
    const total = post.slides.length;
    const textCard = isTextTemplate(structure?.template);
    let stored: Buffer | null = null;
    if (!textCard && action !== "reimage") {
      // Recompose reuses the stored raw background. Card-fallback slides have
      // none and stay cards; older posts without one fetch a fresh image.
      stored = await readSlideBackground(id, slideNumber);
    }
    const keepCard = !textCard && action !== "reimage" && !stored && !!editedSlide.card_style;
    const rendered = keepCard
      ? {
          image: await composeSlide(Buffer.alloc(0), editedSlide, designOpts(structure, fmt, index, total)),
          background: null,
          slide: editedSlide,
        }
      : await renderSlide({
          slide: editedSlide,
          structure: structure ?? ({} as PostStructure),
          fmt,
          index,
          total,
          seed: action === "reimage" ? Math.floor(Math.random() * 1_000_000_000) : slideNumber,
          storedBackground: stored,
        });
    if (rendered.background && rendered.background !== stored) {
      await uploadSlideBackground(id, slideNumber, rendered.background);
    }
    const finalBuf = rendered.image;
    Object.assign(editedSlide, rendered.slide);
    if (!rendered.slide.card_style) delete editedSlide.card_style;
    const imageUrl = await uploadSlideImage(id, slideNumber, finalBuf);

    // ── 3. Persist the updated slide (overwrites file in place) ──────────────
    const nextSlides = [...post.slides];
    nextSlides[index] = { ...editedSlide, image_url: imageUrl };

    // Keep the downloadable ZIP in sync when one exists. Best-effort.
    let zipUrl: string | undefined;
    if (post.zip_url) {
      try {
        zipUrl = await rebuildZip(id, post.num_slides);
      } catch {
        /* leave the old ZIP; not worth failing the edit */
      }
    }

    await updatePostSlides(id, nextSlides, zipUrl);

    return NextResponse.json({
      slide: nextSlides[index],
      // version token lets the client cache-bust the overwritten image file
      version: Date.now(),
    });
  } catch (err) {
    console.error("Slide edit error:", err);
    const message = err instanceof Error ? err.message : "Failed to update slide";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
