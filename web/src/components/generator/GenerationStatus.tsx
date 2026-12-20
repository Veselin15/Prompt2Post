"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check, Compass, PenLine, ImageIcon, Sparkles, Zap } from "lucide-react";
import { clsx } from "clsx";

const STEPS = [
  { label: "Plan", icon: Compass },
  { label: "Write", icon: PenLine },
  { label: "Images", icon: ImageIcon },
  { label: "Done", icon: Sparkles },
];

// Shown under the bar while waiting, so a long step never looks frozen.
const TIPS = [
  "Picking the strongest hook for slide 1…",
  "Matching every slide to one colour mood…",
  "Keeping each headline short enough to read at a glance…",
  "Finished slides appear below as soon as they're ready.",
  "You can edit any slide's text once it's done.",
];

interface Props {
  message: string;
  value: number;
  /** 0 Plan · 1 Write · 2 Images · 3 Done */
  stage: number;
  slidesReady: number;
  total: number;
  textOnly: boolean;
  priority?: boolean;
}

/** Live status card for a running generation: step tracker, timer, slide count. */
export default function GenerationStatus({ message, value, stage, slidesReady, total, textOnly, priority }: Props) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const id = setInterval(() => setSeconds(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => clearInterval(id);
  }, []);

  const tip = TIPS[Math.floor(seconds / 5) % TIPS.length];
  const expected = textOnly ? "about 10–20 seconds" : "about 20–40 seconds";

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      role="status"
      aria-live="polite"
      className="glass rounded-2xl p-4 border border-brand-500/25 shadow-lg shadow-brand-950/40"
    >
      {/* Steps */}
      <div className="flex items-center gap-1.5 mb-3.5">
        {STEPS.map((s, i) => {
          const done = i < stage || stage === 3;
          const current = i === stage && stage !== 3;
          const Icon = done ? Check : s.icon;
          return (
            <div key={s.label} className="flex items-center gap-1.5 flex-1 last:flex-none">
              <span
                className={clsx(
                  "relative flex items-center justify-center w-7 h-7 rounded-full border text-[11px] transition-colors",
                  done && "bg-brand-500/25 border-brand-400/50 text-brand-200",
                  current && "bg-brand-600 border-brand-400 text-white",
                  !done && !current && "border-white/10 text-white/30"
                )}
              >
                {current && <span className="absolute inset-0 rounded-full bg-brand-500/40 animate-ping" />}
                <Icon className="relative w-3.5 h-3.5" />
              </span>
              <span className={clsx("hidden sm:inline text-[11px] font-medium", current ? "text-white" : done ? "text-brand-200/80" : "text-white/30")}>
                {s.label}
                {s.label === "Images" && priority && current && <Zap className="inline w-2.5 h-2.5 ml-0.5 text-yellow-300" />}
              </span>
              {i < STEPS.length - 1 && (
                <span className={clsx("flex-1 h-px", i < stage ? "bg-brand-400/50" : "bg-white/10")} />
              )}
            </div>
          );
        })}
      </div>

      {/* Message + numbers */}
      <div className="flex items-center justify-between gap-3 mb-2">
        <p className="text-sm font-medium text-white/85 truncate">{message || "Starting…"}</p>
        <span className="shrink-0 font-mono text-xs text-brand-300">{value}%</span>
      </div>

      {/* Bar: real progress plus a moving sheen so it never looks stuck */}
      <div className="relative h-2 bg-white/10 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-brand-500 via-purple-500 to-fuchsia-500 rounded-full"
          animate={{ width: `${Math.max(4, value)}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
        <div className="absolute inset-0 shimmer" />
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-3 text-[11px] text-white/45">
        <span className="truncate">{tip}</span>
        <span className="shrink-0 tabular-nums">
          {total > 0 && stage >= 2 ? `${slidesReady}/${total} slides · ` : ""}
          {seconds}s
        </span>
      </div>
      <p className="mt-1 text-[11px] text-white/30">Usually takes {expected}. If you leave, it still finishes and appears in History.</p>
    </motion.div>
  );
}
