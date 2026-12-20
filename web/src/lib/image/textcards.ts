/**
 * textcards.ts – the text-first carousel styles (tweet, notebook, big numbers,
 * magazine). Each slide is a fully designed card drawn from vector paths: no AI
 * image, so these generate instantly, cost nothing, and never come out blank
 * when the image provider is down.
 */

import sharp from "sharp";
import type { Font } from "opentype.js";
import type { SlideData, OverlayTemplate } from "@/types";
import { resolveAccent, resolveTemplate } from "@/types";
import { fontFor, getFont } from "./fonts";
import { lineWidth, capHeight, wrap, linePath } from "./textlayout";
import { carouselChrome, type ComposeOptions } from "./compositor";

interface Block {
  font: Font;
  lines: string[];
  size: number;
  lead: number;
}

/**
 * Wraps headline + body to fit `maxW` x `maxH`, shrinking both together from
 * their preferred sizes until the stack fits (wide 16:9 cards need this).
 */
function fitStack(
  head: { font: Font; text: string },
  body: { font: Font; text: string },
  maxW: number,
  maxH: number,
  headPx: number,
  bodyPx: number,
  gap: number,
  maxBodyLines = 7
): { h: Block; b: Block; height: number } {
  for (let k = 1; k >= 0.45; k -= 0.05) {
    const hs = Math.round(headPx * k);
    const bs = Math.max(18, Math.round(bodyPx * Math.max(k, 0.7)));
    const hLines = head.text ? wrap(head.font, head.text, hs, maxW) : [];
    const bLines = body.text ? wrap(body.font, body.text, bs, maxW) : [];
    const h: Block = { font: head.font, lines: hLines, size: hs, lead: Math.round(hs * 1.12) };
    const b: Block = { font: body.font, lines: bLines.slice(0, maxBodyLines), size: bs, lead: Math.round(bs * 1.45) };
    const height = hLines.length * h.lead + (bLines.length ? gap + b.lines.length * b.lead : 0);
    if (height <= maxH && hLines.length <= 6 && bLines.length <= maxBodyLines) return { h, b, height };
  }
  const hs = Math.round(headPx * 0.45);
  const bs = Math.max(18, Math.round(bodyPx * 0.7));
  const h: Block = { font: head.font, lines: wrap(head.font, head.text, hs, maxW).slice(0, 6), size: hs, lead: Math.round(hs * 1.12) };
  const b: Block = { font: body.font, lines: wrap(body.font, body.text, bs, maxW).slice(0, maxBodyLines), size: bs, lead: Math.round(bs * 1.45) };
  return { h, b, height: h.lines.length * h.lead + (b.lines.length ? gap + b.lines.length * b.lead : 0) };
}

function drawLines(block: Block, x: number, top: number, fill: string, opacity = 1): { svg: string; bottom: number } {
  let y = top;
  let svg = "";
  for (const line of block.lines) {
    svg += linePath(block.font, line, x, y + capHeight(block.font, block.size), block.size, fill, opacity);
    y += block.lead;
  }
  return { svg, bottom: y };
}

function initials(name: string): string {
  const clean = name.replace(/^@/, "").trim();
  return (clean[0] ?? "P").toUpperCase();
}

interface CardCtx {
  W: number;
  H: number;
  S: number;
  slide: SlideData;
  accent: string;
  handle: string;
  displayName: string;
  index: number;
  total: number;
  upper: boolean;
}

// ── Tweet ────────────────────────────────────────────────────────────────────
function tweetCard(c: CardCtx): string {
  const { W, H, S, slide, accent } = c;
  const pad = Math.round(W * 0.09);
  const maxW = W - pad * 2;
  const name = c.displayName || c.handle.replace(/^@/, "") || "Creator";
  // No handle set → show just the name, never a placeholder handle.
  const handle = c.handle || "";

  const nameF = fontFor("extrabold", name);
  const handleF = fontFor("semibold", handle);
  const head = fontFor("extrabold", c.upper ? slide.headline.toUpperCase() : slide.headline);
  const body = fontFor("semibold", slide.body ?? "");

  const avatarR = Math.round(46 * S);
  const headerH = avatarR * 2;
  const gapHeader = Math.round(44 * S);
  const gapBody = Math.round(30 * S);
  const avail = H - Math.round(H * 0.2) - headerH - gapHeader;
  const stack = fitStack(head, body, maxW, avail, 86 * S, 48 * S, gapBody);

  const blockH = headerH + gapHeader + stack.height;
  let y = Math.round((H - blockH) / 2);

  let svg = `<rect width="${W}" height="${H}" fill="#ffffff"/>`;
  // Avatar: accent disc with the initial
  const ax = pad + avatarR;
  const ay = y + avatarR;
  svg += `<circle cx="${ax}" cy="${ay}" r="${avatarR}" fill="${accent}"/>`;
  const ini = fontFor("extrabold", initials(name));
  const iniSize = Math.round(avatarR * 1.05);
  const iniW = lineWidth(ini.font, ini.text, iniSize);
  svg += linePath(ini.font, ini.text, ax - iniW / 2, ay + capHeight(ini.font, iniSize) / 2, iniSize, "#ffffff");

  const textX = pad + avatarR * 2 + Math.round(24 * S);
  const nameSize = Math.round(34 * S);
  const handleSize = Math.round(28 * S);
  if (handle) {
    svg += linePath(nameF.font, nameF.text, textX, ay - Math.round(6 * S), nameSize, "#0f1419");
    svg += linePath(handleF.font, handleF.text, textX, ay + Math.round(36 * S), handleSize, "#536471");
  } else {
    svg += linePath(nameF.font, nameF.text, textX, ay + capHeight(nameF.font, nameSize) / 2, nameSize, "#0f1419");
  }

  y += headerH + gapHeader;
  const h = drawLines(stack.h, pad, y, "#0f1419");
  svg += h.svg;
  if (stack.b.lines.length) {
    const b = drawLines(stack.b, pad, h.bottom + gapBody - stack.h.lead + stack.h.size, "#0f1419", 0.86);
    svg += b.svg;
  }
  svg += carouselChrome(W, H, c.index, c.total, accent, "light");
  return svg;
}

// ── Notebook ─────────────────────────────────────────────────────────────────
function notebookCard(c: CardCtx): string {
  const { W, H, S, slide, accent } = c;
  const lineGap = Math.round(56 * S);
  const marginX = Math.round(W * 0.13);
  const pad = marginX + Math.round(34 * S);
  const maxW = W - pad - Math.round(W * 0.08);

  let svg = `<rect width="${W}" height="${H}" fill="#fbf8f1"/>`;
  for (let y = Math.round(H * 0.12); y < H - Math.round(20 * S); y += lineGap) {
    svg += `<rect x="0" y="${y}" width="${W}" height="${Math.max(1, Math.round(2 * S))}" fill="#b9cde6" opacity="0.55"/>`;
  }
  svg += `<rect x="${marginX}" y="0" width="${Math.max(2, Math.round(3 * S))}" height="${H}" fill="#e88b8b" opacity="0.8"/>`;
  // Binder holes
  for (const f of [0.2, 0.5, 0.8]) {
    svg += `<circle cx="${Math.round(marginX / 2)}" cy="${Math.round(H * f)}" r="${Math.round(16 * S)}" fill="#e7e1d4"/>`;
  }

  const kicker = fontFor("semibold", (slide.kicker ?? "").toUpperCase());
  const head = fontFor("extrabold", c.upper ? slide.headline.toUpperCase() : slide.headline);
  const body = fontFor("semibold", slide.body ?? "");
  const gapBody = Math.round(34 * S);
  const kSize = Math.round(26 * S);
  const kH = kicker.text ? Math.round(kSize * 0.8) + Math.round(26 * S) : 0;
  const avail = H - Math.round(H * 0.22) - kH;
  const stack = fitStack(head, body, maxW, avail, 78 * S, 38 * S, gapBody);

  let y = Math.round((H - (kH + stack.height)) / 2);
  if (kicker.text) {
    svg += linePath(kicker.font, kicker.text, pad, y + Math.round(kSize * 0.8), kSize, accent, 1, 3 * S);
    y += kH;
  }
  // Highlighter strokes behind each headline line
  for (let i = 0; i < stack.h.lines.length; i++) {
    const w = lineWidth(stack.h.font, stack.h.lines[i], stack.h.size);
    const top = y + i * stack.h.lead + stack.h.size * 0.34;
    svg += `<rect x="${pad - Math.round(10 * S)}" y="${Math.round(top)}" width="${Math.round(w + 20 * S)}" height="${Math.round(stack.h.size * 0.5)}" rx="${Math.round(8 * S)}" fill="${accent}" opacity="0.32"/>`;
  }
  const h = drawLines(stack.h, pad, y, "#1d1b26");
  svg += h.svg;
  if (stack.b.lines.length) {
    svg += drawLines(stack.b, pad, h.bottom + gapBody - stack.h.lead + stack.h.size, "#3b3847").svg;
  }
  if (c.handle) {
    const hf = fontFor("semibold", c.handle);
    svg += linePath(hf.font, hf.text, pad, H - Math.round(H * 0.045), Math.round(24 * S), "#8a8577");
  }
  svg += carouselChrome(W, H, c.index, c.total, accent, "light");
  return svg;
}

// ── Big numbers ──────────────────────────────────────────────────────────────
function numbersCard(c: CardCtx): string {
  const { W, H, S, slide, accent } = c;
  const pad = Math.round(W * 0.085);
  const maxW = W - pad * 2;
  let svg =
    `<defs><radialGradient id="glow" cx="85%" cy="10%" r="75%">` +
    `<stop offset="0%" stop-color="${accent}" stop-opacity="0.35"/>` +
    `<stop offset="100%" stop-color="${accent}" stop-opacity="0"/></radialGradient></defs>` +
    `<rect width="${W}" height="${H}" fill="#0d0c14"/><rect width="${W}" height="${H}" fill="url(#glow)"/>`;

  const isCover = c.index === 0 && c.total > 1;
  const head = fontFor("extrabold", c.upper ? slide.headline.toUpperCase() : slide.headline);
  const body = fontFor("semibold", slide.body ?? "");
  const gapBody = Math.round(30 * S);

  // Number: the slide's step (cover slide shows the count instead)
  const EB = getFont("extrabold");
  // The cover is the title card: no step number, just a bigger headline
  const numText = isCover ? "" : String(c.index).padStart(2, "0");
  const numSize = Math.round(Math.min(H * 0.3, 300 * S));
  const numH = numText ? Math.round(capHeight(EB, numSize) * 1.02) : 0;
  const gapNum = Math.round(40 * S);
  const avail = H - Math.round(H * 0.2) - numH - gapNum;
  const stack = fitStack(head, body, maxW, avail, (isCover ? 92 : 72) * S, 36 * S, gapBody);

  let y = Math.round((H - (numH + gapNum + stack.height)) / 2);
  if (numText) svg += linePath(EB, numText, pad - Math.round(6 * S), y + numH, numSize, accent);
  y += numH + gapNum;
  svg += `<rect x="${pad}" y="${y - Math.round(gapNum / 2)}" width="${Math.round(90 * S)}" height="${Math.max(3, Math.round(6 * S))}" rx="${Math.round(3 * S)}" fill="#ffffff" opacity="0.85"/>`;
  const h = drawLines(stack.h, pad, y + Math.round(6 * S), "#ffffff");
  svg += h.svg;
  if (stack.b.lines.length) {
    svg += drawLines(stack.b, pad, h.bottom + gapBody - stack.h.lead + stack.h.size, "#c9c6d8").svg;
  }
  if (c.handle) {
    const hf = fontFor("semibold", c.handle);
    svg += linePath(hf.font, hf.text, pad, H - Math.round(H * 0.045), Math.round(24 * S), "#ffffff", 0.6);
  }
  svg += carouselChrome(W, H, c.index, c.total, accent, "dark");
  return svg;
}

// ── Magazine ─────────────────────────────────────────────────────────────────
function magazineCard(c: CardCtx): string {
  const { W, H, S, slide, accent } = c;
  const pad = Math.round(W * 0.09);
  const maxW = W - pad * 2;
  let svg = `<rect width="${W}" height="${H}" fill="#f3eee4"/>`;

  // Masthead rule + section label
  const SB = getFont("semibold");
  const topY = Math.round(H * 0.075);
  const labelSize = Math.round(22 * S);
  const kicker = fontFor("semibold", ((slide.kicker ?? "") || (c.index === 0 ? "FEATURE" : "")).toUpperCase());
  svg += `<rect x="${pad}" y="${topY}" width="${maxW}" height="${Math.max(2, Math.round(3 * S))}" fill="#1b1a17"/>`;
  if (kicker.text) {
    svg += linePath(kicker.font, kicker.text, pad, topY + Math.round(42 * S), labelSize, accent, 1, 4 * S);
  }

  const head = fontFor("serif", slide.headline);
  const body = fontFor("semibold", slide.body ?? "");
  const gapBody = Math.round(36 * S);
  const avail = H - Math.round(H * 0.3);
  const stack = fitStack(head, body, maxW, avail, (c.index === 0 ? 104 : 84) * S, 34 * S, gapBody);

  let y = Math.max(topY + Math.round(80 * S), Math.round((H - stack.height) / 2));
  const h = drawLines(stack.h, pad, y, "#1b1a17");
  svg += h.svg;
  y = h.bottom;
  if (stack.b.lines.length) {
    const ruleY = y + gapBody / 2 - stack.h.lead + stack.h.size;
    svg += `<rect x="${pad}" y="${Math.round(ruleY)}" width="${Math.round(70 * S)}" height="${Math.max(2, Math.round(4 * S))}" fill="${accent}"/>`;
    svg += drawLines(stack.b, pad, y + gapBody - stack.h.lead + stack.h.size, "#3d3a33").svg;
  }

  // Footer: handle left, folio right
  const footY = H - Math.round(H * 0.05);
  svg += `<rect x="${pad}" y="${footY - Math.round(40 * S)}" width="${maxW}" height="1" fill="#1b1a17" opacity="0.35"/>`;
  if (c.handle) {
    const hf = fontFor("semibold", c.handle);
    svg += linePath(hf.font, hf.text, pad, footY, labelSize, "#1b1a17", 0.7);
  }
  if (c.total > 1) {
    const folio = `${String(c.index + 1).padStart(2, "0")} / ${String(c.total).padStart(2, "0")}`;
    svg += linePath(SB, folio, W - pad - lineWidth(SB, folio, labelSize), footY, labelSize, "#1b1a17", 0.7);
  }
  return svg;
}

const CARDS: Partial<Record<OverlayTemplate, (c: CardCtx) => string>> = {
  tweet: tweetCard,
  notebook: notebookCard,
  numbers: numbersCard,
  magazine: magazineCard,
};

export async function composeTextCard(slide: SlideData, opts: ComposeOptions): Promise<Buffer> {
  const W = opts.width;
  const H = opts.height;
  const template = resolveTemplate(opts.template);
  const draw = CARDS[template] ?? tweetCard;
  const inner = draw({
    W,
    H,
    S: W / 1080,
    slide: { ...slide, headline: slide.headline ?? "", body: slide.body ?? "" },
    accent: resolveAccent(opts.accentColor),
    handle: opts.handle ?? "",
    displayName: opts.displayName ?? "",
    index: opts.slideIndex ?? -1,
    total: opts.slideTotal ?? 0,
    upper: opts.headlineCase === "upper",
  });
  const svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
  return sharp(Buffer.from(svg)).jpeg({ quality: 93, progressive: true, mozjpeg: true }).toBuffer();
}
