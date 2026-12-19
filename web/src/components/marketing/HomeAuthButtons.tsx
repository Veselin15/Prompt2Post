"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ClerkLoaded, ClerkLoading, SignedIn, SignedOut, SignInButton } from "@clerk/nextjs";

// Client-side so the home page renders without Clerk middleware — crawlers
// skip Clerk entirely (see proxy.ts), and the server variants of SignedIn /
// SignedOut call auth(), which needs it.
export function HomeAuthButtons() {
  return (
    <>
      <ClerkLoading>
        <div className="h-9 w-28 animate-pulse rounded-full bg-white/5" />
      </ClerkLoading>
      <ClerkLoaded>
        <SignedOut>
          <SignInButton>
            <button className="rounded-lg px-3 py-1.5 text-sm text-white/65 transition-colors hover:text-white">
              Sign in
            </button>
          </SignInButton>
          <Link href="/sign-up" className="btn-primary px-4 py-2 text-sm">
            Start free
          </Link>
        </SignedOut>
        <SignedIn>
          <Link href="/dashboard/create" className="btn-primary px-4 py-2 text-sm">
            Dashboard <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </SignedIn>
      </ClerkLoaded>
    </>
  );
}
