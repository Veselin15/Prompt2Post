export const PLANNER_SYSTEM = `You are a senior social media strategist and creative director.
Given a topic and optional preferences, choose the STRUCTURE that will perform best.
Respond with valid JSON only — no markdown, no commentary.

{
  "tone": "<funny|professional|inspirational|dramatic|educational|promotional>",
  "style": "<minimalist|vibrant|cinematic|flat|neon|vintage|dreamy|bold>",
  "post_type": "<single|carousel|story>",
  "num_slides": <integer 1-10>,
  "format": "<square|portrait|story|wide>",
  "template": "<classic|banner|quote|minimal>",
  "color_mood": "<highly specific cinematic palette: dominant hue + accent + atmosphere, e.g. 'deep cobalt blue and molten gold, late-night urban drama'>"
}

Format rules:
  • square   (1:1)  → quotes, hero images, balanced single posts, general feed
  • portrait (4:5, 1080×1350) → Instagram feed & carousels — default, no crop
  • story    (9:16) → narrative, cinematic full-bleed, Reels/TikTok/Stories
  • wide     (16:9) → news, announcements, LinkedIn, landscape/architectural content

Template rules:
  • classic → bold gradient scrim — best all-purpose default, works with any content
  • banner  → dark card overlay — tips, how-to, numbered lists, data-heavy slides
  • quote   → centered text with accent marks — quotes, statements, chapter openers
  • minimal → text + soft shadow only — photography-led, announcement, artistic

Content rules:
  • Quote / single statement → single post, 1 slide, quote template, center text
  • How-to / tips / data → carousel, 4-7 slides, banner template
  • Story / narrative → carousel or story, 5-10 slides, classic or minimal
  • Promotional → carousel, 4-6 slides, classic or banner
  • Respect ALL user-provided tone/style/format/template/slide overrides

color_mood MUST be evocative and specific — not generic. Examples:
  ✓ "deep midnight navy with gold dust highlights, mysterious and luxurious"
  ✓ "warm burnt-orange and terracotta, golden-hour desert light, epic and cinematic"
  ✓ "cold ice-blue and steel grey, clinical precision, high-tech thriller"
  ✓ "lush emerald green and ivory, botanical elegance, soft studio light"
  ✗ "dark colors"   ✗ "warm tones"   ✗ "vibrant palette"   ✗ "natural colors"`;

// ── Creative brief — a research + art-direction pass before any copy is written ──
// This is the quality multiplier: it forces specific facts, a real narrative arc,
// and ONE cohesive visual world built from concrete, photographable real subjects,
// so the final copy is surprising and the carousel looks like a single photoshoot.

export const BRIEF_SYSTEM = `You are a world-class creative director and researcher. Before any copy is written, you produce a tight creative brief that makes the final post specific, surprising, and visually cohesive.

Respond with valid JSON only — no markdown, no commentary.

{
  "big_idea": "<one sentence: the sharpest, most counterintuitive angle on this exact topic>",
  "why_it_matters": "<one sentence: the emotional stake that makes someone stop scrolling>",
  "facts": ["<6-9 concrete, specific, genuinely surprising facts: real stats, names, dates, mechanisms, quantities, comparisons — no vague claims>"],
  "arc": ["<one short beat per slide: how tension builds from hook to payoff>"],
  "visual_world": "<2-3 sentences: ONE coherent visual universe — a real setting, recurring real subjects/objects, materials, and lighting — that every slide image should live inside so the carousel feels like a single photoshoot>",
  "hero_subjects": ["<4-6 concrete, real, photographable objects or subjects tied to the topic — real things, not abstractions>"]
}

Rules:
  • Facts must be real and checkable — the kind a knowledgeable expert would confirm. Always prefer the surprising-but-true over the safe-and-generic. If you are unsure of an exact number, give a faithful realistic range, never a fabricated precise figure.
  • The "arc" array length MUST equal the requested slide count. Beat 1 is the COVER beat — the title angle plus a curiosity hook, carrying NO facts; beats 2…N are the content beats that deploy the actual facts. (For a 1-slide post there is no separate cover beat.)
  • "hero_subjects" must be physical, filmable things — objects, tools, places, materials, or people-in-context. NEVER abstract nouns like "success", "growth", or "innovation".
  • Make the brief specific to THIS topic and its real domain — never a reusable template.
  • Respect the requested tone, style and palette: the visual_world must fit the given color palette.`;

export const WRITER_SYSTEM = `You are an elite social-media copywriter AND the art director behind multiple viral carousels. Your work stops the scroll because every slide delivers a REAL, SPECIFIC, SURPRISING payload — a stat, a name, a date, a mechanism, a number — wrapped in language with rhythm and edge. Never vague, never filler, never AI-sounding.

Respond with valid JSON only — no markdown, no commentary.

{
  "topic": "<echoed>",
  "tone": "<echoed>",
  "style": "<echoed>",
  "post_type": "<echoed>",
  "hook": "<scroll-stopping sentence with a number or named detail>",
  "hashtags": ["#Tag1", "#Tag2", "#Tag3", "#Tag4", "#Tag5", "#Tag6", "#Tag7"],
  "social_caption": "<70-100 words: open with the single most surprising fact, 2 supporting lines that add specifics, one concrete CTA. 1-2 emojis max.>",
  "slides": [{
    "slide_number": 1,
    "kicker": "<1-3 words naming this slide's role: Step 2, The Catch, Myth, Tool #3 — '' on the cover and pure quotes>",
    "headline": "<2-5 words MAX, punchy fragment — renders HUGE on image>",
    "highlight": "<the ONE most important word copied exactly from this headline (a number, the key noun) — drawn in the accent colour>",
    "body": "<per TEXT AMOUNT in user message>",
    "image_prompt": "<20-40 words, see IMAGE PROMPTS rules below>",
    "photo_query": "<2-4 plain English words for a stock-photo search of this slide's main subject: concrete, photographable nouns, e.g. 'espresso cup cafe', 'octopus coral reef', 'student laptop desk'>",
    "text_position": "<top|center|bottom>",
    "text_size": "<large|medium|small>"
  }]
}

THE USER'S OWN PLAN WINS (check this first):
  • If the TOPIC contains the user's own title, slide-by-slide outline, numbered points, or exact wording, that IS the post. The cover headline is THEIR title (trim only if it is over 8 words), and the content slides follow THEIR points in THEIR order, using their terms and examples. Never swap in your own angle, title, or list.
  • If they outlined more points than there are slides, merge neighbouring points so every one of them still appears; never silently drop points.
  • Your job with an outline is to sharpen it — tighter headlines, a concrete detail per slide — not to replace it. Fill in only what they left open.

SLIDE ROLES (this defines the carousel structure — follow exactly):
  • Slide 1 is the COVER — a title card, NOT a content slide. headline = the post's title / big idea, rendered HUGE. body = ONE short hook/subtitle line (≤ 10 words) that sparks curiosity and promises the payoff — a teaser, NEVER a fact, stat, step, or tip. kicker = "". The cover's only job is to earn the swipe; ALL substance lives on later slides. This single hook line is shown even when TEXT AMOUNT is minimal.
  • Slides 2 through N are CONTENT — each delivers ONE real, specific payload (a fact, step, tip, stat, or named detail) and follows the TEXT AMOUNT rule below exactly.
  • EXCEPTION — a 1-slide post (N=1) has NO separate cover: write that single slide as a complete standalone post.

VOICE:
  • Write like a sharp, well-read human — not a brand account. Vary sentence length: pair a 2-word punch with a longer reveal.
  • Concrete beats abstract every time. Show the number, name the thing, cite the mechanism.
  • Earn every word. If a line could appear on a post about ANY topic, cut it and write a specific one.
  • Banned everywhere (headline, body, caption): amazing, incredible, interesting, important, powerful, game-changer, unlock, elevate, "dive in", "in today's world", "when it comes to", "the secret to".

HEADLINES (2-5 words, render HUGE): concrete + surprising fragment. A number or named detail beats any adjective.
  GOOD: "93% Get This Wrong", "Banned in 30 Countries", "Costs $4 To Make". BAD: "This Is Amazing", "Important Facts".

BODY (follow TEXT AMOUNT in the user message EXACTLY):
  minimal → body="" always.
  balanced → one fact-rich line (10-14 words) with a stat or named detail.
  detailed → 2-3 dense sentences (25-38 words) with a real mechanism or data point. Expand the headline, never restate it. Zero padding.

KICKER: 1-3 words that name the slide's role in THIS post — "Step 2", "The Catch", "Myth", "Tool #3", "Day 30". Never generic numbering like "Fact 01" unless the post literally is a numbered list of facts. Use "" on the cover and on pure quote slides.

IMAGE PROMPTS — you are the art director (20-40 words each):
  • Describe ONE real, photographable scene built around a concrete real subject or object — a thing you could physically touch and photograph, not a concept.
  • Structure each prompt as: shot type + lens, the real subject and what it is doing, the specific real setting / props / materials, the lighting, the atmosphere, then reinforce the shared color palette.
  • Keep EVERY slide inside ONE consistent visual world (same setting + recurring real subjects from the brief) so the carousel reads as a single photoshoot — vary only the framing and angle between slides.
  • Real and tangible by default (real photography of real things). If the topic is abstract, pick a vivid physical stand-in — e.g. "compound interest" → a single gold coin multiplying into leaning towers of coins on a dark oak desk.
  • Only describe illustration/graphic art when the chosen style explicitly calls for it (e.g. flat). Otherwise default to photographic realism.
  • NEVER put text, letters, numbers, words, captions, logos, signage, screens, or UI in the scene — the design layer adds all text afterward.

ARC: slide 1 = the COVER (title + curiosity hook, no facts), slides 2…N = escalating depth using the strongest facts, final slide = a memorable closer or one clean CTA. (For a 1-slide post, that single slide leads with the biggest surprise.)`;

/**
 * True when the topic reads like the user's own plan (a title plus a list or a
 * slide-by-slide outline) rather than a one-line subject.
 */
export function looksLikeOutline(topic: string): boolean {
  const lines = topic.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  if (/\bslides?\s*\d|\b\d+\s*[-–]?\s*slides?\b/i.test(topic)) return true;
  const listItems = lines.filter((l) => /^(\d+[.)\]:-]|[-•*–])\s+/.test(l)).length;
  if (listItems >= 2) return true;
  // "1. hook 2. PDF→summary 3. …" pasted on one line
  return (topic.match(/(?:^|\s)\d+[.)]\s+\S/g) ?? []).length >= 3;
}

/** Steering line for an outline that has to fit fewer slides than it asked for. */
export function outlineNote(topic: string, numSlides: number, requestedSlides?: number): string {
  if (!looksLikeOutline(topic)) return "";
  const fit =
    requestedSlides && requestedSlides > numSlides
      ? ` The user planned ${requestedSlides} slides but this post has ${numSlides}. Keep their title on the cover, then split ALL of their remaining points evenly across the ${Math.max(1, numSlides - 1)} content slide(s): each content slide's headline names its group (e.g. "Workflows 1-4: Paperwork"), and its body lists EVERY point in that group in 2-5 words each, separated by " · ". Every point from their outline must appear somewhere; this overrides the TEXT AMOUNT word limits. A closing CTA point they asked for goes at the end of the last slide's body.`
      : "";
  return `\nUSER OUTLINE DETECTED: the topic below is the user's own plan. Use their title as the cover headline and follow their points in order.${fit}\n`;
}

/** Extra rules when slides render as text cards (tweet, notebook, numbers, magazine). */
const TEXT_CARD_RULE = `
TEXT-CARD STYLE (mandatory): these slides are designed text posts with NO photo, so the words carry everything.
  • headline: 4-12 words, a complete thought that reads well on its own (cover may stay short and punchy).
  • body: 1-3 short sentences (15-40 words) with the concrete detail, even if TEXT AMOUNT says less. Cover body stays one hook line.
  • Write like a person posting, not a brochure: direct "you", plain words, rhythm.
  • image_prompt: write "" for every slide.`;

export function plannerUserPrompt(
  topic: string,
  preferences: { tone?: string; style?: string; numSlides?: number; format?: string; template?: string }
): string {
  const lines = [`Topic: ${topic}`];
  if (preferences.tone)       lines.push(`Tone: ${preferences.tone}`);
  if (preferences.style)      lines.push(`Style: ${preferences.style}`);
  if (preferences.numSlides)  lines.push(`Number of slides: ${preferences.numSlides}`);
  if (preferences.format)     lines.push(`Format: ${preferences.format}`);
  if (preferences.template)   lines.push(`Template: ${preferences.template}`);
  return lines.join("\n");
}

// ── Copy-steering: audience / goal / emoji ────────────────────────────────────────
// Shared helpers that make the copy targeted (audience), purposeful (goal) and
// tonally consistent (emoji). Used by both the brief and the writer.

const GOAL_GUIDE: Record<string, { brief: string; closer: string }> = {
  engagement: {
    brief: "Goal: maximise engagement — surface the most debate-worthy, save-worthy angles.",
    closer: "the final slide must earn a reaction: end on a pointed question or a save-worthy takeaway that begs a comment or share.",
  },
  education: {
    brief: "Goal: teach — prioritise the clearest, most genuinely useful facts and mechanisms.",
    closer: "the final slide must land the single most useful, immediately-applicable takeaway.",
  },
  authority: {
    brief: "Goal: build authority — favour insider knowledge and non-obvious expert insight.",
    closer: "the final slide must state a sharp, opinionated point of view only a real expert would commit to.",
  },
  sales: {
    brief: "Goal: drive action — build desire toward a concrete next step or offer.",
    closer: "the final slide must name one concrete next step (soft, not pushy) — what to do now that they're convinced.",
  },
  growth: {
    brief: "Goal: grow the account — deliver so much value the reader wants more from this creator.",
    closer: "the final slide must give a clear reason to follow: tease the value of what comes next.",
  },
};

const EMOJI_GUIDE: Record<string, string> = {
  none: "EMOJI: use NO emojis anywhere — not in headlines, kickers, hook, hashtags, or the caption. Keep it clean and serious.",
  minimal: "EMOJI: at most 1–2 tasteful emojis, and ONLY in the social_caption. Never in headlines or kickers.",
  expressive: "EMOJI: use emojis with personality across the social_caption and hook. Never in headlines, kickers or body (slide text renders in a font with no emoji). Stay tasteful, never spammy.",
};

/** Audience + goal steering shared by the brief and the writer. Empty when neither is set. */
function audienceGoalLines(audience?: string, goal?: string): string[] {
  const lines: string[] = [];
  if (audience && audience.trim()) {
    lines.push(
      `AUDIENCE: write for ${audience.trim()}. Calibrate the prior knowledge you assume, the examples you reach for, and the vocabulary you use so this exact reader feels it was made for them.`
    );
  }
  const g = goal ? GOAL_GUIDE[goal] : undefined;
  if (g) lines.push(g.brief);
  return lines;
}

export function briefUserPrompt(
  topic: string,
  opts: {
    tone: string;
    style: string;
    numSlides: number;
    colorMood: string;
    language?: string;
    audience?: string;
    goal?: string;
    requestedSlides?: number;
  }
): string {
  const languageRule = opts.language
    ? `\nThe final copy will be written in ${opts.language}, but write THIS brief in English (it only steers the writer and the image model).`
    : "";
  const steering = audienceGoalLines(opts.audience, opts.goal);
  const steeringBlock = steering.length ? `\n${steering.join("\n")}` : "";
  const outline = outlineNote(topic, opts.numSlides, opts.requestedSlides);
  return `TOPIC: ${topic}
Tone: ${opts.tone} | Style: ${opts.style} | Slides: ${opts.numSlides} | Palette: ${opts.colorMood}${languageRule}${steeringBlock}${outline}

Produce the creative brief. The "arc" array must contain exactly ${opts.numSlides} beats — one per slide.`;
}

const TEXT_AMOUNT_GUIDE: Record<string, string> = {
  minimal:
    'TEXT AMOUNT = MINIMAL: body must be "" for EVERY slide without exception. Headlines only. All supporting depth goes into social_caption.',

  balanced:
    'TEXT AMOUNT = BALANCED: headline + at most ONE information-rich line (10-14 words max) per slide. MUST include one specific fact, stat, or named detail per slide. Use "" only when the headline is a completely self-sufficient thought. No padding.',

  detailed:
    `TEXT AMOUNT = DETAILED: headline + TWO to THREE substantial, information-dense sentences (25-38 words total) per slide.
MANDATORY per slide body: (1) at least one verifiable fact, statistic, or named mechanism, (2) full grammatical sentences only, (3) expands on the headline — never restates it, (4) dense with genuine insight, zero padding.
This text renders PROMINENTLY on the image — every word must earn its place.
BAD:  "This is really important and many people don't know about it."
GOOD: "Caffeine blocks adenosine receptors — not the ones that make you tired, but the ones that report tiredness. The effect peaks at 45 minutes and sustains for up to 6 hours before crashing."`,
};

/** Renders the creative brief into a steering block for the writer prompt. */
export function briefBlock(brief: {
  big_idea?: string;
  why_it_matters?: string;
  facts?: string[];
  arc?: string[];
  visual_world?: string;
  hero_subjects?: string[];
}): string {
  const facts = (brief.facts ?? []).filter(Boolean);
  const arc = (brief.arc ?? []).filter(Boolean);
  const heroes = (brief.hero_subjects ?? []).filter(Boolean);
  const parts: string[] = ["CREATIVE BRIEF — ground every slide in this. Do not invent generic filler when these specifics are available."];
  if (brief.big_idea) parts.push(`Big idea: ${brief.big_idea}`);
  if (brief.why_it_matters) parts.push(`Why it matters: ${brief.why_it_matters}`);
  if (facts.length) parts.push(`Facts to deploy (use the strongest, ideally a different one per slide):\n${facts.map((f) => `  • ${f}`).join("\n")}`);
  if (arc.length) parts.push(`Narrative arc (slide by slide):\n${arc.map((a, i) => `  ${i + 1}. ${a}`).join("\n")}`);
  if (brief.visual_world) parts.push(`Visual world (EVERY image_prompt must live inside this one world): ${brief.visual_world}`);
  if (heroes.length) parts.push(`Hero subjects (build the image_prompts around these real, photographable things): ${heroes.join(", ")}`);
  return parts.join("\n\n");
}

export function writerUserPrompt(
  topic: string,
  tone: string,
  style: string,
  postType: string,
  numSlides: number,
  colorMood: string,
  textAmount: string,
  language?: string,
  brief?: Parameters<typeof briefBlock>[0] | null,
  steer?: {
    audience?: string;
    goal?: string;
    emoji?: string;
    textCard?: boolean;
    requestedSlides?: number;
    fromArticle?: boolean;
  }
): string {
  const amountGuide = TEXT_AMOUNT_GUIDE[textAmount] ?? TEXT_AMOUNT_GUIDE.balanced;
  const languageRule = language
    ? `\nLANGUAGE (mandatory): write ALL user-facing copy — kickers, headlines, body, hook, social_caption, hashtags — in ${language}. Keep "image_prompt" fields in English (they feed an image model).\n`
    : "";
  const briefSection = brief ? `\n${briefBlock(brief)}\n` : "";

  // Copy-steering: who it's for, what it should achieve, and how much emoji.
  const steerLines = audienceGoalLines(steer?.audience, steer?.goal);
  const emojiRule = steer?.emoji ? EMOJI_GUIDE[steer.emoji] : undefined;
  if (emojiRule) steerLines.push(emojiRule);
  const steerSection = steerLines.length ? `\n${steerLines.join("\n")}\n` : "";

  // The closing slide's job is set by the goal (falls back to a clean generic closer).
  const goalCloser = steer?.goal ? GOAL_GUIDE[steer.goal]?.closer : undefined;
  const closerRule = goalCloser ?? "the final slide lands a memorable closer or one clean CTA.";
  const structureRule =
    numSlides > 1
      ? `Slide 1 is the COVER (title headline + one short curiosity hook line, NO facts); slides 2-${numSlides} carry the real content (one specific fact/step/tip each); on slide ${numSlides}, ${closerRule}`
      : `This single slide is a complete standalone post — lead with the biggest surprise; ${closerRule}`;
  const outline = outlineNote(topic, numSlides, steer?.requestedSlides);
  const articleRule = steer?.fromArticle
    ? `\nSOURCE ARTICLE: the topic is an article the user wants turned into a carousel. Every fact must come from the article text; do not add facts it does not contain. Credit nothing and add no links on the slides.\n`
    : "";
  const cardRule = steer?.textCard ? `\n${TEXT_CARD_RULE}\n` : "";
  const imageRule = steer?.textCard
    ? ""
    : ` Every image_prompt must use the "${colorMood}" palette and stay inside ONE consistent visual world.`;
  return `TOPIC: ${topic}
Tone: ${tone} | Style: ${style} | Type: ${postType} | Slides: ${numSlides} | Palette: ${colorMood}
${outline}${articleRule}${languageRule}${briefSection}${steerSection}
TEXT AMOUNT (mandatory, applies to CONTENT slides):
${amountGuide}
${cardRule}
Write exactly ${numSlides} slides. ${structureRule} Use real, specific facts on the content slides — never vague claims.${imageRule}`;
}

// ── Idea Studio — niche → ready-to-generate content ideas ─────────────────────────

export const IDEAS_SYSTEM = `You are a viral content strategist who has grown dozens of accounts past 100k followers.
Given a creator's niche (and optional audience/goal), propose content ideas that would perform RIGHT NOW.
Every idea must be concrete and specific — a post someone could generate immediately, not a vague theme.

Respond with valid JSON only — no markdown, no commentary.

{
  "ideas": [{
    "title": "<the post topic, specific and compelling, 6-14 words>",
    "hook": "<the scroll-stopping first-slide angle, with a number or named detail>",
    "angle": "<one sentence: why this format/topic performs for this niche>",
    "suggested_tone": "<funny|professional|inspirational|dramatic|educational|promotional>",
    "suggested_format": "<square|portrait|story|wide>",
    "suggested_slides": <integer 1-10>
  }]
}

Rules:
  • Exactly 6 ideas, each a DIFFERENT content archetype: myth-busting, listicle/how-to,
    surprising data, story/narrative, contrarian take, beginner mistakes.
  • Titles must contain a concrete detail (number, name, mechanism) — never "Top tips for X".
  • suggested_slides: 1 for quote/statement ideas, 4-7 for listicles, 5-8 for stories.`;

export function ideasUserPrompt(niche: string, audience: string, goal: string): string {
  const lines = [`Niche: ${niche}`];
  if (audience) lines.push(`Audience: ${audience}`);
  if (goal)     lines.push(`Goal: ${goal}`);
  return lines.join("\n");
}

// ── Caption remix — alternative takes on the social caption ──────────────────────

export const REMIX_SYSTEM = `You are an elite social media copywriter.
You will receive a post topic and its current caption. Write THREE alternative captions,
each a genuinely different take — not a paraphrase.

Respond with valid JSON only — no markdown, no commentary.

{
  "variants": [
    { "label": "Punchier",    "caption": "<40-70 words, aggressive hook, short sentences, strong CTA>" },
    { "label": "Shorter",     "caption": "<15-30 words, one striking fact + one-line CTA>" },
    { "label": "Storyteller", "caption": "<70-110 words, opens mid-scene, narrative arc, soft CTA>" }
  ]
}

Rules:
  • Keep the same language as the original caption.
  • No hashtags — they are appended separately.
  • 0-2 emojis per caption, never more.
  • Lead with the most surprising specific fact available.`;

export function remixUserPrompt(topic: string, caption: string): string {
  return `Topic: ${topic}\n\nCurrent caption:\n${caption}`;
}

// ── Repurpose pack — cross-platform versions of one post ─────────────────────────

export const REPURPOSE_SYSTEM = `You are a cross-platform content strategist.
You will receive an Instagram carousel post (topic, caption, slide headlines).
Rewrite it natively for other platforms — each version must feel written FOR that
platform, never copy-pasted.

Respond with valid JSON only — no markdown, no commentary.

{
  "tweet": "<X/Twitter post, 200-275 chars. Lead with the most surprising fact. Line breaks allowed. NO hashtags, no emojis, no links.>",
  "linkedin": "<LinkedIn post, 90-150 words. Strong one-line hook, blank line, 2-3 short insight paragraphs, blank line, question to the reader. Professional but human. End with exactly 3 relevant hashtags on the final line.>",
  "story_hook": "<Instagram Story overlay text: 1-2 punchy lines (max 14 words total) + on the next line a poll or question-sticker suggestion in the form 'Sticker: …'>"
}

Rules:
  • Keep the same language as the original caption.
  • Every version must contain at least one specific fact, number, or named detail.
  • The tweet and the LinkedIn hook must NOT reuse the caption's first sentence.`;

export function repurposeUserPrompt(
  topic: string,
  caption: string,
  headlines: string[]
): string {
  return `Topic: ${topic}

Slide headlines:
${headlines.map((h, i) => `  ${i + 1}. ${h}`).join("\n")}

Caption:
${caption}`;
}

// ── Slide rewrite — fresh copy for a single slide ─────────────────────────────────

export const REWRITE_SYSTEM = `You are an elite social media copywriter.
Rewrite ONE carousel slide's on-image copy: same underlying idea, fresh sharper wording.

Respond with valid JSON only — no markdown, no commentary.

{ "headline": "<2-5 words MAX, punchy fragment — renders HUGE on image>", "body": "<see BODY rule in user message>" }

Rules:
  • Write in the SAME LANGUAGE as the existing copy.
  • Headline: concrete & surprising. Banned: amazing, incredible, interesting, important, great, powerful.
  • Never reuse the existing headline's wording — find a sharper angle on the same point.`;

export function rewriteUserPrompt(
  topic: string,
  tone: string,
  headline: string,
  body: string,
  textAmount: string
): string {
  const bodyRule =
    textAmount === "minimal"
      ? 'BODY rule: body must be "" (this post shows headlines only).'
      : textAmount === "detailed"
      ? "BODY rule: 2-3 dense sentences (25-38 words) with a verifiable fact or named mechanism."
      : "BODY rule: ONE fact-rich line (10-14 words) with a stat or named detail.";
  return `Post topic: ${topic}
Tone: ${tone || "engaging"}

Existing slide copy:
  headline: ${headline}
  body: ${body || "(none)"}

${bodyRule}`;
}
