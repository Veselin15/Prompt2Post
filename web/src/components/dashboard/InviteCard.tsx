"use client";

import { useState } from "react";
import { Gift, Copy, Check } from "lucide-react";
import { toast } from "sonner";

export default function InviteCard({
  link,
  invited,
  rewarded,
  bonusPosts,
  bonusPerFriend,
}: {
  link: string;
  invited: number;
  rewarded: number;
  bonusPosts: number;
  bonusPerFriend: number;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      toast.success("Invite link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy. Select the link and copy it manually.");
    }
  }

  async function share() {
    if (navigator.share) {
      await navigator
        .share({ title: "Prompt2Post", text: "Make Instagram carousels from one sentence. Here's a free invite:", url: link })
        .catch(() => {});
    } else {
      void copy();
    }
  }

  return (
    <div className="glass rounded-2xl p-5 mb-8">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-brand-600/20 flex items-center justify-center shrink-0">
          <Gift className="w-4 h-4 text-brand-300" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-sm">Invite friends, get free posts</div>
          <p className="text-white/50 text-xs mt-0.5">
            When a friend signs up with your link and makes their first carousel, you both get{" "}
            {bonusPerFriend} bonus posts. Bonus posts never expire.
          </p>
          <div className="mt-3 flex gap-2">
            <input
              readOnly
              value={link}
              onFocus={(e) => e.currentTarget.select()}
              className="flex-1 min-w-0 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white/80 outline-none"
            />
            <button
              type="button"
              onClick={copy}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-xs font-medium"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
            <button
              type="button"
              onClick={share}
              className="hidden sm:block px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-white/70"
            >
              Share
            </button>
          </div>
          <div className="mt-3 flex gap-4 text-xs text-white/45">
            <span><b className="text-white/80">{invited}</b> signed up</span>
            <span><b className="text-white/80">{rewarded}</b> made a post</span>
            <span><b className="text-white/80">{bonusPosts}</b> bonus posts available</span>
          </div>
        </div>
      </div>
    </div>
  );
}
