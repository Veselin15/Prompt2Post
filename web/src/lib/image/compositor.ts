/**
 * compositor.ts – Instagram-grade text compositing with Sharp.
 *
 * Text is rendered to vector paths from the bundled fonts (Poppins + DM Serif),
 * so output is identical on every platform with no system-font dependency.
 * Supports: four overlay templates, any aspect ratio, accent colour, optional
 * @handle watermark, plus per-post "look" controls — font
 * theme (modern/editorial), headline case, text alignment, and text amount.
 */

import sharp from "sharp";
import type {
  SlideData,
  OverlayTemplate,
  TextAmount,
  FontTheme,
  HeadlineCase,
  TextAlign,
} from "@/types";
import {
  resolveAccent,
  resolveTemplate,
  resolveTextAmount,
  resolveFontTheme,
  resolveHeadlineCase,
  resolveTextAlign,
} from "@/types";
import { getFont, fontsAvailable, fontFor } from "./fonts";
import { lineWidth, capHeight, wrap, fit, linePath } from "./textlayout";
import { isTextTemplate } from "@/types";
import { composeTextCard } from "./textcards";

export interface ComposeOptions {
  width: number;
  height: number;
  template?: OverlayTemplate;
  accentColor?: string;
  handle?: string;
  textAmount?: TextAmount;
  fontTheme?: FontTheme;
  headlineCase?: HeadlineCase;
  textAlign?: TextAlign;
  /** 0-based position in the carousel and its length: adds "2/5" + a swipe arrow. */
  slideIndex?: number;
  slideTotal?: number;
  /** Name on tweet-style cards. */
  displayName?: string;
}

interface RenderInput {
  W: number;
  H: number;
  headline: string;
  body: string;
  kicker: string;
  position: "top" | "center" | "bottom";
  textSize: "small" | "medium" | "large";
  template: OverlayTemplate;
  accent: string;
  handle: string;
  textAmount: TextAmount;
  fontTheme: FontTheme;
  headlineCase: HeadlineCase;
  textAlign: TextAlign;
  slideIndex: number;
  slideTotal: number;
  highlight: string;
}

const BODY_MAX_LINES: Record<TextAmount, number> = { minimal: 0, balanced: 3, detailed: 6 };
/** Body font size (px at 1080 px width) per text-amount tier. Phone-readable:
 *  most strong carousels keep body copy at 32-36 px on a 1080 canvas. */
const BODY_FONT_PX:  Record<TextAmount, number> = { minimal: 0, balanced: 36, detailed: 34 };
/** Smallest the body may shrink to so all of it fits instead of being cut. */
const BODY_MIN_PX = 27;

/** Lower-case word without punctuation, for matching the highlight word. */
const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}$%]/gu, "");

function renderOverlay(input: RenderInput): string {
  const {
    W, H, headline, body, kicker, position, textSize, template, accent, handle,
    textAmount, fontTheme, headlineCase, textAlign, slideIndex, slideTotal, highlight,
  } = input;
  const highlightWords = new Set(highlight.split(/\s+/).map(norm).filter(Boolean));

  // Each text block gets a face that has its glyphs (Cyrillic, CJK...) and
  // loses emoji, which no bundled font can draw.
  const rawHeadline = headlineCase === "upper" ? headline.toUpperCase() : headline;
  const head = fontFor(fontTheme === "editorial" ? "serif" : "extrabold", rawHeadline);
  const bodyFont = fontFor("semibold", body);
  const kick = fontFor("semibold", kicker.toUpperCase());
  const HF = head.font;
  const SB = bodyFont.font;

  const isQuote = template === "quote";
  const align: TextAlign = isQuote ? "center" : textAlign;

  const scale = W / 1080;
  const padX = Math.round(W * 0.07);
  const maxW = W - padX * 2;
  const cx = W / 2;
  const leftX = padX;

  // Kicker sits in a solid accent pill so it reads on any photo.
  const kSize = Math.round(24 * scale);
  const kTrack = 3 * scale;
  const kPadX = Math.round(18 * scale);
  const kPillH = Math.round(48 * scale);
  const kCapH = kPillH;
  // Body font size and line-height scale with the chosen text-amount tier
  const bodyPx  = BODY_FONT_PX[textAmount] || 30;
  const bodyMax = Math.round(bodyPx * scale);
  const handleSize = Math.round(26 * scale);
  const barW = Math.round(72 * scale);
  const barH = Math.round(7 * scale);

  const showBar = template === "classic" || template === "minimal";

  // Aligned line emitter (with optional soft shadow).
  const emit = (
    font: ReturnType<typeof getFont>,
    text: string,
    size: number,
    baseline: number,
    fill: string,
    opts: { shadow?: number; opacity?: number; tracking?: number } = {}
  ): string => {
    const { shadow = 0, opacity = 1, tracking = 0 } = opts;
    const w = lineWidth(font, text, size, tracking);
    const x = align === "left" ? leftX : cx - w / 2;
    let out = "";
    if (shadow) out += linePath(font, text, x + shadow, baseline + shadow, size, "#000", 0.45, tracking);
    out += linePath(font, text, x, baseline, size, fill, opacity, tracking);
    return out;
  };

  // Headline (auto-fit). text_size nudges the upper bound; editorial serif runs a touch larger.
  const headlineText = head.text;
  const capBoost = (textSize === "large" ? 8 : textSize === "small" ? -10 : 0) + (fontTheme === "editorial" ? 6 : 0);
  const hMaxLines = position === "center" || isQuote ? 4 : 3;
  const hCap = (isQuote ? 88 : 96) + capBoost;
  const { lines: hLines, size: hSize } = fit(
    HF, headlineText, Math.round(hCap * scale), Math.round(46 * scale), maxW, hMaxLines
  );
  const hLead = Math.round(hSize * 1.07);
  const hCapH = capHeight(HF, hSize);

  const maxBody = BODY_MAX_LINES[textAmount];
  // Shrink the body until all of it fits — never cut a sentence off mid-way.
  let bodySize = bodyMax;
  let bodyLines: string[] = [];
  if (bodyFont.text && maxBody > 0) {
    const minSize = Math.round(BODY_MIN_PX * scale);
    bodyLines = wrap(SB, bodyFont.text, bodySize, maxW);
    while (bodyLines.length > maxBody && bodySize > minSize) {
      bodySize -= Math.max(1, Math.round(scale));
      bodyLines = wrap(SB, bodyFont.text, bodySize, maxW);
    }
    if (bodyLines.length > maxBody) {
      // Still too long at the minimum size: end on a clean word with an ellipsis.
      bodyLines = bodyLines.slice(0, maxBody);
      let last = bodyLines[maxBody - 1].replace(/[\s,;:.\-–—]+$/, "");
      while (lineWidth(SB, last + "…", bodySize) > maxW && last.includes(" ")) last = last.slice(0, last.lastIndexOf(" "));
      bodyLines[maxBody - 1] = last + "…";
    }
  }
  const bodyLead = Math.round(bodySize * (bodyLines.length > 3 ? 1.3 : 1.36));

  const kickerText = kick.text;
  const gapKicker = kickerText ? Math.round(24 * scale) : 0;
  const gapBar    = showBar ? Math.round(26 * scale) : 0;
  // Slightly more breathing room before the body when there's more of it
  const gapBody   = bodyLines.length ? Math.round((textAmount === "detailed" ? 28 : 24) * scale) : 0;
  const quoteMarkH = isQuote ? Math.round(110 * scale) : 0;
  const gapQuote = isQuote ? Math.round(10 * scale) : 0;

  const blockH =
    quoteMarkH + gapQuote +
    (kickerText ? kCapH + gapKicker : 0) +
    hLines.length * hLead +
    (showBar ? gapBar + barH : 0) +
    (bodyLines.length ? gapBody + bodyLines.length * bodyLead : 0);

  const handleReserve = handle ? Math.round(H * 0.05) : 0;
  let topY: number;
  if (position === "top") topY = Math.round(H * 0.085);
  else if (position === "center") topY = Math.round((H - blockH) / 2);
  // Bottom text clears the swipe arrow / progress bar zone.
  else topY = H - Math.round(H * 0.105) - handleReserve - blockH;

  // ── Backing treatment ──────────────────────────────────────────────────
  // Strong enough that white text passes contrast on bright photos too.
  const scrimDepth = textAmount === "detailed" ? 0.88 : 0.8;
  const scrimPad   = textAmount === "detailed" ? Math.round(260 * scale) : Math.round(220 * scale);

  const defs: string[] = [];
  let backing = "";
  if (template === "classic" || isQuote) {
    const bandTop = Math.max(0, topY - Math.round(60 * scale));
    if (position === "center" || isQuote) {
      const centerOpacity = textAmount === "detailed" ? 0.7 : 0.6;
      const bandH = Math.min(H, topY + blockH + Math.round(80 * scale)) - bandTop;
      defs.push(`<linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#000" stop-opacity="0"/>
        <stop offset="18%" stop-color="#000" stop-opacity="${centerOpacity}"/>
        <stop offset="82%" stop-color="#000" stop-opacity="${centerOpacity}"/>
        <stop offset="100%" stop-color="#000" stop-opacity="0"/></linearGradient>`);
      backing = `<rect x="0" y="${bandTop}" width="${W}" height="${bandH}" fill="url(#g)"/>`;
    } else if (position === "top") {
      defs.push(`<linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#000" stop-opacity="0.8"/>
        <stop offset="100%" stop-color="#000" stop-opacity="0"/></linearGradient>`);
      backing = `<rect x="0" y="0" width="${W}" height="${topY + blockH + Math.round(80 * scale)}" fill="url(#g)"/>`;
    } else {
      defs.push(`<linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#000" stop-opacity="0"/>
        <stop offset="45%" stop-color="#000" stop-opacity="${(scrimDepth * 0.75).toFixed(2)}"/>
        <stop offset="100%" stop-color="#000" stop-opacity="${scrimDepth}"/></linearGradient>`);
      const y0 = Math.max(0, bandTop - scrimPad);
      backing = `<rect x="0" y="${y0}" width="${W}" height="${H - y0}" fill="url(#g)"/>`;
    }
  } else if (template === "banner") {
    const cardPad = Math.round(46 * scale);
    const cardX = Math.round(W * 0.05);
    const cardY = topY - cardPad;
    const cardW = W - cardX * 2;
    const cardH = blockH + cardPad * 2;
    const r = Math.round(28 * scale);
    backing =
      `<rect x="${cardX}" y="${cardY}" width="${cardW}" height="${cardH}" rx="${r}" fill="#0b0a14" opacity="0.86"/>` +
      `<rect x="${cardX}" y="${cardY}" width="${Math.round(10 * scale)}" height="${cardH}" rx="${Math.round(5 * scale)}" fill="${accent}"/>`;
  } else {
    // minimal – soft vignette only, legibility comes from text shadows
    defs.push(`<linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#000" stop-opacity="${position === "top" ? 0.38 : 0}"/>
      <stop offset="100%" stop-color="#000" stop-opacity="${position === "top" ? 0 : 0.38}"/></linearGradient>`);
    backing = `<rect x="0" y="0" width="${W}" height="${H}" fill="url(#g)"/>`;
  }

  // ── Text ───────────────────────────────────────────────────────────────
  const els: string[] = [];
  let y = topY;
  const headlineShadow = template === "minimal" ? Math.round(4 * scale) : Math.round(3 * scale);

  if (isQuote) {
    const qSize = Math.round(150 * scale);
    const qW = lineWidth(HF, "“", qSize);
    els.push(linePath(HF, "“", cx - qW / 2, y + capHeight(HF, qSize), qSize, accent, 0.9));
    y += quoteMarkH + gapQuote;
  }

  if (kickerText) {
    const tw = lineWidth(kick.font, kickerText, kSize, kTrack);
    const pw = Math.round(tw + kPadX * 2);
    const px = align === "left" ? leftX : cx - pw / 2;
    els.push(`<rect x="${px}" y="${y}" width="${pw}" height="${kPillH}" rx="${kPillH / 2}" fill="${accent}"/>`);
    els.push(linePath(kick.font, kickerText, px + kPadX, y + kPillH / 2 + capHeight(kick.font, kSize) / 2, kSize, "#ffffff", 1, kTrack));
    y += kCapH + gapKicker;
  }

  for (const line of hLines) {
    const words = line.split(" ");
    const hasHi = highlightWords.size > 0 && words.some((w) => highlightWords.has(norm(w)));
    if (!hasHi) {
      els.push(emit(HF, line, hSize, y + hCapH, "#ffffff", { shadow: headlineShadow }));
    } else {
      // Word by word, so the key word can take the accent colour.
      const space = lineWidth(HF, " ", hSize);
      let x = align === "left" ? leftX : cx - lineWidth(HF, line, hSize) / 2;
      for (const w of words) {
        const ww = lineWidth(HF, w, hSize);
        els.push(linePath(HF, w, x + headlineShadow, y + hCapH + headlineShadow, hSize, "#000", 0.45));
        if (highlightWords.has(norm(w))) {
          // Colour the word itself; trailing punctuation ("Silence,") stays white.
          const m = w.match(/^(.*?)([.,!?;:…]*)$/) ?? [w, w, ""];
          els.push(linePath(HF, m[1], x, y + hCapH, hSize, accent));
          if (m[2]) els.push(linePath(HF, m[2], x + lineWidth(HF, m[1], hSize), y + hCapH, hSize, "#ffffff"));
        } else {
          els.push(linePath(HF, w, x, y + hCapH, hSize, "#ffffff"));
        }
        x += ww + space;
      }
    }
    y += hLead;
  }

  if (showBar) {
    y += gapBar;
    const bx = align === "left" ? leftX : cx - barW / 2;
    els.push(`<rect x="${bx}" y="${y}" width="${barW}" height="${barH}" rx="${barH / 2}" fill="${accent}"/>`);
    y += barH;
  }

  if (bodyLines.length) {
    y += gapBody;
    for (const line of bodyLines) {
      els.push(emit(SB, line, bodySize, y + capHeight(SB, bodySize), "#ffffff", {
        opacity: 0.95,
        shadow: Math.round(2.5 * scale),
      }));
      y += bodyLead;
    }
  }

  if (handle) {
    const h = fontFor("semibold", handle);
    els.push(emit(h.font, h.text, handleSize, H - Math.round(H * 0.045), "#ffffff", {
      opacity: 0.75,
      tracking: 1 * scale,
    }));
  }

  els.push(carouselChrome(W, H, slideIndex, slideTotal, accent, "dark"));

  return `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>${defs.join("")}</defs>
    ${backing}
    ${els.join("\n")}
  </svg>`;
}

/**
 * Carousel navigation cues: a "2/5" counter top-right on every slide and a
 * swipe arrow bottom-right on all but the last — the cue that gets people to
 * swipe. Empty for single posts.
 */
export function carouselChrome(
  W: number,
  H: number,
  index: number,
  total: number,
  accent: string,
  surface: "dark" | "light"
): string {
  if (total <= 1 || index < 0) return "";
  const scale = W / 1080;
  const SB = getFont("semibold");
  const label = `${index + 1}/${total}`;
  const size = Math.round(24 * scale);
  const padX = Math.round(16 * scale);
  const pillH = Math.round(44 * scale);
  const textW = lineWidth(SB, label, size);
  const pillW = Math.round(textW + padX * 2);
  const x = W - Math.round(W * 0.045) - pillW;
  const y = Math.round(H * 0.035);
  const bg = surface === "dark" ? "#000000" : "#111111";
  const bgOpacity = surface === "dark" ? 0.38 : 0.07;
  const fg = surface === "dark" ? "#ffffff" : "#222222";
  let out =
    `<rect x="${x}" y="${y}" width="${pillW}" height="${pillH}" rx="${pillH / 2}" fill="${bg}" opacity="${bgOpacity}"/>` +
    linePath(SB, label, x + padX, y + pillH / 2 + capHeight(SB, size) / 2, size, fg, 0.9);

  // Progress bar along the bottom edge: shows how far into the carousel you are.
  const barH = Math.max(4, Math.round(7 * scale));
  const fillW = Math.round((W * (index + 1)) / total);
  out +=
    `<rect x="0" y="${H - barH}" width="${W}" height="${barH}" fill="${surface === "dark" ? "#ffffff" : "#000000"}" opacity="${surface === "dark" ? 0.18 : 0.08}"/>` +
    `<rect x="0" y="${H - barH}" width="${fillW}" height="${barH}" fill="${accent}"/>`;

  if (index < total - 1) {
    const r = Math.round(30 * scale);
    const cx = W - Math.round(W * 0.045) - r;
    const cy = H - Math.round(H * 0.045) - r;
    if (index === 0) {
      // Cover: say it out loud — "Swipe" next to the arrow lifts swipe-through.
      const sSize = Math.round(26 * scale);
      const sw0 = lineWidth(SB, "Swipe", sSize);
      out += linePath(SB, "Swipe", cx - r - Math.round(14 * scale) - sw0, cy + capHeight(SB, sSize) / 2, sSize, fg, 0.92);
    }
    const a = Math.round(9 * scale);
    const sw = Math.max(2, Math.round(4 * scale));
    out +=
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${accent}" opacity="0.92"/>` +
      `<path d="M ${cx - a} ${cy} L ${cx + a} ${cy} M ${cx + a * 0.15} ${cy - a * 0.85} L ${cx + a} ${cy} L ${cx + a * 0.15} ${cy + a * 0.85}" ` +
      `stroke="#ffffff" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  }
  return out;
}

/** Last-resort overlay if the bundled fonts can't be loaded — keeps generation alive. */
function fallbackOverlay(input: RenderInput): string {
  const { W, H, headline, accent } = input;
  const fs = Math.round(W * 0.07);
  return `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000" stop-opacity="0.85"/></linearGradient></defs>
    <rect x="0" y="${H - Math.round(H * 0.4)}" width="${W}" height="${Math.round(H * 0.4)}" fill="url(#g)"/>
    <text x="${W / 2}" y="${H - Math.round(H * 0.12)}" text-anchor="middle" font-family="Arial, sans-serif"
      font-size="${fs}" font-weight="bold" fill="#fff">${escapeXml(headline)}</text>
    <rect x="${W / 2 - 36}" y="${H - Math.round(H * 0.09)}" width="72" height="7" rx="3" fill="${accent}"/>
  </svg>`;
}

export async function composeSlide(
  rawBuffer: Buffer,
  slide: SlideData,
  opts: ComposeOptions
): Promise<Buffer> {
  const W = opts.width;
  const H = opts.height;

  // Text-first styles are whole designed cards, not an overlay on a photo
  if (isTextTemplate(opts.template)) {
    return composeTextCard(slide, opts);
  }
  if (slide.card_style && isTextTemplate(slide.card_style)) {
    return composeTextCard(slide, { ...opts, template: slide.card_style });
  }

  const input: RenderInput = {
    W,
    H,
    headline: slide.headline ?? "",
    body: slide.body ?? "",
    kicker: (slide.kicker ?? "").trim(),
    position: slide.text_position ?? "bottom",
    textSize: slide.text_size ?? "medium",
    template: resolveTemplate(opts.template),
    accent: resolveAccent(opts.accentColor),
    handle: opts.handle ?? "",
    textAmount: resolveTextAmount(opts.textAmount),
    fontTheme: resolveFontTheme(opts.fontTheme),
    headlineCase: resolveHeadlineCase(opts.headlineCase),
    textAlign: resolveTextAlign(opts.textAlign),
    slideIndex: opts.slideIndex ?? -1,
    slideTotal: opts.slideTotal ?? 0,
    highlight: (slide.highlight ?? "").trim(),
  };

  const overlaySvg = fontsAvailable() ? renderOverlay(input) : fallbackOverlay(input);

  const result = await sharp(rawBuffer)
    .resize(W, H, { fit: "cover", position: "centre" })
    .composite([{ input: Buffer.from(overlaySvg), blend: "over" }])
    .jpeg({ quality: 93, progressive: true, mozjpeg: true })
    .toBuffer();

  if (result.byteLength < 30_000) {
    console.warn(
      `[compositor] Slide output is suspiciously small: ${result.byteLength} bytes at ${W}×${H}px. The source image may have been a placeholder.`
    );
  }

  return result;
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
