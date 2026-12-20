/**
 * render-slide.ts – one place that turns a written slide into its final image,
 * shared by full generation, the free demo and per-slide edits.
 *
 *   text-card style  → designed card, no background image at all
 *   own photo        → the user's upload as the background
 *   otherwise        → AI image (Pollinations → Cloudflare); if neither
 *                      produced one, the slide becomes a designed text card
 *                      rather than text over a bare gradient
 */

import sharp from "sharp";
import type { SlideData, PostStructure, FormatSpec } from "@/types";
import { isTextTemplate } from "@/types";
import { fetchImage, genDimensions } from "./pollinations";
import { composeSlide } from "./compositor";

export interface RenderedSlide {
  /** Final composited JPEG. */
  image: Buffer;
  /** Raw background worth storing for later re-composites (null for text cards). */
  background: Buffer | null;
  /** Slide fields to persist alongside the copy. */
  slide: SlideData;
}

/** Decodes a `data:image/...;base64,` upload, normalised to a JPEG. Null if unusable. */
export async function decodePhoto(dataUrl: unknown): Promise<Buffer | null> {
  if (typeof dataUrl !== "string") return null;
  const m = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!m) return null;
  const raw = Buffer.from(m[2], "base64");
  if (raw.byteLength < 2_000 || raw.byteLength > 8 * 1024 * 1024) return null;
  try {
    const meta = await sharp(raw).metadata();
    if (!meta.width || !meta.height || meta.width < 200 || meta.height < 200) return null;
    // Bake in EXIF rotation and cap the size; the compositor crops to format.
    return await sharp(raw).rotate().resize(2048, 2048, { fit: "inside", withoutEnlargement: true }).jpeg({ quality: 92 }).toBuffer();
  } catch {
    return null;
  }
}

export async function renderSlide(opts: {
  slide: SlideData;
  structure: PostStructure;
  fmt: FormatSpec;
  /** 0-based position and the carousel's displayed length (incl. outro). */
  index: number;
  total: number;
  seed: number;
  ownPhoto?: Buffer | null;
  /** Reuse a stored background instead of fetching a new one. */
  storedBackground?: Buffer | null;
}): Promise<RenderedSlide> {
  const { structure, fmt, index, total } = opts;
  let slide: SlideData = { ...opts.slide };
  const compose = {
    width: fmt.width,
    height: fmt.height,
    template: structure.template,
    accentColor: structure.accent_color,
    handle: structure.handle,
    displayName: structure.display_name,
    textAmount: structure.text_amount,
    fontTheme: structure.font_theme,
    headlineCase: structure.headline_case,
    textAlign: structure.text_align,
    slideIndex: index,
    slideTotal: total,
  };

  if (isTextTemplate(structure.template)) {
    delete slide.card_style;
    const image = await composeSlide(Buffer.alloc(0), slide, compose);
    return { image, background: null, slide };
  }

  let background: Buffer | null = null;
  if (opts.ownPhoto) {
    background = opts.ownPhoto;
    slide = { ...slide, own_photo: true };
    delete slide.card_style;
  } else if (opts.storedBackground) {
    background = opts.storedBackground;
  } else {
    const dims = genDimensions(fmt.width, fmt.height);
    const got = await fetchImage(
      slide.image_prompt,
      { style: structure.style, colorMood: structure.color_mood, width: dims.width, height: dims.height, stockQuery: slide.photo_query },
      opts.seed
    );
    if (got.source === "placeholder") {
      // No image provider available: a designed card beats text on a flat gradient.
      slide = { ...slide, card_style: "numbers" };
      const image = await composeSlide(Buffer.alloc(0), slide, compose);
      return { image, background: null, slide };
    }
    background = got.buffer;
    delete slide.card_style;
  }

  const image = await composeSlide(background, slide, compose);
  return { image, background, slide };
}
