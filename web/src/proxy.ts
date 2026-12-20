import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { TOOL_SLUGS } from "@/lib/marketing/tools";

const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  // Marketing & legal pages
  "/privacy",
  "/about",
  "/contact",
  "/terms",
  "/features",
  "/pricing",
  "/try",
  "/blog(.*)",
  // Root-level keyword landing pages (/ai-instagram-carousel-generator, …).
  // Listed from the data file so adding a tool page cannot silently leave it
  // behind an auth wall — which would make it uncrawlable.
  ...TOOL_SLUGS.map((slug) => `/${slug}`),
  "/for/(.*)",
  // Carousel idea pages (programmatic SEO) and invite links
  "/ideas",
  "/ideas/(.*)",
  "/r/(.*)",
  // Social preview images — extension-less routes, so the matcher runs on them
  "/opengraph-image(.*)",
  "/twitter-image(.*)",
  // SEO / discovery files and an unauthenticated health probe
  "/robots.txt",
  "/ads.txt",
  "/sitemap.xml",
  "/llms.txt",
  "/api/health",
  // Anonymous "try it without signing up" generator (rate-limited in-route)
  "/api/try",
  "/api/webhooks/stripe",
  "/api/clerk/webhook",
  "/api/files(.*)",
  // Public read-only share pages (token-gated by unguessable URL)
  "/p/(.*)",
  // Cron-triggered scheduled publishing — authenticates itself via CRON_SECRET
  // (or a signed-in user for the local-dev fallback).
  "/api/instagram/schedule/run",
]);

const clerk = clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req)) {
    await auth.protect();
  }
});

// Search engines, AI crawlers and link-preview bots never sign in. Sending them
// through Clerk is harmful: on a development instance Clerk answers a cookieless
// navigation with a handshake redirect to *.clerk.accounts.dev, which carries
// `X-Robots-Tag: noindex, nofollow` and loops — so Google indexed none of the
// site. Public pages render identically without Clerk, so bots skip it there.
const CRAWLER_UA =
  /bot\b|crawl|spider|slurp|google-inspectiontool|googleother|mediapartners|adsbot|bingpreview|facebookexternalhit|embedly|pinterest|whatsapp|telegram|discord|slack|linkedin|skype|applebot|duckduck|yandex|baidu|petal|perplexity|chatgpt|gptbot|claude|anthropic|bytespider|lighthouse/i;

export default function proxy(req: NextRequest, ev: NextFetchEvent) {
  if (isPublicRoute(req) && CRAWLER_UA.test(req.headers.get("user-agent") ?? "")) {
    return NextResponse.next();
  }
  return clerk(req, ev);
}

export const config = {
  matcher: [
    // Skip Next.js internals and all static files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
