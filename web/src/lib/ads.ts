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

export const adsEnabled = ADSENSE_CLIENT.startsWith("ca-pub-");

/** Only free-plan users see ads in the app; paying users never do. */
export function showAppAds(plan: string | null | undefined): boolean {
  return adsEnabled && (!plan || plan === "free");
}
