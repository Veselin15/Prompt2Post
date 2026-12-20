import { auth, currentUser } from "@clerk/nextjs/server";
import { NextRequest } from "next/server";
import { planStructure, developBrief, writeContent } from "@/lib/ai/groq";
import { renderSlide, decodePhoto } from "@/lib/image/render-slide";
import { fetchArticle, articleTopic } from "@/lib/article";
import { composeOutroSlide } from "@/lib/image/outro";
import { uploadSlideImage, uploadSlideBackground, uploadZip, deletePostFiles } from "@/lib/image/storage";
import {
  createPost,
  deletePost,
  incrementUserPostCount,
  decrementUserPostCount,
  updatePostSlides,
  consumeBonusPost,
  refundBonusPost,
  attachReferral,
  rewardReferral,
} from "@/lib/db";
import { ensureDbUser } from "@/lib/ensure-user";
import {
  PLAN_LIMITS,
  POST_FORMATS,
  DEFAULT_FORMAT,
  resolveAccent,
  resolveHandle,
  resolveTextAmount,
  resolveFontTheme,
  resolveHeadlineCase,
  resolveTextAlign,
  resolveFormat,
  resolveTemplate,
  resolveLanguage,
  resolveAudience,
  resolveGoal,
  resolveEmoji,
  isTextTemplate,
} from "@/types";
import type { GenerateEvent, SlideData } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 300; // 5 min for Vercel Pro; free = 60s

function sse(event: GenerateEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`;
}

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return new Response(sse({ type: "error", error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "text/event-stream" },
    });
  }

  const {
    topic, tone, style, numSlides, format, template, accentColor, handle,
    textAmount, fontTheme, headlineCase, textAlign, language,
    audience, goal, emoji, sourceUrl, photos, displayName,
  } = await req.json();
  const wantsArticle = typeof sourceUrl === "string" && sourceUrl.trim().length > 0;
  if (!topic?.trim() && !wantsArticle) {
    return new Response(sse({ type: "error", error: "Topic is required" }), {
      status: 400,
      headers: { "Content-Type": "text/event-stream" },
    });
  }

  const stream = new TransformStream();
  const writer = stream.writable.getWriter();
  const enc = new TextEncoder();

  // If the user leaves the page the stream closes; keep generating anyway so the
  // finished post still lands in History instead of being thrown away.
  let clientGone = false;
  const send = async (event: GenerateEvent) => {
    if (clientGone) return;
    try {
      await writer.write(enc.encode(sse(event)));
    } catch {
      clientGone = true;
    }
  };

  // Run the pipeline async so we can stream.
  // These live outside the try so the catch can clean up / refund on failure.
  let createdPost: { id: string } | null = null;
  let allSlides: SlideData[] = [];
  let composedSlides: SlideData[] = [];
  // Which credit this run spent: the monthly quota or a referral bonus post.
  let spent: "monthly" | "bonus" | null = null;
  const refCode = req.cookies.get("p2p_ref")?.value ?? "";

  // Per-stage timings, logged once per run so slow steps are easy to spot.
  const t0 = Date.now();
  const marks: string[] = [];
  let tPrev = t0;
  const mark = (label: string) => {
    const now = Date.now();
    marks.push(`${label} ${((now - tPrev) / 1000).toFixed(1)}s`);
    tPrev = now;
  };

  (async () => {
    try {
      // ── 1. Check plan limits ──────────────────────────────────────────────
      await send({ type: "status", message: "Checking plan limits…", progress: 2 });
      const dbUser = await ensureDbUser(userId);
      if (!dbUser) {
        await send({ type: "error", error: "User not found. Please sign out and back in." });
        return;
      }

      const limits = PLAN_LIMITS[dbUser.plan];
      // Invited via a friend's link: record it before their first post.
      if (refCode && /^[a-z0-9]{6,12}$/i.test(refCode) && !dbUser.referred_by) {
        await attachReferral(userId, refCode).catch(() => false);
      }
      const overMonthly = dbUser.posts_this_month >= limits.posts_per_month;
      if (overMonthly && !(dbUser.bonus_posts && dbUser.bonus_posts > 0)) {
        await send({
          type: "error",
          error: `You've reached your ${limits.posts_per_month} posts/month limit on the ${limits.label} plan. Upgrade, or invite a friend to earn bonus posts.`,
        });
        return;
      }

      // ── 1b. Inputs: article link and own photos ───────────────────────────
      let aiTopic: string = String(topic ?? "").trim();
      let dbTopic = aiTopic;
      let articleUrl = "";
      if (wantsArticle) {
        await send({ type: "status", message: "Reading the article…", progress: 4 });
        const article = await fetchArticle(String(sourceUrl).slice(0, 2000));
        aiTopic = articleTopic(article, aiTopic);
        dbTopic = (article.title || article.url).slice(0, 300);
        articleUrl = article.url;
      }

      const ownPhotos: Buffer[] = [];
      if (Array.isArray(photos)) {
        for (const p of photos.slice(0, 10)) {
          const buf = await decodePhoto(p);
          if (buf) ownPhotos.push(buf);
        }
        if (photos.length && !ownPhotos.length) {
          await send({ type: "error", error: "Couldn't read your photos. Use JPG, PNG or WebP images at least 200px wide." });
          return;
        }
      }

      const requestedSlides = numSlides ? Math.max(1, Math.min(10, Number(numSlides) || 1)) : undefined;
      const clampedSlides = requestedSlides
        ? Math.min(requestedSlides, limits.max_slides)
        : undefined;

      // Gate format/template hints: only forward them to the planner if the
      // user's plan allows the requested value — otherwise let AI auto-pick.
      const hintFormat = limits.formats.includes(resolveFormat(format))
        ? (format as string)
        : "";
      const hintTemplate = limits.templates.includes(resolveTemplate(template))
        ? (template as string)
        : "";

      // ── 2. Plan structure ─────────────────────────────────────────────────
      await send({ type: "status", message: "AI is planning your post structure…", progress: 8 });
      const structure = await planStructure(aiTopic, {
        tone,
        style,
        numSlides: clampedSlides,
        format: hintFormat,
        template: hintTemplate,
      });

      // Hard-gate: even if the AI picked a gated value, clamp to plan limits.
      if (!limits.formats.includes(structure.format)) structure.format = DEFAULT_FORMAT;
      if (!limits.templates.includes(structure.template)) structure.template = "classic";
      // Own photos need a photo template: a text-card style would hide them.
      if (ownPhotos.length && isTextTemplate(structure.template)) structure.template = "classic";

      // The plan's slide cap applies however the count was chosen (slider,
      // or "make a 9-slide carousel" in the topic). Say so instead of silently
      // cutting, and have the writer fit the user's whole outline.
      const askedFor = Math.max(requestedSlides ?? 0, structure.num_slides);
      if (structure.num_slides > limits.max_slides) structure.num_slides = limits.max_slides;
      if (askedFor > limits.max_slides) {
        structure.requested_slides = askedFor;
        await send({
          type: "status",
          message: `${limits.label} plan makes up to ${limits.max_slides} slides, so your ${askedFor}-slide idea is condensed into ${limits.max_slides}. Upgrade to Pro for up to 10.`,
          progress: 14,
        });
      }
      if (articleUrl) structure.source_url = articleUrl;
      if (ownPhotos.length) structure.own_photos = ownPhotos.length;

      // User customisations (not LLM-decided) — applied on top of the plan,
      // but only when the plan allows the requested feature.
      structure.accent_color = resolveAccent(accentColor);
      structure.handle = limits.watermark ? resolveHandle(handle) : "";
      // Tweet cards show a name; it's part of the card design, so every plan gets it.
      // Blank name → the account's own name, never a "Your Name" placeholder.
      let cardName = typeof displayName === "string" ? displayName.trim().slice(0, 40) : "";
      if (!cardName && structure.template === "tweet") {
        const u = await currentUser().catch(() => null);
        cardName = ([u?.firstName, u?.lastName].filter(Boolean).join(" ") || u?.username || "").slice(0, 40);
      }
      structure.display_name = cardName;
      structure.text_amount = limits.text_amounts.includes(resolveTextAmount(textAmount))
        ? resolveTextAmount(textAmount)
        : "balanced";
      structure.font_theme = limits.font_themes.includes(resolveFontTheme(fontTheme))
        ? resolveFontTheme(fontTheme)
        : "modern";
      structure.headline_case = resolveHeadlineCase(headlineCase);
      structure.text_align = resolveTextAlign(textAlign);

      // Copy-steering context (who it's for, what it should achieve, emoji level).
      // Stored on the structure so per-slide re-writes stay on-brief.
      const steerAudience = resolveAudience(audience);
      const steerGoal = resolveGoal(goal);
      const steerEmoji = resolveEmoji(emoji);
      structure.audience = steerAudience;
      structure.goal = steerGoal;
      structure.emoji = steerEmoji;
      mark("plan");
      await send({ type: "structure", structure, progress: 16 });

      // ── 3a. Creative brief ───────────────────────────────────────────────
      // Research + art-direction pass: specific facts, a real arc, and ONE
      // cohesive visual world. Grounds the writer for sharper copy + better,
      // more consistent imagery. Resilient — returns null if it can't run.
      await send({ type: "status", message: "AI is researching the sharpest angle…", progress: 18 });
      const textCard = isTextTemplate(structure.template);
      const brief = await developBrief(aiTopic, {
        tone: structure.tone,
        style: structure.style,
        numSlides: structure.num_slides,
        colorMood: structure.color_mood,
        language: resolveLanguage(language),
        audience: steerAudience,
        goal: steerGoal,
        requestedSlides: structure.requested_slides,
      });

      // ── 3b. Write creative content ────────────────────────────────────────
      mark("brief");
      await send({ type: "status", message: "AI is writing creative content…", progress: 24 });
      const content = await writeContent(
        aiTopic,
        structure.tone,
        structure.style,
        structure.post_type,
        structure.num_slides,
        structure.color_mood,
        structure.text_amount,
        resolveLanguage(language),
        brief,
        {
          audience: steerAudience,
          goal: steerGoal,
          emoji: steerEmoji,
          textCard,
          requestedSlides: structure.requested_slides,
          fromArticle: !!articleUrl,
        }
      );
      const { slides: rawSlides, ...contentMeta } = content;
      mark("write");
      await send({ type: "content", content: contentMeta, progress: 32 });

      // ── 4. Create DB record early so we have a post ID ───────────────────
      const post = await createPost({
        user_id: userId,
        topic: dbTopic,
        tone: structure.tone,
        style: structure.style,
        post_type: structure.post_type,
        num_slides: structure.num_slides,
        structure,
        content,
        slides: rawSlides,
      });
      createdPost = post;
      allSlides = rawSlides;

      if (overMonthly) {
        if (!(await consumeBonusPost(userId))) throw new Error("No posts left this month.");
        spent = "bonus";
      } else {
        await incrementUserPostCount(userId);
        spent = "monthly";
      }

      // ── 5. Generate + compose slides ──────────────────────────────────────
      const total = rawSlides.length;
      // Free plans get a branded closing slide appended, so the count the UI
      // counts toward is one higher than the number of AI-generated slides.
      const outroCount = limits.outro_branding ? 1 : 0;
      const displayTotal = total + outroCount;
      // Pre-allocate so parallel writes land in the right index slots
      composedSlides = new Array(total);
      const imageBuffers: { name: string; data: Buffer }[] = new Array(total);

      const fmt = POST_FORMATS[structure.format] ?? POST_FORMATS[DEFAULT_FORMAT];

      const progressBase = 34;
      const progressPerSlide = 56 / total;
      let slidesDone = 0;
      let noPhotoSlides = 0;

      /** Process a single slide: fetch → composite → upload → emit SSE. */
      const processSlide = async (slide: SlideData, i: number) => {
        await send({
          type: "status",
          message: textCard ? `Designing slide ${i + 1}/${total}…` : `Generating image ${i + 1}/${total}…`,
          progress: Math.round(progressBase + slidesDone * progressPerSlide),
        });

        const rendered = await renderSlide({
          slide,
          structure,
          fmt,
          index: i,
          total: displayTotal,
          seed: Math.floor(Math.random() * 1_000_000_000),
          ownPhoto: ownPhotos.length ? ownPhotos[i % ownPhotos.length] : null,
        });

        // Keep the raw background so the user can later re-edit this slide's
        // copy and re-composite without spending another image generation.
        if (rendered.background) await uploadSlideBackground(post.id, i + 1, rendered.background);

        // Wanted a photo but every image service was unavailable → text design.
        if (!textCard && !ownPhotos.length && !rendered.background) noPhotoSlides++;

        const finalBuf = rendered.image;
        const imageUrl = await uploadSlideImage(post.id, i + 1, finalBuf);
        imageBuffers[i] = { name: `slide_${String(i + 1).padStart(2, "0")}.jpg`, data: finalBuf };

        const composedSlide: SlideData = { ...rendered.slide, image_url: imageUrl };
        composedSlides[i] = composedSlide;

        // Slides finish out of order when made in parallel, so progress counts
        // finished slides rather than this slide's position.
        slidesDone++;
        await send({
          type: "slide",
          slide: { ...composedSlide, index: i, total: displayTotal },
          progress: Math.round(progressBase + slidesDone * progressPerSlide),
        });
      };

      if (limits.priority) {
        // ⚡ Creator — all images in parallel (true priority benefit)
        await send({
          type: "status",
          message: "⚡ Priority — generating all images in parallel…",
          progress: 34,
        });
        // allSettled: let every slide finish before surfacing the first error,
        // so the catch block sees the true partial-success state.
        const results = await Promise.allSettled(
          rawSlides.map((slide, i) => processSlide(slide, i))
        );
        const failure = results.find(
          (r): r is PromiseRejectedResult => r.status === "rejected"
        );
        if (failure) throw failure.reason;
      } else {
        // Free / Pro: up to 5 at a time, so a typical 5-slide post is one round of
        // ~2 s image calls. Creator (priority) runs every slide at once above.
        let next = 0;
        const lane = async () => {
          while (next < rawSlides.length) {
            const i = next++;
            await processSlide(rawSlides[i], i);
          }
        };
        const results = await Promise.allSettled(
          Array.from({ length: Math.min(5, rawSlides.length) }, lane)
        );
        const failure = results.find(
          (r): r is PromiseRejectedResult => r.status === "rejected"
        );
        if (failure) throw failure.reason;
      }

      // ── 5b. Branded outro slide (free plan) ───────────────────────────────
      // Rendered locally from vector paths — no image API call, so it costs
      // nothing and adds ~no time. Purely additive: a failure here must never
      // sink an otherwise-successful generation.
      if (outroCount) {
        try {
          await send({ type: "status", message: "Adding your closing slide…", progress: 90 });
          const outroIndex = composedSlides.length;
          const outroBuf = await composeOutroSlide({
            width: fmt.width,
            height: fmt.height,
            accentColor: structure.accent_color,
          });
          const outroUrl = await uploadSlideImage(post.id, outroIndex + 1, outroBuf);
          imageBuffers.push({
            name: `slide_${String(outroIndex + 1).padStart(2, "0")}.jpg`,
            data: outroBuf,
          });

          const outroSlide: SlideData = {
            slide_number: outroIndex + 1,
            headline: "",
            body: "",
            image_prompt: "",
            text_position: "center",
            text_size: "medium",
            image_url: outroUrl,
            is_outro: true,
          };
          composedSlides.push(outroSlide);

          await send({
            type: "slide",
            slide: { ...outroSlide, index: outroIndex, total: displayTotal },
            progress: 91,
          });
        } catch (outroErr) {
          console.error("Outro slide failed (continuing without it):", outroErr);
        }
      }

      // ── 6. Build ZIP (Pro+ only) ───────────────────────────────────────────
      let zipUrl: string | undefined;
      if (PLAN_LIMITS[dbUser.plan].zip_download) {
        await send({ type: "status", message: "Creating ZIP archive…", progress: 92 });
        zipUrl = await uploadZip(post.id, imageBuffers);
      }

      // ── 7. Persist final state ─────────────────────────────────────────────
      await updatePostSlides(post.id, composedSlides, zipUrl);
      mark("slides+zip");
      console.log(`[generate] ${((Date.now() - t0) / 1000).toFixed(1)}s total — ${marks.join(", ")}`);

      // First post by an invited user: both sides get their bonus. Best-effort.
      await rewardReferral(userId).catch((e) => console.error("Referral reward failed:", e));

      await send({
        type: "done",
        progress: 100,
        post: { ...post, slides: composedSlides, zip_url: zipUrl ?? null },
        ...(noPhotoSlides > 0
          ? {
              warning:
                noPhotoSlides >= total
                  ? "The AI photo service is at its daily limit, so this post was designed without photos. Try \"New image\" on a slide later to add one."
                  : `${noPhotoSlides} slide${noPhotoSlides > 1 ? "s" : ""} couldn't get an AI photo and ${noPhotoSlides > 1 ? "were" : "was"} designed as text. Use "New image" on ${noPhotoSlides > 1 ? "them" : "it"} to try again.`,
            }
          : {}),
      });
    } catch (err) {
      console.error("Generate pipeline error:", err);
      const message = err instanceof Error ? err.message : "Generation failed";

      // Don't burn a monthly credit on a failed run: if nothing was produced,
      // remove the empty post and refund the credit. If some slides finished,
      // keep them (post + credit stand) so the user doesn't lose the work.
      let refunded = false;
      try {
        if (createdPost) {
          const finished = composedSlides.filter(Boolean);
          if (finished.length === 0) {
            await deletePost(createdPost.id, userId);
            await deletePostFiles(createdPost.id).catch(() => {});
            if (spent === "bonus") await refundBonusPost(userId);
            else await decrementUserPostCount(userId);
            refunded = true;
          } else {
            // Persist whatever completed, keeping slide order intact.
            await updatePostSlides(
              createdPost.id,
              allSlides.map((s, i) => composedSlides[i] ?? s)
            );
          }
        }
      } catch (cleanupErr) {
        console.error("Generate cleanup error:", cleanupErr);
      }

      await send({
        type: "error",
        error: refunded ? `${message} Your post credit was not used.` : message,
      });
    } finally {
      await writer.close().catch(() => {});
    }
  })();

  return new Response(stream.readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
