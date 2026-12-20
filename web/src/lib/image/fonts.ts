/**
 * fonts.ts – loads the bundled fonts with opentype.js so text can be rendered
 * as vector paths (see textlayout.ts). Vectorising means the output is
 * identical on every OS with no system-font or fontconfig dependency.
 *
 * Poppins / DM Serif only cover Latin (+ Devanagari), so text in Bulgarian,
 * Japanese or Korean falls back to a Noto face that has the glyphs, and
 * characters no bundled font can draw (emoji) are removed instead of
 * rendering as empty boxes.
 */

import { readFileSync } from "fs";
import path from "path";
import opentype, { type Font } from "opentype.js";

export type FontWeight = "extrabold" | "semibold" | "serif";

type FontFile =
  | "Poppins-ExtraBold.ttf" | "Poppins-SemiBold.ttf" | "DMSerifDisplay-Regular.ttf"
  | "NotoSans-ExtraBold.ttf" | "NotoSans-SemiBold.ttf"
  | "NotoSansJP-Bold.otf" | "NotoSansKR-Bold.otf";

const PRIMARY: Record<FontWeight, FontFile> = {
  extrabold: "Poppins-ExtraBold.ttf",
  semibold: "Poppins-SemiBold.ttf",
  serif: "DMSerifDisplay-Regular.ttf",
};

/** Tried in order when the primary face is missing glyphs for a text. */
const FALLBACKS: Record<FontWeight, FontFile[]> = {
  extrabold: ["NotoSans-ExtraBold.ttf", "NotoSansJP-Bold.otf", "NotoSansKR-Bold.otf"],
  semibold: ["NotoSans-SemiBold.ttf", "NotoSansJP-Bold.otf", "NotoSansKR-Bold.otf"],
  serif: ["NotoSans-ExtraBold.ttf", "NotoSansJP-Bold.otf", "NotoSansKR-Bold.otf"],
};

const cache = new Map<FontFile, Font | null>();

function load(file: FontFile): Font | null {
  if (cache.has(file)) return cache.get(file)!;
  let font: Font | null = null;
  try {
    const buf = readFileSync(path.join(process.cwd(), "public", "fonts", file));
    // opentype.parse needs a clean ArrayBuffer slice of the Buffer
    font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  } catch {
    font = null;
  }
  cache.set(file, font);
  return font;
}

export function getFont(weight: FontWeight): Font {
  const font = load(PRIMARY[weight]);
  if (!font) throw new Error(`Font ${PRIMARY[weight]} could not be loaded`);
  return font;
}

function hasGlyph(font: Font, ch: string): boolean {
  if (/\s/.test(ch)) return true;
  return font.charToGlyphIndex(ch) > 0;
}

function covers(font: Font, text: string): boolean {
  for (const ch of text) if (!hasGlyph(font, ch)) return false;
  return true;
}

// Emoji, pictographs, variation selectors and joiners: no bundled font draws
// these, and an LLM likes to put them in headlines ("POV: Career Search ⌛").
const EMOJI_RE =
  /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2300}-\u{23FF}\u{1F1E6}-\u{1F1FF}\u{FE0E}\u{FE0F}\u{200D}\u{20E3}\u{E0020}-\u{E007F}]/gu;

/** Removes emoji and collapses the gaps they leave. */
export function stripEmoji(text: string): string {
  return text.replace(EMOJI_RE, "").replace(/\s{2,}/g, " ").trim();
}

/**
 * The font to draw `text` with: the primary face when it has every glyph,
 * else the first fallback that does. Returns the text cleaned of emoji and of
 * any character the chosen face still can't draw.
 */
export function fontFor(weight: FontWeight, text: string): { font: Font; text: string } {
  const clean = stripEmoji(text);
  const primary = getFont(weight);
  if (covers(primary, clean)) return { font: primary, text: clean };
  for (const file of FALLBACKS[weight]) {
    const font = load(file);
    if (font && covers(font, clean)) return { font, text: clean };
  }
  // Mixed scripts nothing covers fully: best-covering face, unknown chars dropped
  const candidates = [primary, ...FALLBACKS[weight].map(load).filter((f): f is Font => !!f)];
  let best = primary;
  let bestScore = -1;
  for (const font of candidates) {
    let score = 0;
    for (const ch of clean) if (hasGlyph(font, ch)) score++;
    if (score > bestScore) { best = font; bestScore = score; }
  }
  const kept = [...clean].filter((ch) => hasGlyph(best, ch)).join("").replace(/\s{2,}/g, " ").trim();
  return { font: best, text: kept };
}

/** True if the core bundled fonts can be loaded; lets the compositor pick a fallback. */
export function fontsAvailable(): boolean {
  try {
    getFont("extrabold");
    getFont("semibold");
    return true;
  } catch {
    return false;
  }
}
