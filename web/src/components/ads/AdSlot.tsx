"use client";

import { useEffect, useRef } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { ADSENSE_CLIENT, AD_SLOTS, adsenseEnabled, adsterraEnabled, type AdPlacement } from "@/lib/ads";
import AdsterraBanner from "./AdsterraBanner";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * A responsive AdSense display unit. Renders nothing unless AdSense is
 * configured, and loads the AdSense script only on pages that actually show an
 * ad, so ad-free pages (home, pricing, paid dashboards) stay lean.
 */
export default function AdSlot(props: { placement?: AdPlacement; className?: string }) {
  if (adsterraEnabled) return <AdsterraBanner className={props.className} />;
  return <AdSenseSlot {...props} />;
}

function AdSenseSlot({
  placement = "content",
  className = "",
}: {
  placement?: AdPlacement;
  className?: string;
}) {
  const slot = AD_SLOTS[placement];
  const insRef = useRef<HTMLModElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const ins = insRef.current;
    // A unit can only be filled once; skip if AdSense already processed it.
    if (!ins || ins.getAttribute("data-adsbygoogle-status")) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ad blockers and unfilled inventory are expected — never break the page.
    }
  }, [pathname]);

  if (!adsenseEnabled || !slot) return null;

  return (
    <aside aria-label="Advertisement" className={`mx-auto w-full max-w-3xl ${className}`}>
      <Script
        id="adsense-loader"
        async
        strategy="afterInteractive"
        crossOrigin="anonymous"
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
      />
      <p className="mb-1 text-center text-[10px] uppercase tracking-wider text-white/25">
        Advertisement
      </p>
      {/* key re-mounts a fresh unit on client-side navigation */}
      <ins
        key={pathname}
        ref={insRef}
        className="adsbygoogle block min-h-[90px] overflow-hidden rounded-xl"
        style={{ display: "block" }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
