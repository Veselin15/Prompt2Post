import type { Article } from "./articles";

/**
 * Long-form guides (December 2026). Each one is written to be useful on its
 * own, with concrete examples and checklists, so the blog reads as a real
 * resource rather than a set of landing pages.
 */
export const GUIDE_ARTICLES: Article[] = [
  // Primary query: "instagram carousel hook" / "first slide carousel"
  {
    slug: "instagram-carousel-hooks",
    title: "How to write a carousel hook that earns the swipe (with 30 examples)",
    description:
      "The first slide decides whether anyone sees the rest. Learn the five hook patterns that work on Instagram carousels, how to test them, and 30 examples you can adapt.",
    datePublished: "2026-12-19",
    readMinutes: 9,
    keywords: [
      "instagram carousel hook",
      "carousel first slide",
      "instagram hook examples",
      "how to write a hook",
    ],
    intro: [
      "A carousel is only as strong as its first slide. In the feed, that slide competes with every Reel, photo and ad around it, and the viewer gives it a fraction of a second. If it doesn't create a reason to swipe, the nine slides of great content behind it might as well not exist.",
      "This guide breaks down what a hook actually has to do, the five patterns that reliably work, the mistakes that quietly kill reach, and 30 example hooks across different niches that you can adapt today.",
    ],
    sections: [
      {
        heading: "What a carousel hook has to do",
        paragraphs: [
          "A good hook does three jobs at once. It tells the right person \"this is for you\", it promises a specific payoff, and it leaves a gap that can only be closed by swiping. Miss any one of the three and the slide becomes decoration.",
          "Notice what isn't on that list: being clever. Wordplay and vague intrigue (\"You won't believe this…\") feel exciting to write but rarely say who the post is for or what they'll get. Clarity beats cleverness almost every time, because the viewer is deciding in less time than it takes to decode a pun.",
        ],
        list: [
          "Audience signal: a word or phrase that makes your reader recognise themselves (\"first-time founders\", \"if you meal prep on Sundays\").",
          "Specific payoff: a number, an outcome, a before/after, or a named problem being solved.",
          "Open loop: the answer lives on the next slides, not on the cover.",
        ],
      },
      {
        heading: "The five hook patterns that work",
        paragraphs: [
          "Almost every high-performing carousel cover is a variation on one of these five patterns. Knowing them turns hook writing from staring at a blank slide into choosing a template and filling it in.",
        ],
        list: [
          "The numbered list: \"7 pricing mistakes that keep freelancers broke\". Numbers set expectations and make the swipe feel finite.",
          "The mistake: \"You're stretching wrong before your runs\". It challenges the reader and implies a correction is coming.",
          "The outcome: \"How I cut my grocery bill by a third without couponing\". It leads with a result people want and promises the method.",
          "The contrast: \"Beginner vs. pro portrait lighting\". Side-by-side comparisons are naturally swipeable because each slide is a new pair.",
          "The direct question: \"Is your bio losing you followers?\". It works when the honest answer for most readers is \"maybe\", which makes them check.",
        ],
        ordered: true,
      },
      {
        heading: "Make the cover readable at thumbnail size",
        paragraphs: [
          "Most people meet your carousel in a moving feed on a phone, and some meet it as a small square on your profile grid. Your hook has to survive both.",
          "Keep the headline short enough to read in one glance: six to ten words is a sensible ceiling. Use one strong typeface at a large size, high contrast between text and background, and keep the text inside the middle of the canvas so the grid crop doesn't cut it. If you need a second line of context, make it visibly smaller so the eye still lands on the headline first.",
          "A busy background photo is the most common way a good hook gets lost. If the image matters, darken or blur the area behind the text, or give the text a solid panel.",
        ],
      },
      {
        heading: "Slide two is part of the hook",
        paragraphs: [
          "Instagram can show a carousel again starting from the second slide to people who scrolled past the first. That means slide two is effectively a second cover. Treat it as one.",
          "A strong slide two restates the promise in different words or delivers the first quick win immediately. Avoid using it for a long intro, a definition, or \"Let me explain…\". Readers who arrive there have already shown mild interest; reward it straight away.",
        ],
      },
      {
        heading: "30 hook examples you can adapt",
        paragraphs: [
          "Swap the niche details for your own. The structure is what does the work.",
        ],
        list: [
          "Fitness: \"5 reasons you're sore for days (and how to fix each)\"",
          "Fitness: \"The 20-minute workout I give every busy client\"",
          "Fitness: \"Stop doing crunches. Do these 4 moves instead\"",
          "Nutrition: \"High-protein breakfasts that take under 5 minutes\"",
          "Nutrition: \"What 100 g of protein actually looks like\"",
          "Finance: \"Your first budget, in 6 slides\"",
          "Finance: \"3 money habits I wish I started at 22\"",
          "Finance: \"Renting vs. buying: the costs nobody lists\"",
          "Real estate: \"7 things to check before you make an offer\"",
          "Real estate: \"Why your home isn't selling (it's usually one of these)\"",
          "Coaching: \"The question that ends most of my client's procrastination\"",
          "Coaching: \"How to say no to a client without losing them\"",
          "Marketing: \"Your bio in 3 lines: a fill-in-the-blank template\"",
          "Marketing: \"We tested 4 posting times. Here's what changed\"",
          "Marketing: \"The landing page checklist we use for every client\"",
          "Travel: \"Lisbon in 48 hours without the tourist traps\"",
          "Travel: \"What I'd pack for 2 weeks with only a carry-on\"",
          "Food: \"5 sauces that make any weeknight dinner better\"",
          "Food: \"The pantry staples I never run out of\"",
          "Beauty: \"Your skincare order matters. Here's the right one\"",
          "Beauty: \"Drugstore vs. luxury: where the money is worth it\"",
          "Photography: \"Phone portraits that look professional: 6 settings\"",
          "Photography: \"Beginner vs. pro: the same scene, 4 ways\"",
          "E-commerce: \"How our best-selling product is made\"",
          "E-commerce: \"Gift guide: 8 ideas under $30\"",
          "Productivity: \"The weekly review that saves me 5 hours\"",
          "Productivity: \"3 apps I deleted and what replaced them\"",
          "Career: \"Rewrite your CV summary in 3 steps\"",
          "Career: \"Questions to ask at the end of every interview\"",
          "Education: \"Explain compound interest to a 10-year-old\"",
        ],
      },
      {
        heading: "Mistakes that quietly kill a good hook",
        list: [
          "Leading with your logo or name. Branding belongs in a corner, not as the headline.",
          "Giving the whole answer on the cover. If \"Drink more water\" is the entire tip, there's no reason to swipe.",
          "Using jargon the reader doesn't know yet. Write for the person one step behind you, not your peers.",
          "Changing the promise inside the post. If the cover says seven tips, deliver seven, numbered.",
          "Writing the hook last in a hurry. Write three to five hook options first, then build the slides for the strongest one.",
        ],
      },
      {
        heading: "How to test hooks without guessing",
        paragraphs: [
          "Hooks are the cheapest part of a carousel to experiment with, because the rest of the post can stay the same. When a carousel underperforms but you still believe in the content, repost it weeks later with a new cover and a reworked slide two.",
          "Judge hooks by how many people who saw the post went on to engage with it, not by raw likes. In Instagram's insights, compare reach with saves and shares. A cover that brings in many viewers but few saves is attracting the wrong audience or over-promising; one with modest reach but a high save rate is a keeper worth reusing as a pattern.",
          "Keep a simple swipe file: every time a cover performs well for you, or stops you in your own feed, save it and note which of the five patterns it uses. Within a month you'll know which patterns suit your audience.",
        ],
      },
      {
        heading: "Where AI helps, and where it doesn't",
        paragraphs: [
          "AI is genuinely good at generating many hook variations quickly and at applying the patterns above consistently. Prompt2Post, for example, builds a brief with an angle and audience before writing, so the cover and slide two are planned together rather than bolted on.",
          "What AI can't supply is your specific experience: the result you got, the mistake you made, the number from your own business. The best hooks combine a proven pattern with one detail only you could know. Use the tool for the structure and the drafts, then add that detail yourself.",
        ],
      },
    ],
    takeaway:
      "A hook needs an audience signal, a specific payoff and an open loop. Pick one of the five patterns, keep it short and readable at thumbnail size, treat slide two as a second cover, and test new covers on content you still believe in.",
  },

  // Primary query: "instagram caption ideas" / "how to write instagram captions"
  {
    slug: "how-to-write-instagram-captions",
    title: "How to write Instagram captions that get read: a practical framework",
    description:
      "A simple caption structure for carousels and posts: the first line, the body, the call to action and hashtags, with templates and examples you can reuse.",
    datePublished: "2026-12-19",
    readMinutes: 8,
    keywords: [
      "how to write instagram captions",
      "instagram caption ideas",
      "instagram caption structure",
      "caption call to action",
    ],
    intro: [
      "On a carousel, the slides do most of the persuading. The caption's job is different: it gives context, adds the detail that didn't fit on the slides, and tells the reader what to do next. A weak caption won't sink a great carousel, but a strong one turns readers into savers, sharers and followers.",
      "Here is a structure that works for almost every post, plus templates and examples you can adapt.",
    ],
    sections: [
      {
        heading: "The first line is the only line most people see",
        paragraphs: [
          "Instagram truncates captions after the first line or two with a \"more\" link. Everything after that is only read by people who chose to tap. So the opening line has to stand alone and earn the tap.",
          "Good first lines tend to do one of three things: extend the hook from the cover with a new detail, state a strong opinion, or speak directly to a situation the reader is in. Avoid opening with \"In today's post…\" or a string of emojis; they use your most valuable space to say nothing.",
        ],
        list: [
          "Extend: \"Number 4 is the one most beginners skip, and it's the one that matters.\"",
          "Opinion: \"Posting every day is overrated. Posting the right thing twice a week isn't.\"",
          "Situation: \"If your listings get views but no viewings, read this before you lower the price.\"",
        ],
      },
      {
        heading: "The body: add something the slides don't",
        paragraphs: [
          "Repeating the slides word for word in the caption wastes the reader's time. Use the body for what the slides couldn't hold: the story behind the tip, an example, a nuance, or the reason you're sharing it now.",
          "Short paragraphs are easier to read on a phone than a single block. One to three sentences per paragraph, with a line break between them, keeps the caption scannable. Lists work well too when you're adding extra tips.",
          "A useful rule: if someone read only the caption and never swiped, they should still understand what the post is about and why it matters.",
        ],
      },
      {
        heading: "One clear call to action",
        paragraphs: [
          "Every post should ask for one thing. Asking people to like, comment, share, save, follow and visit your link all at once usually results in none of them.",
          "Match the call to action to the content. Reference material like checklists and guides suits \"Save this for later\". Relatable or opinionated posts suit \"Send this to someone who…\". Questions with easy answers invite comments. Product or service posts can point to the link in your bio.",
        ],
        list: [
          "Save: \"Save this before your next shoot.\"",
          "Share: \"Send this to the friend who's always over budget.\"",
          "Comment: \"Which one are you trying first? Tell me the number.\"",
          "Follow: \"Follow for one practical pricing tip every week.\"",
          "Click: \"The full template is free at the link in my bio.\"",
        ],
      },
      {
        heading: "Hashtags and keywords",
        paragraphs: [
          "Instagram search increasingly reads the words in your caption, not just hashtags. Naturally including the terms people would search for (\"meal prep\", \"first apartment budget\", \"wedding photography tips\") helps the post be found.",
          "Hashtags now work best as a few precise topic labels rather than a long block. Our guide to Instagram hashtags covers how many to use and how to choose them. Put them at the end of the caption so they don't interrupt the reading.",
        ],
      },
      {
        heading: "How long should a caption be?",
        paragraphs: [
          "There's no single right length. Instagram allows up to 2,200 characters, but the right length is however long it takes to add value and no longer.",
          "Carousels with dense slides often do well with short captions: a strong first line, two or three lines of context and a call to action. Personal stories, opinion pieces and posts that teach something nuanced can justify longer captions, as long as each paragraph earns its place. If you can delete a sentence without losing anything, delete it.",
        ],
      },
      {
        heading: "Three reusable caption templates",
        paragraphs: [
          "Templates stop you from starting from zero every time. Fill in the brackets and edit until it sounds like you.",
        ],
        list: [
          "The teaching caption: [First line that extends the hook]. [Why this matters / who it's for]. [One extra tip or example not in the slides]. [Call to action]. [3–5 hashtags]",
          "The story caption: [The moment or mistake that started it]. [What you tried]. [What changed]. [The lesson, in one line]. [Question for the reader]",
          "The opinion caption: [Your strong statement]. [The common belief you disagree with]. [Your reasoning in 2–3 short points]. [Invite people to disagree in the comments]",
        ],
      },
      {
        heading: "Write in your own voice",
        paragraphs: [
          "Captions are where personality shows. Read your caption out loud: if it sounds like a press release, rewrite it the way you'd explain it to a friend. Contractions, short sentences and the occasional opinion make a caption feel human.",
          "If you use AI to draft captions, treat the draft as a starting point. Prompt2Post generates a caption and hashtags with every carousel, and a Brand Kit can set the tone, but the first line and one personal detail are always worth writing yourself.",
        ],
      },
      {
        heading: "A quick caption checklist",
        list: [
          "Does the first line make sense on its own and earn the tap?",
          "Does the body add something the slides don't?",
          "Is there exactly one call to action, matched to the content?",
          "Are the main search terms written naturally in the text?",
          "Are hashtags few, specific and at the end?",
          "Does it sound like a person when read aloud?",
        ],
      },
    ],
    takeaway:
      "Spend most of your effort on the first line, use the body to add what the slides don't, ask for one thing, and write it the way you'd say it. Templates make it fast; your own detail makes it work.",
  },

  // Primary query: "instagram carousel design tips"
  {
    slug: "instagram-carousel-design-tips",
    title: "Carousel design for non-designers: 12 rules for clean, readable slides",
    description:
      "Typography, contrast, layout and consistency rules that make Instagram carousels look professional, even if you've never studied design.",
    datePublished: "2026-12-19",
    readMinutes: 9,
    keywords: [
      "instagram carousel design",
      "carousel design tips",
      "instagram post design for beginners",
      "carousel typography",
    ],
    intro: [
      "You don't need to be a designer to make carousels that look professional. Most of the difference between an amateur carousel and a polished one comes down to a handful of decisions made consistently: one or two fonts, enough contrast, generous spacing, and the same layout from slide to slide.",
      "Here are twelve rules that cover nearly everything. Follow them and your carousels will be easier to read, look more trustworthy and be more recognisable in the feed.",
    ],
    sections: [
      {
        heading: "Typography",
        paragraphs: [
          "Text is the content of most carousels, so typography carries most of the design.",
        ],
        list: [
          "Rule 1: Use at most two typefaces. One for headlines, one for body text, or one family in two weights. More than that looks chaotic.",
          "Rule 2: Make text bigger than feels necessary. Slides are viewed on phones at arm's length. Headlines should be large and body text comfortably readable without zooming.",
          "Rule 3: Keep lines short. Around 30 to 40 characters per line is easy to read on a slide. Long lines across the full width tire the eye.",
          "Rule 4: Limit text per slide. One idea per slide, ideally under 30 words. If a slide needs more, split it into two.",
        ],
      },
      {
        heading: "Colour and contrast",
        list: [
          "Rule 5: Choose a small palette. One background colour (or two that alternate), one text colour and one accent colour for emphasis are enough for a whole account.",
          "Rule 6: Check contrast. Dark text on a light background or light text on a dark background. Mid-grey on mid-blue might look stylish on your monitor and disappear on a phone in sunlight.",
          "Rule 7: Use the accent colour sparingly. Highlight the one word or number per slide that matters most. If everything is highlighted, nothing is.",
        ],
      },
      {
        heading: "Layout and spacing",
        list: [
          "Rule 8: Leave margins. Keep text away from the edges, both for breathing room and because Instagram's interface and grid crop can cover the outer areas.",
          "Rule 9: Keep elements in the same place on every slide. If the headline sits top-left on slide two, it should sit top-left on slide seven. Consistent placement lets readers focus on the content rather than hunting for it.",
          "Rule 10: Align everything to something. Left-aligned text is easier to read than centred text for anything longer than a headline. Pick an alignment and stick to it.",
        ],
      },
      {
        heading: "Images and visuals",
        paragraphs: [
          "Photos and illustrations make carousels more engaging, but they compete with text. Whenever text sits on top of an image, make sure it stays readable: darken the image, add a gradient behind the text, use a solid panel, or place the text in an area of the image with little detail.",
          "Use images that support the point of the slide rather than decorate it. A photo of the actual dish, the actual room or the actual result is more convincing than a generic stock image.",
        ],
      },
      {
        heading: "Consistency across posts",
        list: [
          "Rule 11: Build a simple brand kit. Write down your fonts, colours, logo placement and the tone of your copy, and use them on every post. Over time people will recognise your carousels in the feed before they see your name.",
          "Rule 12: Design the first and last slide as templates. The cover (hook) and the final slide (call to action) appear in every carousel. Designing them once and reusing the layout saves time and strengthens recognition.",
        ],
      },
      {
        heading: "Common design mistakes",
        list: [
          "Text that runs into the edges or behind the Instagram interface.",
          "A different font, colour or layout on every slide.",
          "Light text on a busy photo with no overlay.",
          "Paragraphs of small text that look like a screenshot of a document.",
          "Too many emojis or icons, which make slides look cluttered.",
          "Low-resolution images that look blurry on modern phone screens.",
        ],
      },
      {
        heading: "The right size to export",
        paragraphs: [
          "Export at 1080 pixels wide. For most carousels the 4:5 portrait size (1080 × 1350) uses the most screen space in the feed. Every slide in a carousel must share the same aspect ratio. Our carousel size guide covers all formats and safe zones in detail.",
        ],
      },
      {
        heading: "A five-minute review before you post",
        paragraphs: [
          "Before publishing, look at every slide on your phone, not on your computer. Then check:",
        ],
        list: [
          "Can I read every slide without zooming?",
          "Is the cover readable as a small square on the grid?",
          "Do all slides use the same fonts, colours and layout?",
          "Is there one idea per slide?",
          "Does the last slide tell people what to do next?",
        ],
        ordered: true,
      },
      {
        heading: "Doing it faster",
        paragraphs: [
          "Applying these rules by hand is mostly about discipline, which is why templates and tools help. Prompt2Post applies a consistent layout, real typography and your Brand Kit colours automatically, so every slide follows the same system. Whatever tool you use, the rules above are what to check the output against.",
        ],
      },
    ],
    takeaway:
      "Two fonts, a small palette with strong contrast, generous margins, one idea per slide and the same layout on every slide. Consistency, not artistic talent, is what makes carousels look professional.",
  },

  // Primary query: "repurpose blog post into instagram carousel"
  {
    slug: "repurpose-content-into-instagram-carousels",
    title: "How to turn a blog post, newsletter or video into Instagram carousels",
    description:
      "A step-by-step method for repurposing long-form content into several carousels, with examples of how one article becomes a week of Instagram posts.",
    datePublished: "2026-12-19",
    readMinutes: 8,
    keywords: [
      "repurpose content for instagram",
      "blog post to instagram carousel",
      "content repurposing",
      "newsletter to instagram",
    ],
    intro: [
      "If you already write a blog, send a newsletter, record a podcast or make YouTube videos, you are sitting on months of Instagram content. Long-form pieces are full of lists, frameworks, stories and opinions, and each of those can become its own carousel.",
      "Repurposing isn't copy and paste. A carousel is a different format with different rules. This guide walks through how to extract the right ideas and reshape them so they work on Instagram.",
    ],
    sections: [
      {
        heading: "Why repurposing works",
        paragraphs: [
          "Most of your Instagram audience has never read your blog or heard your podcast. To them, the ideas are new. And the hard part of content, having something worth saying, is already done. Repurposing takes an idea you've already validated and gives it a second life in front of different people.",
          "It also helps the original piece. A carousel that teaches one part of an article, with a call to action to read the rest, can send interested readers back to your site or newsletter.",
        ],
      },
      {
        heading: "Step 1: Mine the original for carousel-sized ideas",
        paragraphs: [
          "Read through the piece and mark every section that could stand alone. You're looking for self-contained units of value, not the whole article compressed into ten slides.",
        ],
        list: [
          "Lists: \"5 tools I use\", \"7 mistakes\", \"3 steps\". These map directly onto slides.",
          "Frameworks: any process or model with named parts.",
          "Before and after: a transformation, a rewrite, a comparison.",
          "Stories: a specific moment with a lesson at the end.",
          "Strong opinions: a sentence you'd expect people to argue with.",
          "Data and examples: one surprising number or a worked example.",
        ],
      },
      {
        heading: "Step 2: Pick one idea per carousel",
        paragraphs: [
          "The most common repurposing mistake is trying to fit an entire 2,000-word article into one carousel. The result is dense slides that summarise everything and teach nothing.",
          "Instead, one article typically yields three to six carousels, each focused on a single idea. A long guide to starting a vegetable garden might become \"5 vegetables that are almost impossible to kill\", \"How to read a seed packet\", \"The watering mistake that kills seedlings\" and \"What to plant in a small balcony\".",
        ],
      },
      {
        heading: "Step 3: Rewrite for the format",
        paragraphs: [
          "Blog writing builds context slowly. Carousels can't. Rewrite each idea for the slide format:",
        ],
        list: [
          "Write a new hook for the cover. The article's headline rarely works as-is.",
          "Cut every sentence to its shortest useful form. Aim for one idea per slide and under 30 words.",
          "Turn paragraphs into steps, lists or comparisons wherever possible.",
          "Replace references to \"this article\" or \"as I mentioned above\".",
          "End with a call to action that makes sense on Instagram: save, share, comment or read more via the link in bio.",
        ],
        ordered: true,
      },
      {
        heading: "Step 4: Use the caption to bridge back",
        paragraphs: [
          "The caption is where you connect the carousel to the original. Add a line of extra context and, if relevant, point people to the full piece: \"This is one section of my full guide to balcony gardening. The rest is linked in my bio.\" Keep it genuine and optional; the carousel should be complete on its own.",
        ],
      },
      {
        heading: "Worked example: one newsletter, one week of posts",
        paragraphs: [
          "Imagine a 1,500-word newsletter titled \"What I learned from my first year freelancing\". Here's how it could become a week of carousels:",
        ],
        list: [
          "Monday: \"5 things I'd tell myself before going freelance\" (list from the intro).",
          "Tuesday: \"How I priced my first project, and why it was wrong\" (story).",
          "Wednesday: \"Hourly vs. project pricing: a side-by-side\" (comparison).",
          "Thursday: \"The client onboarding checklist I use now\" (framework).",
          "Friday: \"Freelancing isn't freedom. It's a different job.\" (opinion).",
        ],
      },
      {
        heading: "Video and podcasts",
        paragraphs: [
          "Video and audio work the same way once you have a transcript. Most recording and editing tools can produce one automatically. Skim it for the moments where you explained something clearly, listed steps or told a story, and treat those as your raw material.",
          "Spoken language is looser than written language, so expect to tighten the wording more. A five-minute explanation in a podcast may become a crisp six-slide carousel.",
        ],
      },
      {
        heading: "Keep it fresh",
        paragraphs: [
          "Space repurposed carousels out between your other posts, and don't worry about repeating yourself. People need to hear an idea several times before it sticks, and your audience changes over time.",
          "Tools can speed up the reshaping. In Prompt2Post you can paste a topic or a key idea from your article and get a structured carousel draft, then edit the slides so the examples and voice are yours. The method above is what makes the result good: one idea, a new hook, short slides and a clear call to action.",
        ],
      },
    ],
    takeaway:
      "Don't compress a whole article into one carousel. Mine it for self-contained ideas, give each its own hook and short slides, and use the caption to link back. One good long-form piece can fill a week.",
  },

  // Primary query: "instagram content pillars"
  {
    slug: "instagram-content-pillars",
    title: "Instagram content pillars: how to choose them (with examples by niche)",
    description:
      "What content pillars are, how to pick three to five that fit your audience and goals, and example pillars for coaches, creators, local businesses and brands.",
    datePublished: "2026-12-19",
    readMinutes: 8,
    keywords: [
      "instagram content pillars",
      "content pillars examples",
      "what to post on instagram",
      "content strategy for instagram",
    ],
    intro: [
      "\"What should I post?\" is the question that stalls more Instagram accounts than any algorithm change. Content pillars answer it in advance. They're the three to five recurring themes your account is about, and once you have them, every post idea has a home and every blank calendar has a starting point.",
      "This guide explains how to choose pillars that serve both your audience and your goals, with examples for different kinds of accounts.",
    ],
    sections: [
      {
        heading: "What a content pillar is",
        paragraphs: [
          "A content pillar is a broad, recurring topic that you post about regularly. It's bigger than a single post and smaller than your whole niche. A personal trainer's niche might be fitness, while their pillars might be home workouts, nutrition basics, mindset and client results.",
          "Pillars give your account a recognisable shape. New visitors can tell from your grid what they'll get by following, and you get a reliable framework for coming up with ideas.",
        ],
      },
      {
        heading: "Start with your audience's problems",
        paragraphs: [
          "Good pillars sit where what your audience needs overlaps with what you can credibly talk about. Start by listing the questions, frustrations and goals your ideal follower has. Look at the comments and messages you already get, questions clients ask, and search suggestions for your topic.",
          "Group the list into themes. Usually three to five clusters emerge naturally. Those clusters are your candidate pillars.",
        ],
      },
      {
        heading: "Balance your pillars by purpose",
        paragraphs: [
          "A healthy mix includes pillars that do different jobs. If every pillar is educational, people learn from you but don't know you. If every pillar is promotional, people stop listening.",
        ],
        list: [
          "Teach: practical tips, how-tos and explanations. These are the most saved and shared posts.",
          "Connect: your story, behind the scenes, opinions and values. These build trust and make people follow a person, not just a topic.",
          "Prove: results, case studies, testimonials and examples of your work.",
          "Offer: your products, services or links, presented as the natural next step.",
        ],
      },
      {
        heading: "Example pillars by type of account",
        list: [
          "Fitness coach: home workouts, simple nutrition, mindset and habits, client transformations.",
          "Food blogger: quick weeknight recipes, ingredient guides, kitchen techniques, behind the scenes.",
          "Real estate agent: buying and selling tips, neighbourhood guides, market explainers, listings and sold stories.",
          "Business coach: pricing and sales, productivity systems, founder stories, client wins.",
          "E-commerce brand: how to use the product, how it's made, customer stories, launches and offers.",
          "Photographer: photography tips, before and after edits, gear and settings, portfolio and bookings.",
          "Finance creator: budgeting basics, investing explained simply, money mindset, tools and templates.",
        ],
      },
      {
        heading: "How many pillars, and how often?",
        paragraphs: [
          "Three to five is the practical range. Fewer than three can feel repetitive; more than five starts to blur what your account is about.",
          "You don't need a rigid rotation, but rough proportions help. A common starting split is to spend most of your posts on teaching, a meaningful share on connecting and proving, and a small share on offers. Adjust based on what your insights show.",
        ],
      },
      {
        heading: "Turning pillars into a content calendar",
        paragraphs: [
          "Once you have pillars, brainstorm five to ten post ideas under each. That alone gives you 20 to 50 ideas, enough for several months.",
          "Then assign pillars to days or weeks so the mix stays balanced. Our guide to planning a month of Instagram content in an afternoon walks through this process step by step. Prompt2Post's Idea Studio can also suggest post ideas from a pillar or niche when you get stuck.",
        ],
      },
      {
        heading: "Review your pillars every quarter",
        paragraphs: [
          "Pillars aren't permanent. Every few months, look at which posts were saved, shared and commented on most, and which pillar they belong to. Double down on pillars that consistently perform, rethink the ones that never do, and add new ones as your business or interests evolve.",
          "Pay attention to which pillar brings in followers who become customers or clients, not just which gets the most likes. The goal is an audience that cares about what you actually offer.",
        ],
      },
    ],
    takeaway:
      "Pick three to five pillars where your audience's problems meet your expertise, balance them across teaching, connecting, proving and offering, and brainstorm ideas under each. Review every quarter and follow the data.",
  },

  // Primary query: "instagram insights carousel" / "instagram analytics explained"
  {
    slug: "instagram-insights-for-carousels",
    title: "Instagram insights for carousels: which numbers matter and what to do with them",
    description:
      "A plain-English guide to reach, saves, shares, profile visits and follows in Instagram insights, and how to use them to make better carousels.",
    datePublished: "2026-12-19",
    readMinutes: 8,
    keywords: [
      "instagram insights explained",
      "instagram analytics carousel",
      "instagram saves and shares",
      "instagram reach",
    ],
    intro: [
      "Instagram gives every professional account a detailed set of insights for each post. Most people glance at the like count and move on, which means they miss the numbers that actually explain why a carousel worked or didn't.",
      "This guide explains the metrics that matter most for carousels, what they tell you, and a simple routine for turning them into better posts.",
    ],
    sections: [
      {
        heading: "First: switch to a professional account",
        paragraphs: [
          "Insights are only available on creator and business accounts. Switching is free and can be done in your account settings. Once switched, open any post and tap \"View insights\" to see its numbers. Insights apply from the moment you switch, so older posts may have limited data.",
        ],
      },
      {
        heading: "Reach and views",
        paragraphs: [
          "Reach is the number of unique accounts that saw your post. Views count how many times it was seen, including repeat views. For carousels, repeat views are common because people swipe back or return to a saved post.",
          "Reach tells you how far the post travelled, but not whether it was good. A post can reach many people because of a catchy cover and still fail to deliver. That's why reach should always be read alongside the engagement metrics below.",
          "Insights also split reach between followers and non-followers. A high share of non-followers means Instagram is recommending the post beyond your audience, which is how accounts grow.",
        ],
      },
      {
        heading: "Saves: the carousel's best signal",
        paragraphs: [
          "A save means someone wanted to come back to your post later. It's one of the strongest signals of value, and carousels with useful, reference-style content (checklists, guides, templates, step-by-steps) tend to earn the most saves.",
          "Compare saves with reach to get a save rate. You don't need a benchmark from anyone else; compare against your own posts. The carousels with your highest save rates show you what your audience finds most useful.",
        ],
      },
      {
        heading: "Shares: how posts spread",
        paragraphs: [
          "Shares count how often people sent your post to someone else, by direct message or to their story. Shares bring in new viewers who trust the person who sent it, which makes them valuable for growth.",
          "Relatable posts, opinions and \"send this to someone who…\" content tend to get shared. If a carousel gets many shares but few saves, it resonated emotionally; if it gets many saves but few shares, it was useful but private. Both are good, and knowing which you're getting helps you plan.",
        ],
      },
      {
        heading: "Comments and likes",
        paragraphs: [
          "Likes are the easiest action and the least informative. Comments take more effort and show a post started a conversation. Questions, opinions and invitations to share experiences bring more comments.",
          "Replying to comments, especially early, keeps the conversation going and makes followers more likely to comment next time.",
        ],
      },
      {
        heading: "Profile activity and follows",
        paragraphs: [
          "Profile visits and follows from a post tell you whether the carousel made people curious about you, not just the topic. A post with modest reach but many follows is a strong sign that you found the right audience.",
          "Link taps and other profile actions matter if your goal is traffic or sales. Track which carousels lead people to your link in bio.",
        ],
      },
      {
        heading: "A 20-minute monthly review",
        paragraphs: [
          "You don't need to obsess over numbers daily. A short monthly review is enough to spot patterns:",
        ],
        list: [
          "List the month's carousels with reach, saves, shares, comments and follows.",
          "Sort by save rate and by shares. Note the top three of each.",
          "For each top post, write down the pillar, the hook pattern and the format (list, story, comparison).",
          "Look for repeats. Which topics, hooks and formats keep appearing at the top?",
          "Plan next month with more of what worked and one experiment you haven't tried.",
        ],
        ordered: true,
      },
      {
        heading: "Common misreadings",
        list: [
          "Judging a post after one hour. Carousels can keep getting reach for days, especially when Instagram reshows them from slide two.",
          "Comparing with other accounts. Their audience, niche and size differ. Compare with your own history.",
          "Chasing reach alone. A viral post with the wrong audience brings followers who never engage again.",
          "Ignoring the cover. If reach is low across a topic you know is valuable, test new hooks before abandoning the topic.",
        ],
      },
      {
        heading: "Closing the loop",
        paragraphs: [
          "Insights are most useful when they change what you make next. If your checklists get saved, make more checklists. If your opinion posts get shared, write the opinion carousels you've been putting off. If one pillar consistently underperforms, rethink it.",
          "Tools like Prompt2Post make it fast to produce variations, such as the same topic with a new hook or a different format, which makes acting on what insights tell you much easier.",
        ],
      },
    ],
    takeaway:
      "Read reach together with saves, shares and follows. Saves show usefulness, shares show resonance, follows show audience fit. Review monthly, compare against your own posts, and let the patterns shape next month's plan.",
  },
];
