/**
 * Google AdSense configuration. Every value comes from the environment so ads
 * stay completely off (no script, no empty boxes) until a publisher ID is set.
 *
 *   NEXT_PUBLIC_ADSENSE_CLIENT     ca-pub-XXXXXXXXXXXXXXXX
 *   NEXT_PUBLIC_ADSENSE_SLOT_CONTENT   display unit for public content pages
 *   NEXT_PUBLIC_ADSENSE_SLOT_APP       display unit inside the free-plan dashboard
 *
 * NEXT_PUBLIC_* values are inlined at build time, so the Docker image must be
 * rebuilt after changing them.
 */
export const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim() || "";

export const AD_SLOTS = {
  content: process.env.NEXT_PUBLIC_ADSENSE_SLOT_CONTENT?.trim() || "",
  app: process.env.NEXT_PUBLIC_ADSENSE_SLOT_APP?.trim() || "",
} as const;

export type AdPlacement = keyof typeof AD_SLOTS;

/**
 * Adsterra display banners (interim network). When configured they replace
 * AdSense everywhere AdSlot renders. Values come from Adsterra's "Get code"
 * dialog for prompt2post.app:
 *
 *   NEXT_PUBLIC_ADSTERRA_SCRIPT_BASE   script URL minus the key, e.g. https://bauval.org/22
 *   NEXT_PUBLIC_ADSTERRA_BANNER_728    728x90 key (wide screens)
 *   NEXT_PUBLIC_ADSTERRA_BANNER_320    320x50 key (phones)
 *
 * Banners only, on purpose: no popunders or social bar on a paid product.
 */
const SAFE_BASE = /^https:\/\/[a-z0-9.-]+(\/[a-z0-9_-]+)*$/i;
const SAFE_KEY = /^[a-f0-9]{16,64}$/i;
const base = (process.env.NEXT_PUBLIC_ADSTERRA_SCRIPT_BASE?.trim() || "").replace(/\/+$/, "");
const key = (v: string | undefined) => (SAFE_KEY.test(v?.trim() || "") ? v!.trim() : "");

export const ADSTERRA = {
  scriptBase: SAFE_BASE.test(base) ? base : "",
  wide: key(process.env.NEXT_PUBLIC_ADSTERRA_BANNER_728),
  narrow: key(process.env.NEXT_PUBLIC_ADSTERRA_BANNER_320),
};

export const adsterraEnabled = !!ADSTERRA.scriptBase && !!(ADSTERRA.wide || ADSTERRA.narrow);

/** AdSense is used only when Adsterra is not configured. */
export const adsenseEnabled = !adsterraEnabled && ADSENSE_CLIENT.startsWith("ca-pub-");

export const adsEnabled = adsterraEnabled || adsenseEnabled;

/** Only free-plan users see ads in the app; paying users never do. */
export function showAppAds(plan: string | null | undefined): boolean {
  return adsEnabled && (!plan || plan === "free");
}
