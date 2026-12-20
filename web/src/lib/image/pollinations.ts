const BASE = "https://gen.pollinations.ai/image";

// Per-style art direction. Photographic styles read as real photography of real
// subjects; only `flat` is illustration. Phrased as standalone clauses so they
// compose cleanly with the universal quality + anti-text tails below.
const STYLE_SUFFIX: Record<string, string> = {
  cinematic:   "Cinematic anamorphic photography, dramatic chiaroscuro lighting, shallow depth of field, rich filmic color grade, subtle Kodak film grain, photorealistic",
  vibrant:     "Ultra-vibrant commercial photography, punchy saturated palette, HDR color grade, razor-sharp product-shot detail, perfect dynamic range, studio quality, photorealistic",
  minimalist:  "Minimalist fine-art photography, expansive negative space, soft diffused natural light, clean geometric composition, muted restrained palette, architectural precision, photorealistic",
  neon:        "Neon-lit cyberpunk photography, wet reflective surfaces, volumetric light beams, deep dramatic shadows, long-exposure night look, subtle chromatic aberration, photorealistic",
  vintage:     "Analog film photography, warm Kodachrome grain, muted nostalgic palette, gentle light leak, soft vignette, 1970s aesthetic, photorealistic",
  dreamy:      "Dreamy soft-focus photography, golden-hour bokeh, ethereal lens flare, warm pastel palette, romantic hazy atmosphere, photorealistic",
  flat:        "Editorial flat-design illustration, bold vector shapes, Swiss international grid, crisp clean lines, Bauhaus influence, limited deliberate palette, print-ready",
  bold:        "Bold dramatic photography, extreme high contrast, strong graphic composition, monumental scale, heroic camera angle, photorealistic",
};

// Universal tails. Photographic styles get a real-camera quality clause; the lone
// illustration style gets an illustration-quality clause instead.
const PHOTO_QUALITY =
  "shot on a professional full-frame camera, true-to-life proportions, physically accurate materials and textures, tack-sharp focus on the subject, natural depth of field, high dynamic range, masterful composition, ultra-detailed, 8k";
const ILLUSTRATION_QUALITY =
  "clean professional illustration, perfectly balanced composition, crisp vector edges, deliberate negative space, ultra-detailed, high resolution";
// Embedded negative cues — Flux honors these in-prompt; the design layer adds text later.
const ANTI_TEXT =
  "no text, no letters, no numbers, no words, no captions, no typography, no logos, no watermark, no signage, no UI, no borders, no frame";

export interface ImageOptions {
  /** Visual style keyword (cinematic, neon, …) → appended style cues. */
  style: string;
  /** Shared palette description from the planner, for cross-slide cohesion. */
  colorMood?: string;
  /** Source generation dimensions (already aspect-correct, downscaled for speed). */
  width?: number;
  height?: number;
  /** Short stock-photo search written by the AI for this slide. */
  stockQuery?: string;
}

/** Generation dimensions — exact Instagram ratios, scaled only when above `cap`. */
export function genDimensions(
  targetW: number,
  targetH: number,
  cap = 1920
): { width: number; height: number } {
  // Native Instagram sizes (incl. 1080×1920 stories) — generate at full resolution.
  if (targetW <= cap && targetH <= cap) {
    return { width: targetW, height: targetH };
  }
  const factor = cap / Math.max(targetW, targetH);
  const round8 = (n: number) => Math.max(256, Math.round((n * factor) / 8) * 8);
  return { width: round8(targetW), height: round8(targetH) };
}

/** Compose the full image-model prompt: subject → style → palette → quality → negatives. */
export function composePrompt(prompt: string, opts: ImageOptions): string {
  const isFlat = opts.style === "flat";
  const style = STYLE_SUFFIX[opts.style] ?? STYLE_SUFFIX.cinematic;
  const quality = isFlat ? ILLUSTRATION_QUALITY : PHOTO_QUALITY;
  const palette = opts.colorMood ? ` Color grade: ${opts.colorMood}.` : "";
  return `${prompt.trim().replace(/\.+$/, "")}. ${style}. ${quality}.${palette} ${ANTI_TEXT}`;
}

export function buildImageUrl(
  prompt: string,
  opts: ImageOptions,
  seed: number
): string {
  const full = composePrompt(prompt, opts);
  const encoded = encodeURIComponent(full);
  const key = process.env.POLLINATIONS_API_KEY ?? "";
  const keyParam = key ? `&key=${encodeURIComponent(key)}` : "";
  const width = opts.width ?? 1080;
  const height = opts.height ?? 1080;
  const model = process.env.POLLINATIONS_MODEL ?? "flux";
  // enhance → Pollinations rewrites the prompt through an LLM for richer Flux output.
  // Defaults on; set POLLINATIONS_ENHANCE=false to send our exact prompt verbatim.
  const enhance = process.env.POLLINATIONS_ENHANCE === "false" ? "false" : "true";
  // private=true → image won't appear in the public Pollinations gallery.
  return `${BASE}/${encoded}?model=${encodeURIComponent(model)}&width=${width}&height=${height}&nologo=true&enhance=${enhance}&private=true&seed=${seed}${keyParam}`;
}

// Per-attempt timeouts (ms) — increase on each retry so slow responses
// get a fair chance without blocking indefinitely.
const ATTEMPT_TIMEOUTS = [35_000, 45_000, 55_000, 60_000, 65_000];
// Delays between retries (ms).
const RETRY_DELAYS     = [0, 3_000, 6_000, 10_000, 15_000];

// Pollinations is prepaid: once the balance is empty every call 402s. Skip it
// for a while instead of burning a request (and retries) per slide.
let pollinationsOutUntil = 0;
const POLLINATIONS_COOLDOWN = 10 * 60 * 1000;

export type ImageSource = "pollinations" | "cloudflare" | "stock" | "placeholder";

async function fetchPollinations(
  prompt: string,
  opts: ImageOptions,
  seed: number,
  retries: number
): Promise<Buffer | null> {
  if (Date.now() < pollinationsOutUntil) return null;
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < retries; attempt++) {
    if (attempt > 0) await sleep(RETRY_DELAYS[attempt] ?? 10_000);

    // Vary the seed on retries so we're not re-requesting the exact same
    // (potentially cached-as-bad) image from the provider.
    const attemptSeed = attempt === 0 ? seed : seed * 31 + attempt * 1_000_003;
    const url = buildImageUrl(prompt, opts, attemptSeed);

    const controller = new AbortController();
    const timer = setTimeout(
      () => controller.abort(new Error("Fetch timeout")),
      ATTEMPT_TIMEOUTS[attempt] ?? 60_000
    );

    try {
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);

      if (res.status === 401 || res.status === 402) {
        pollinationsOutUntil = Date.now() + POLLINATIONS_COOLDOWN;
        console.warn(`[pollinations] HTTP ${res.status} (balance/auth), pausing it for 10 min`);
        return null;
      }
      if (!res.ok) {
        lastError = new Error(`HTTP ${res.status}`);
        continue;
      }
      const contentType = res.headers.get("content-type") ?? "";
      if (!contentType.includes("image")) {
        lastError = new Error(`Unexpected content-type: ${contentType}`);
        continue;
      }
      const ab = await res.arrayBuffer();
      // Real photos are well above 20 KB; reject stub/error images.
      if (ab.byteLength < 20_000) {
        lastError = new Error(`Response too small (${ab.byteLength} bytes) — likely a stub`);
        continue;
      }
      return Buffer.from(ab);
    } catch (err) {
      clearTimeout(timer);
      lastError = err instanceof Error ? err : new Error(String(err));
      console.warn(`[pollinations] attempt ${attempt + 1}/${retries} failed: ${lastError.message}`);
    }
  }
  console.warn(`[pollinations] all ${retries} attempts failed (${lastError?.message})`);
  return null;
}

/**
 * Free fallback: Cloudflare Workers AI (FLUX.1 schnell) on the account's daily
 * free allowance. Needs CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_AI_TOKEN (a token
 * with the "Workers AI" permission). Output is 1024x1024; the compositor
 * crops it to the post's aspect ratio.
 */
// Free allowance resets at 00:00 UTC; once it's spent, stop calling until then.
let cloudflareOutUntil = 0;
function nextUtcMidnight(): number {
  const d = new Date();
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
}

async function fetchCloudflare(prompt: string, opts: ImageOptions): Promise<Buffer | null> {
  if (Date.now() < cloudflareOutUntil) return null;
  const account = process.env.CLOUDFLARE_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_AI_TOKEN;
  if (!account || !token) return null;
  const model = process.env.CLOUDFLARE_AI_MODEL ?? "@cf/black-forest-labs/flux-1-schnell";
  // Schnell takes up to 2048 chars and ignores negative prompts less than Pollinations does
  let full = composePrompt(prompt, opts).slice(0, 2000);

  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new Error("Fetch timeout")), 60_000);
    try {
      const res = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/${model}`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          // flux-1-schnell's schema accepts only prompt + steps (a "seed" field is a 400);
          // its output already varies per request.
          // 4 = schnell's native step count; 8 cost ~70% more of the daily allowance for little gain.
          body: JSON.stringify({ prompt: full, steps: 4 }),
          signal: controller.signal,
        }
      );
      clearTimeout(timer);
      if (!res.ok) {
        const text = (await res.text()).slice(0, 200);
        console.warn(`[cloudflare-ai] HTTP ${res.status}: ${text}`);
        // 429 = daily free allowance used up; 401/403 = bad token. Neither recovers on retry.
        if (res.status === 429 && text.includes("daily free allocation")) {
          cloudflareOutUntil = nextUtcMidnight();
          console.warn("[cloudflare-ai] daily allowance used up; skipping until 00:00 UTC");
        }
        if ([401, 403, 429].includes(res.status)) return null;
        // The safety filter has false positives (an octopus, "bold" lighting…).
        // Retry once with a plain, explicitly safe prompt instead of the same one.
        if (text.includes("NSFW")) {
          full = `${prompt.trim().replace(/\.+$/, "")}. Safe-for-work editorial stock photograph, natural light, photorealistic, no people in focus, no text.`.slice(0, 2000);
        }
        continue;
      }
      const ct = res.headers.get("content-type") ?? "";
      let buf: Buffer;
      if (ct.includes("image")) {
        buf = Buffer.from(await res.arrayBuffer());
      } else {
        const data = (await res.json()) as { result?: { image?: string } };
        if (!data.result?.image) continue;
        buf = Buffer.from(data.result.image, "base64");
      }
      if (buf.byteLength < 15_000) continue;
      return buf;
    } catch (err) {
      clearTimeout(timer);
      console.warn(`[cloudflare-ai] attempt ${attempt + 1} failed: ${err instanceof Error ? err.message : err}`);
    }
  }
  return null;
}

// ── Stock photo fallback (Pixabay, free API) ─────────────────────────────────

const FRAMING = /^(an?\s+)?(extreme\s+)?(close[- ]?up|macro|wide|aerial|overhead|top[- ]down|low[- ]angle|high[- ]angle|medium|cinematic|dramatic|detailed|minimalist|flat[- ]lay)?\s*(shot|view|photo(graph)?|image|portrait|scene|still)?\s*(of\s+)?/i;
const STOP = new Set(("a an the of on in at with and or for to from by into over under near its their his her " +
  "sleek matte soft warm cool glowing vibrant dramatic cinematic beautiful stunning moody bright dark " +
  "single lone small large tiny huge modern vintage old new subtle gentle deep rich crisp clean").split(" "));

/** Image-model prompt → a short stock-photo search ("laptop desk morning light"). */
export function photoQuery(prompt: string): string {
  const first = prompt.split(/[.;:\n]/)[0].replace(FRAMING, "");
  const words = first
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP.has(w));
  return words.slice(0, 5).join(" ");
}

// Pixabay's terms ask for search results to be cached for 24 hours.
const stockCache = new Map<string, { at: number; urls: string[] }>();
const STOCK_TTL = 24 * 60 * 60 * 1000;

async function pixabaySearch(query: string, orientation: string, key: string): Promise<string[]> {
  const cacheKey = `${orientation}|${query}`;
  const hit = stockCache.get(cacheKey);
  if (hit && Date.now() - hit.at < STOCK_TTL) return hit.urls;
  if (stockCache.size > 2000) stockCache.clear();
  const url =
    `https://pixabay.com/api/?key=${encodeURIComponent(key)}&q=${encodeURIComponent(query)}` +
    `&image_type=photo&orientation=${orientation}&safesearch=true&per_page=20&min_width=1000`;
  const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
  if (!res.ok) {
    console.warn(`[stock] Pixabay HTTP ${res.status} for "${query}"`);
    return [];
  }
  const data = (await res.json()) as { hits?: { largeImageURL: string }[] };
  const urls = (data.hits ?? []).map((h) => h.largeImageURL).filter(Boolean);
  stockCache.set(cacheKey, { at: Date.now(), urls });
  return urls;
}

/**
 * Real stock photo (Pixabay, free) matched to the slide's subject. Used when the
 * AI image services are out, so posts keep real pictures. Needs PIXABAY_API_KEY.
 * The compositor crops it to the post's aspect ratio.
 */
async function fetchStockPhoto(prompt: string, opts: ImageOptions, seed: number): Promise<Buffer | null> {
  const key = process.env.PIXABAY_API_KEY;
  if (!key) return null;
  const w = opts.width ?? 1080;
  const h = opts.height ?? 1080;
  // Pixabay has no "square" filter; "all" lets the crop handle it.
  const orientation = h > w * 1.1 ? "vertical" : w > h * 1.1 ? "horizontal" : "all";
  try {
    const written = (opts.stockQuery ?? "").toLowerCase().replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();
    const q = photoQuery(prompt);
    // The AI's own search phrase first, then words from the image prompt, then broader.
    let urls = written ? await pixabaySearch(written, orientation, key) : [];
    if (!urls.length && q) urls = await pixabaySearch(q, orientation, key);
    if (!urls.length && q.includes(" ")) urls = await pixabaySearch(q.split(" ").slice(0, 2).join(" "), orientation, key);
    if (!urls.length && q) urls = await pixabaySearch(q.split(" ")[0], "all", key);
    if (!urls.length) return null;
    // The seed varies per slide, so slides of one post pick different photos.
    const res = await fetch(urls[Math.abs(seed) % urls.length], { signal: AbortSignal.timeout(20_000) });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return buf.byteLength > 15_000 ? buf : null;
  } catch (err) {
    console.warn(`[stock] failed: ${err instanceof Error ? err.message : err}`);
    return null;
  }
}

/**
 * Background image for a slide: Pollinations first, then the free Cloudflare
 * fallback, then a placeholder. `source` tells the caller which one it got, so a
 * placeholder slide can be drawn as a designed text card instead of a bare
 * gradient.
 */
export async function fetchImage(
  prompt: string,
  opts: ImageOptions,
  seed: number,
  retries = 5
): Promise<{ buffer: Buffer; source: ImageSource }> {
  const fromPollinations = await fetchPollinations(prompt, opts, seed, retries);
  if (fromPollinations) return { buffer: fromPollinations, source: "pollinations" };
  const fromCloudflare = await fetchCloudflare(prompt, opts);
  if (fromCloudflare) return { buffer: fromCloudflare, source: "cloudflare" };
  const fromStock = await fetchStockPhoto(prompt, opts, seed);
  if (fromStock) return { buffer: fromStock, source: "stock" };
  console.warn("[images] no provider produced an image, using placeholder");
  return {
    buffer: await generateGradientBuffer(opts.style, seed, opts.width ?? 1080, opts.height ?? 1080),
    source: "placeholder",
  };
}

/** Back-compatible wrapper: just the bytes. */
export async function fetchImageBuffer(
  prompt: string,
  opts: ImageOptions,
  seed: number,
  retries = 5
): Promise<Buffer> {
  return (await fetchImage(prompt, opts, seed, retries)).buffer;
}

async function generateGradientBuffer(
  style: string,
  seed: number,
  width: number,
  height: number
): Promise<Buffer> {
  const sharp = (await import("sharp")).default;
  const palettes: Record<string, [string, string, string]> = {
    cinematic:  ["#141830", "#3C5078", "#B48C5A"],
    vibrant:    ["#FF3C5A", "#3CB4FF", "#FFC828"],
    minimalist: ["#F0F0F5", "#C8C8D2", "#A0A0AF"],
    neon:       ["#0A051E", "#00FFC8", "#FF00B4"],
    vintage:    ["#3C2D23", "#8C6E50", "#C8AA82"],
    dreamy:     ["#FFE0F0", "#B4C8FF", "#FFB4C8"],
    flat:       ["#3498DB", "#2ECC71", "#F1C40F"],
    bold:       ["#0F0F0F", "#E63232", "#FFFFFF"],
  };
  const [c1, c2, c3] = palettes[style] ?? palettes.cinematic;
  const rng = mulberry32(seed);

  const svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="g" x1="${rng().toFixed(2)}" y1="0" x2="${rng().toFixed(2)}" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="50%" stop-color="${c2}"/>
        <stop offset="100%" stop-color="${c3}"/>
      </linearGradient>
      <filter id="blur"><feGaussianBlur stdDeviation="18"/></filter>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#g)"/>
    <circle cx="${Math.floor(rng() * width * 0.7 + width * 0.15)}" cy="${Math.floor(rng() * height * 0.7 + height * 0.15)}"
      r="${Math.floor(rng() * 200 + 100)}" fill="${c2}" opacity="0.35" filter="url(#blur)"/>
  </svg>`;

  return sharp(Buffer.from(svg)).resize(width, height).jpeg({ quality: 90 }).toBuffer();
}

function mulberry32(seed: number) {
  let s = seed >>> 0;
  return () => {
    s |= 0; s = (s + 0x6D2B79F5) | 0;
    let z = Math.imul(s ^ (s >>> 15), 1 | s);
    z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z;
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  };
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
