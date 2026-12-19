import type { Metadata } from "next";
import Link from "next/link";
import LegalLayout from "@/components/legal/LegalLayout";
import { breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Prompt2Post for support, billing questions, feedback, partnerships or privacy requests.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <LegalLayout title="Contact us" updated="December 19, 2026">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Contact", path: "/contact" },
            ])
          ),
        }}
      />

      <p>
        We read every message. The fastest way to reach us is email:{" "}
        <a href="mailto:support@prompt2post.app">support@prompt2post.app</a>. We aim to reply
        within a few business days.
      </p>

      <h2>What to include</h2>
      <ul>
        <li>
          <strong>Support and bugs:</strong> the email address on your account, what you were doing,
          and a link to the post (from your history) if it is about a specific carousel.
        </li>
        <li>
          <strong>Billing:</strong> the email on your account and the plan you are on. You can also
          manage or cancel your subscription yourself from the Billing page in your dashboard.
        </li>
        <li>
          <strong>Privacy requests:</strong> to access, export or delete your data, email us from the
          address on your account. Our <Link href="/privacy">privacy policy</Link> explains what we
          store and why.
        </li>
        <li>
          <strong>Partnerships and press:</strong> tell us who you are and what you have in mind.
        </li>
      </ul>

      <h2>Elsewhere</h2>
      <ul>
        <li>
          Instagram:{" "}
          <a href="https://www.instagram.com/prompt2post.app/" target="_blank" rel="noopener noreferrer">
            @prompt2post.app
          </a>
        </li>
        <li>
          Facebook:{" "}
          <a
            href="https://www.facebook.com/profile.php?id=61590463905836"
            target="_blank"
            rel="noopener noreferrer"
          >
            Prompt2Post
          </a>
        </li>
      </ul>

      <h2>Before you write</h2>
      <p>
        Many common questions are answered in our <Link href="/blog">guides</Link> and on the{" "}
        <Link href="/pricing">pricing page</Link>. You can read more about the product on the{" "}
        <Link href="/about">about page</Link>.
      </p>
    </LegalLayout>
  );
}
