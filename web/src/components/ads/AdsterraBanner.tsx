"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ADSTERRA } from "@/lib/ads";

type Unit = { key: string; width: number; height: number };

/**
 * Adsterra banner, embedded in the real page like their official snippet (a
 * global atOptions object followed by their script). It must not run inside
 * a srcdoc/sandboxed iframe: the script then sees about:srcdoc instead of the
 * site's domain and serves nothing.
 *
 * atOptions is page-global and read when the script executes, so units load
 * one at a time through a shared queue; that lets several banners share a page.
 */
let queue: Promise<void> = Promise.resolve();

function loadInto(slot: HTMLElement, unit: Unit) {
  queue = queue.then(
    () =>
      new Promise<void>((resolve) => {
        if (!slot.isConnected) return resolve();
        (window as unknown as { atOptions?: unknown }).atOptions = {
          key: unit.key,
          format: "iframe",
          height: unit.height,
          width: unit.width,
          params: {},
        };
        const script = document.createElement("script");
        script.src = `${ADSTERRA.scriptBase}/${unit.key}`;
        script.async = true;
        script.setAttribute("data-cfasync", "false");
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          setTimeout(resolve, 150);
        };
        script.onload = finish;
        script.onerror = finish;
        setTimeout(finish, 5000); // one slow unit never stalls the rest
        slot.appendChild(script);
      }),
  );
}

export default function AdsterraBanner({ className = "" }: { className?: string }) {
  const [unit, setUnit] = useState<Unit | null>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // Pick the size once on mount: 728x90 on wide screens, 320x50 on phones.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 760px)").matches;
    if (wide && ADSTERRA.wide) setUnit({ key: ADSTERRA.wide, width: 728, height: 90 });
    else if (ADSTERRA.narrow) setUnit({ key: ADSTERRA.narrow, width: 320, height: 50 });
    else if (ADSTERRA.wide) setUnit({ key: ADSTERRA.wide, width: 728, height: 90 });
  }, []);

  useEffect(() => {
    const slot = slotRef.current;
    if (!unit || !slot) return;
    loadInto(slot, unit);
    return () => slot.replaceChildren();
  }, [unit, pathname]);

  if (!unit) return null;

  return (
    <aside aria-label="Advertisement" className={`mx-auto w-full max-w-3xl text-center ${className}`}>
      <p className="mb-1 text-[10px] uppercase tracking-wider text-white/25">Advertisement</p>
      <div
        key={pathname}
        ref={slotRef}
        style={{ width: unit.width, maxWidth: "100%", minHeight: unit.height, margin: "0 auto", overflow: "hidden" }}
      />
    </aside>
  );
}
