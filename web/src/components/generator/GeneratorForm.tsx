"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  ChevronDown,
  Bookmark,
  Loader2,
  Shuffle,
  Link2,
  Type,
  ImagePlus,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { clsx } from "clsx";
import {
  PLAN_LIMITS,
  resolveAccent,
  resolveTextAmount,
  resolveFontTheme,
  resolveHeadlineCase,
  resolveTextAlign,
  resolveLanguage,
  resolveAudience,
  resolveGoal,
  resolveEmoji,
  isTextTemplate,
  type PostFormat,
  type OverlayTemplate,
  type TextAmount,
  type FontTheme,
  type HeadlineCase,
  type TextAlign,
  type Goal,
  type EmojiLevel,
  type Plan,
  type PlanLimits,
} from "@/types";
import { saveBrandKit } from "@/lib/brand-kit-client";
import DesignOptionsFields, { type DesignOptionValues } from "./DesignOptionsFields";
import {
  TONES,
  STYLES,
  FORMAT_OPTIONS,
  snapSlides,
} from "./design-form-ui";
import type { DesignState } from "./DesignPreview";

const TEMPLATE_OPTIONS: ("auto" | OverlayTemplate)[] = [
  "auto", "classic", "banner", "quote", "minimal", "tweet", "notebook", "numbers", "magazine",
];

// Long enough for a pasted slide-by-slide outline
const MAX_TOPIC = 1500;
const MAX_PHOTOS = 10;

/** Downscales an uploaded photo in the browser so the request stays small. */
function shrinkPhoto(file: File, maxSide = 1600): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, maxSide / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * k);
      canvas.height = Math.round(img.height * k);
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.86));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Couldn't read ${file.name}`));
    };
    img.src = url;
  });
}
const STARTERS = [
  "The surprising history of coffee",
  "5 productivity hacks for remote workers",
  "Gym motivation for beginners",
  "Cyberpunk short story – neon rain",
  "Why the ocean is blue",
];

/** Fuller pool for the "Surprise me" shuffle — richer, more specific prompts. */
const SURPRISE_TOPICS = [
  "Why deep-sea creatures glow — and what they're really saying to each other",
  "The psychology of why we procrastinate (and 3 fixes that actually work)",
  "How compound interest quietly turns $5 a day into a fortune",
  "5 morning habits of high-performing CEOs, backed by neuroscience",
  "The forgotten engineering behind Roman concrete that still outlasts ours",
  "What your sleep chronotype says about your ideal workday",
  "The real reason Japanese trains are never late",
  "How a single font change can make people trust you more",
  "The counterintuitive science of building unbreakable habits",
  "Why the best ideas come in the shower — the neuroscience of insight",
  "How ancient navigators crossed the Pacific with no instruments",
  "The hidden economics of why concert tickets cost what they do",
];

export interface GenerateOptions {
  topic: string;
  tone: string;
  style: string;
  numSlides: number;
  format: string;
  template: string;
  accentColor: string;
  handle: string;
  textAmount: string;
  fontTheme: string;
  headlineCase: string;
  textAlign: string;
  language: string;
  audience: string;
  goal: string;
  emoji: string;
  /** "Link → carousel": article to build the post from (topic = extra instructions). */
  sourceUrl?: string;
  /** Own photos as data URLs, used as slide backgrounds in order. */
  photos?: string[];
  /** Name on tweet-style cards. */
  displayName?: string;
}

/** Initial form values — from the user's Brand Kit and/or an Idea Studio link. */
export interface FormPrefill {
  topic?: string;
  tone?: string;
  style?: string;
  numSlides?: number;
  format?: string;
  template?: string;
  accent?: string;
  handle?: string;
  textAmount?: string;
  fontTheme?: string;
  headlineCase?: string;
  textAlign?: string;
  language?: string;
  audience?: string;
  goal?: string;
  emoji?: string;
}

interface Props {
  isGenerating: boolean;
  maxSlides: number;
  onGenerate: (opts: GenerateOptions) => void;
  onChange?: (design: DesignState) => void;
  /** Feature limits for the current user's plan. Defaults to creator (no gates). */
  planLimits?: PlanLimits;
  currentPlan?: Plan;
  prefill?: FormPrefill;
}

export default function GeneratorForm({
  isGenerating,
  maxSlides,
  onGenerate,
  onChange,
  planLimits,
  currentPlan,
  prefill,
}: Props) {
  const router = useRouter();
  const [topic, setTopic] = useState(() => (prefill?.topic ?? "").slice(0, MAX_TOPIC));
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [tone, setTone] = useState(() =>
    prefill?.tone && TONES.includes(prefill.tone) ? prefill.tone : "auto"
  );
  const [style, setStyle] = useState(() =>
    prefill?.style && STYLES.includes(prefill.style) ? prefill.style : "auto"
  );
  const [numSlides, setNumSlides] = useState(() => snapSlides(prefill?.numSlides, maxSlides));
  const [format, setFormat] = useState<"auto" | PostFormat>(() =>
    prefill?.format && FORMAT_OPTIONS.includes(prefill.format as "auto" | PostFormat)
      ? (prefill.format as "auto" | PostFormat)
      : "portrait"
  );
  const [template, setTemplate] = useState<"auto" | OverlayTemplate>(() =>
    prefill?.template && TEMPLATE_OPTIONS.includes(prefill.template as "auto" | OverlayTemplate)
      ? (prefill.template as "auto" | OverlayTemplate)
      : "auto"
  );
  const [accent, setAccent] = useState(() => resolveAccent(prefill?.accent));
  const [handle, setHandle] = useState(() => (prefill?.handle ?? "").replace(/^@+/, ""));
  const [textAmount, setTextAmount] = useState<TextAmount>(() =>
    resolveTextAmount(prefill?.textAmount)
  );
  const [fontTheme, setFontTheme] = useState<FontTheme>(() =>
    resolveFontTheme(prefill?.fontTheme)
  );
  const [headlineCase, setHeadlineCase] = useState<HeadlineCase>(() =>
    resolveHeadlineCase(prefill?.headlineCase)
  );
  const [align, setAlign] = useState<TextAlign>(() => resolveTextAlign(prefill?.textAlign));
  const [language, setLanguage] = useState(() => resolveLanguage(prefill?.language));
  const [audience, setAudience] = useState(() => resolveAudience(prefill?.audience));
  const [goal, setGoal] = useState<Goal>(() => resolveGoal(prefill?.goal));
  const [emoji, setEmoji] = useState<EmojiLevel>(() => resolveEmoji(prefill?.emoji));
  const [showOptions, setShowOptions] = useState(true);
  const [mode, setMode] = useState<"topic" | "link">("topic");
  const [sourceUrl, setSourceUrl] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [displayName, setDisplayName] = useState("");
  const photoInput = useRef<HTMLInputElement>(null);
  const [savingStyle, setSavingStyle] = useState(false);

  // Resolved limits — fall back to creator (= no gates) when not provided
  const lim = planLimits ?? PLAN_LIMITS.creator;

  const designValues: DesignOptionValues = {
    tone,
    style,
    format,
    template,
    accent,
    handle,
    textAmount,
    fontTheme,
    headlineCase,
    align,
    language,
    audience,
    goal,
    emoji,
  };

  function updateDesign<K extends keyof DesignOptionValues>(key: K, value: DesignOptionValues[K]) {
    switch (key) {
      case "tone": setTone(value as string); break;
      case "style": setStyle(value as string); break;
      case "format": setFormat(value as "auto" | PostFormat); break;
      case "template": setTemplate(value as "auto" | OverlayTemplate); break;
      case "accent": setAccent(value as string); break;
      case "handle": setHandle(value as string); break;
      case "textAmount": setTextAmount(value as TextAmount); break;
      case "fontTheme": setFontTheme(value as FontTheme); break;
      case "headlineCase": setHeadlineCase(value as HeadlineCase); break;
      case "align": setAlign(value as TextAlign); break;
      case "language": setLanguage(value as string); break;
      case "audience": setAudience(value as string); break;
      case "goal": setGoal(value as Goal); break;
      case "emoji": setEmoji(value as EmojiLevel); break;
    }
  }

  const cappedSlides = Math.min(numSlides, maxSlides);
  const nearLimit = topic.length > MAX_TOPIC * 0.9;

  // When plan limits arrive (or change), reset any state that's no longer
  // permitted so the preview stays in sync.
  useEffect(() => {
    if (!planLimits) return;
    if (!planLimits.font_themes.includes(fontTheme)) setFontTheme("modern");
    if (!planLimits.text_amounts.includes(textAmount)) setTextAmount("balanced");
    if (format !== "auto" && !planLimits.formats.includes(format)) setFormat("auto");
    if (template !== "auto" && !planLimits.templates.includes(template))
      setTemplate("auto");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planLimits]);

  // Auto-grow the textarea as content is typed.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 320)}px`;
  }, [topic]);

  // Push live design state up for the DesignPreview.
  useEffect(() => {
    onChange?.({
      topic,
      format,
      template,
      accent,
      fontTheme,
      headlineCase,
      textAlign: align,
      textAmount,
      handle,
      displayName,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic, format, template, accent, fontTheme, headlineCase, align, textAmount, handle, displayName]);

  /** Drop a rich, specific prompt into the topic box (never repeats the current one). */
  function surpriseMe() {
    const pool = SURPRISE_TOPICS.filter((t) => t !== topic.trim());
    const next = pool[Math.floor(Math.random() * pool.length)] ?? SURPRISE_TOPICS[0];
    setTopic(next);
    textareaRef.current?.focus();
  }

  const linkValid = /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(sourceUrl.trim());
  const canSubmit = !isGenerating && (mode === "link" ? linkValid : !!topic.trim());

  async function addPhotos(files: FileList | null) {
    if (!files?.length) return;
    const room = MAX_PHOTOS - photos.length;
    const picked = Array.from(files).filter((f) => f.type.startsWith("image/")).slice(0, room);
    if (!picked.length) {
      toast.error(room ? "Pick JPG, PNG or WebP images" : `Up to ${MAX_PHOTOS} photos`);
      return;
    }
    try {
      const shrunk = await Promise.all(picked.map((f) => shrinkPhoto(f)));
      setPhotos((p) => [...p, ...shrunk].slice(0, MAX_PHOTOS));
      // Photos only show on photo layouts
      if (isTextTemplate(template)) setTemplate("auto");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't read that photo");
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    onGenerate({
      ...(mode === "link" ? { sourceUrl: sourceUrl.trim() } : {}),
      ...(photos.length ? { photos } : {}),
      ...(template === "tweet" && displayName.trim() ? { displayName: displayName.trim() } : {}),
      topic: topic.trim(),
      tone: tone === "auto" ? "" : tone,
      style: style === "auto" ? "" : style,
      numSlides: cappedSlides,
      format: format === "auto" ? "" : format,
      template: template === "auto" ? "" : template,
      accentColor: accent,
      handle: handle.trim(),
      textAmount,
      fontTheme,
      headlineCase,
      textAlign: align,
      language,
      audience: audience.trim(),
      goal,
      emoji,
    });
  }

  /** Persist the current design as the user's Brand Kit (default for new posts). */
  async function saveStyle() {
    if (savingStyle) return;
    setSavingStyle(true);
    try {
      await saveBrandKit({
        tone: tone === "auto" ? "" : tone,
        style: style === "auto" ? "" : style,
        format,
        template,
        accent,
        handle: handle.trim(),
        textAmount,
        fontTheme,
        headlineCase,
        textAlign: align,
        language,
        audience: audience.trim(),
        goal,
        emoji,
      });
      toast.success("Brand Kit saved — new posts will start with this look");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save your Brand Kit");
    } finally {
      setSavingStyle(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* ── Source: a topic, or an article link ── */}
      <div className="flex gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/10 w-fit">
        {([
          ["topic", "Topic or outline", Type],
          ["link", "From a link", Link2],
        ] as const).map(([m, label, Icon]) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            disabled={isGenerating}
            className={clsx(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
              mode === m ? "bg-brand-600 text-white" : "text-white/50 hover:text-white/80"
            )}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {mode === "link" && (
        <input
          type="url"
          value={sourceUrl}
          onChange={(e) => setSourceUrl(e.target.value)}
          placeholder="Paste a blog post or article URL, e.g. https://example.com/my-post"
          disabled={isGenerating}
          className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder-white/25 text-sm outline-none focus:border-brand-500/60"
        />
      )}

      {/* ── Topic ── */}
      <div className="relative">
        <textarea
          ref={textareaRef}
          value={topic}
          onChange={(e) => setTopic(e.target.value.slice(0, MAX_TOPIC))}
          maxLength={MAX_TOPIC}
          placeholder={
            mode === "link"
              ? "Optional: what to focus on, e.g. \"just the 5 tips, for beginners\""
              : `Describe your topic, or paste your own outline. The AI keeps your title and points.\ne.g. "The surprising history of coffee" or\n"7 AI workflows that save 10 hours: 1. hook 2. PDF → summary 3. …"`
          }
          rows={mode === "link" ? 2 : 4}
          disabled={isGenerating}
          className={clsx(
            "w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3.5 text-white placeholder-white/25",
            "text-sm resize-none overflow-hidden outline-none transition-all duration-200 focus:border-brand-500/60 focus:bg-white/8",
            "disabled:opacity-50 disabled:cursor-not-allowed leading-relaxed"
          )}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e as unknown as React.FormEvent);
            }
          }}
        />
        <div
          className={clsx(
            "absolute bottom-3 right-3 text-xs transition-colors",
            nearLimit ? "text-amber-400/80" : "text-white/20"
          )}
        >
          {topic.length}/{MAX_TOPIC}
        </div>
      </div>

      {/* ── Own photos ── */}
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={photoInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          hidden
          onChange={(e) => {
            void addPhotos(e.target.files);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          onClick={() => photoInput.current?.click()}
          disabled={isGenerating || photos.length >= MAX_PHOTOS}
          className="flex items-center gap-1.5 text-xs bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 hover:text-white/85 px-2.5 py-1.5 rounded-lg transition-colors disabled:opacity-40"
          title="Use your own photos as slide backgrounds instead of AI images"
        >
          <ImagePlus className="w-3.5 h-3.5" />
          {photos.length ? "Add more photos" : "Use my own photos"}
        </button>
        {photos.map((src, i) => (
          <div key={i} className="relative w-10 h-10 rounded-lg overflow-hidden border border-white/15">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => setPhotos((p) => p.filter((_, k) => k !== i))}
              className="absolute top-0 right-0 bg-black/70 rounded-bl p-0.5"
              aria-label={`Remove photo ${i + 1}`}
            >
              <X className="w-2.5 h-2.5 text-white" />
            </button>
          </div>
        ))}
        {photos.length > 0 && (
          <span className="text-[11px] text-white/40">Used in order on your slides; repeats if there are more slides.</span>
        )}
      </div>

      {template === "tweet" && (
        <input
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value.slice(0, 40))}
          placeholder="Name on your cards (leave empty to use your account name)"
          disabled={isGenerating}
          className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-white placeholder-white/25 text-xs outline-none focus:border-brand-500/60"
        />
      )}

      {/* ── Starters ── */}
      {!isGenerating && mode === "topic" && (
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={surpriseMe}
            className="flex items-center gap-1 text-xs bg-brand-600/15 hover:bg-brand-600/25 border border-brand-500/30 text-brand-200 px-2.5 py-1 rounded-lg transition-colors font-medium"
          >
            <Shuffle className="w-3 h-3" />
            Surprise me
          </button>
          {STARTERS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setTopic(s)}
              className="text-xs bg-white/5 hover:bg-white/10 border border-white/10 text-white/55 hover:text-white/80 px-2.5 py-1 rounded-lg transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setShowOptions((v) => !v)}
          className="flex items-center gap-1.5 text-xs text-white/40 hover:text-white/70 transition-colors"
        >
          <ChevronDown
            className={clsx(
              "w-3.5 h-3.5 transition-transform",
              showOptions && "rotate-180"
            )}
          />
          {showOptions ? "Hide" : "Customize"} design
        </button>
        <button
          type="button"
          onClick={saveStyle}
          disabled={savingStyle}
          title="Save the current design as your Brand Kit"
          className="flex items-center gap-1.5 text-xs text-white/40 hover:text-brand-300 transition-colors disabled:opacity-50"
        >
          {savingStyle ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Bookmark className="w-3.5 h-3.5" />
          )}
          Save Brand Kit
        </button>
      </div>

      <AnimatePresence initial={false}>
        {showOptions && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="pt-1">
              <DesignOptionsFields
                values={designValues}
                onChange={updateDesign}
                planLimits={lim}
                currentPlan={currentPlan}
                numSlides={numSlides}
                onNumSlidesChange={setNumSlides}
                maxSlides={maxSlides}
                showSlides
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Submit — sticks to the bottom of the screen so it's always reachable ── */}
      <div className="sticky bottom-0 z-10 -mx-5 -mb-5 px-5 pb-5 pt-3 rounded-b-2xl bg-gradient-to-t from-[#0c0c13] from-75% to-transparent">
      <motion.button
        type="submit"
        disabled={!canSubmit}
        whileTap={canSubmit ? { scale: 0.98 } : undefined}
        className={clsx(
          "w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-semibold text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand-300",
          !canSubmit
            ? "bg-[#1b1b26] border border-white/10 text-white/40 cursor-not-allowed"
            : "bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 text-white shadow-lg shadow-brand-900/40"
        )}
      >
        {isGenerating ? (
          <>
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Generating…
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            Generate post
          </>
        )}
      </motion.button>
      {!canSubmit && !isGenerating && (
        <p className="mt-2 text-center text-[11px] text-white/35">
          {mode === "link" ? "Paste a valid article link to start." : "Type a topic above to start."}
        </p>
      )}
      </div>
    </form>
  );
}
