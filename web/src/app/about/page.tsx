import type { Metadata } from "next";
import Link from "next/link";
import LegalLayout from "@/components/legal/LegalLayout";
import { breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "About Prompt2Post",
  description:
    "Prompt2Post is an AI content studio that turns one topic into a finished Instagram carousel. Here's why it exists, how it works, and who it's for.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <LegalLayout title="About Prompt2Post" updated="December 19, 2026">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "About", path: "/about" },
            ])
          ),
        }}
      />

      <p>
        Prompt2Post is an AI content studio for Instagram. You type one topic, and it plans the
        carousel, writes every slide, designs the visuals, drafts the caption and hashtags, and
        hands you a post that is ready to publish or schedule.
      </p>

      <h2>Why we built it</h2>
      <p>
        Carousels are one of the most effective formats on Instagram. People save them, share them,
        and swipe through them, which is exactly what the feed rewards. They are also slow to make.
        A single good carousel means outlining an idea, writing tight copy for eight or ten slides,
        designing each one so it is consistent and readable, and then writing a caption. For most
        creators, coaches and small businesses that is an evening of work per post, and it is the
        reason so many accounts post in bursts and then go quiet.
      </p>
      <p>
        We wanted the thinking to stay with the creator and the production work to go away. You
        decide what you want to say. Prompt2Post handles the structure, the layout and the
        consistency, so a week of posts takes a sitting instead of a week.
      </p>

      <h2>How it works</h2>
      <ul>
        <li>
          <strong>A creative brief first.</strong> Before writing anything, the AI decides on an
          angle, an audience and a story arc for your topic, the same way an art director would.
        </li>
        <li>
          <strong>Slide-by-slide writing.</strong> Each slide gets one idea, a hook on the first slide
          and a clear call to action on the last.
        </li>
        <li>
          <strong>Designed visuals.</strong> Backgrounds are generated for your topic and text is set
          in real typography, using your Brand Kit colours, fonts and tone when you have one.
        </li>
        <li>
          <strong>Editable everything.</strong> Rewrite one slide, regenerate one image, or change the
          text without redrawing the whole post.
        </li>
        <li>
          <strong>Publish your way.</strong> Download the slides and caption, export a PDF, share a
          preview link, or schedule straight to Instagram.
        </li>
      </ul>

      <h2>Who it&rsquo;s for</h2>
      <p>
        Prompt2Post is used by solo creators, coaches and consultants, small e-commerce brands,
        real estate agents, and agencies that manage several accounts. What they have in common is
        that they know their subject and want to post consistently without hiring a designer for
        every carousel.
      </p>

      <h2>Our guides</h2>
      <p>
        Alongside the product we publish free, practical guides on carousel design, captions,
        hooks, hashtags, content planning and reading your Instagram insights. You can find them
        all on the <Link href="/blog">blog</Link>. They are written to be useful whether or not you
        ever use Prompt2Post.
      </p>

      <h2>Pricing and ads</h2>
      <p>
        You can <Link href="/try">try Prompt2Post without an account</Link>, and the free plan
        includes several posts every month. Free pages and the free plan are supported by ads; paid
        plans are ad-free and add more posts, Brand Kits, scheduling and longer history. See{" "}
        <Link href="/pricing">pricing</Link> for details.
      </p>

      <h2>Get in touch</h2>
      <p>
        Questions, feedback, partnership ideas or a bug to report? Visit the{" "}
        <Link href="/contact">contact page</Link> or email{" "}
        <a href="mailto:support@prompt2post.app">support@prompt2post.app</a>.
      </p>
    </LegalLayout>
  );
}
