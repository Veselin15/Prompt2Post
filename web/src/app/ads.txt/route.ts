import { ADSENSE_CLIENT, adsenseEnabled } from "@/lib/ads";

/**
 * Authorized Digital Sellers file. AdSense withholds or limits ads on sites
 * without one, so it's generated from the same publisher ID the ads use.
 */
export function GET() {
  const body = adsenseEnabled
    ? `google.com, ${ADSENSE_CLIENT.replace(/^ca-/, "")}, DIRECT, f08c47fec0942fa0\n`
    : "# No authorized sellers configured.\n";
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
