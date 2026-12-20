"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton, useUser } from "@clerk/nextjs";
import BrandLogo from "@/components/BrandLogo";
import {
  PlusCircle,
  Clock,
  CreditCard,
  LayoutDashboard,
  Lightbulb,
  Menu,
  X,
  Search,
  HelpCircle,
  Palette,
  Plus,
} from "lucide-react";
import { clsx } from "clsx";

/** Opens the global command palette by replaying its Ctrl+K hotkey. */
function openPalette() {
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true }));
}

const NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/create", label: "Create", icon: PlusCircle },
  { href: "/dashboard/ideas", label: "Ideas", icon: Lightbulb },
  { href: "/dashboard/history", label: "History", icon: Clock },
  { href: "/dashboard/brand-kit", label: "Brand Kit", icon: Palette },
  { href: "/dashboard/billing", label: "Billing", icon: CreditCard },
];

/** Bottom tab bar on phones: the four places people go most. */
const TABS = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/dashboard/create", label: "Create", icon: PlusCircle },
  { href: "/dashboard/ideas", label: "Ideas", icon: Lightbulb },
  { href: "/dashboard/history", label: "History", icon: Clock },
];

function isActive(pathname: string, href: string) {
  return pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
}

function AccountRow() {
  const { user } = useUser();
  const name = user?.firstName || user?.username || "Account";
  return (
    <div className="p-4 border-t border-white/10 flex items-center gap-3">
      <UserButton appearance={{ variables: { colorPrimary: "#8B3EDE" } }} />
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-white/80">{name}</p>
        <p className="text-[11px] text-white/35">Manage account</p>
      </div>
    </div>
  );
}

function NavLinks({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <nav className="flex-1 p-3 space-y-1">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={clsx(
              "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
              active
                ? "bg-brand-600/25 text-brand-200 border border-brand-500/30"
                : "text-white/60 hover:text-white hover:bg-white/6 border border-transparent"
            )}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      {/* ── Mobile top bar ── */}
      <header className="md:hidden fixed top-0 inset-x-0 z-40 flex items-center justify-between px-4 h-14 glass border-t-0 border-x-0">
        <BrandLogo iconSize={34} textClassName="text-base" />
        <button
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 text-white/70"
        >
          {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </header>

      {/* ── Mobile drawer ── */}
      {open && (
        <div className="md:hidden fixed inset-0 z-30">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div className="absolute top-14 left-0 bottom-0 w-64 bg-[#0e0e16] border-r border-white/10 flex flex-col animate-fade-in">
            <NavLinks pathname={pathname} onNavigate={() => setOpen(false)} />
            <div className="px-3 pb-2">
              <a
                href="mailto:support@prompt2post.app"
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-white/60 hover:text-white hover:bg-white/6 transition-colors"
              >
                <HelpCircle className="w-4 h-4 shrink-0" />
                Support
              </a>
            </div>
            <AccountRow />
          </div>
        </div>
      )}

      {/* ── Mobile bottom tab bar ── */}
      <nav
        aria-label="Main"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 grid grid-cols-4 border-t border-white/10 bg-[#0b0b12]/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]"
      >
        {TABS.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={clsx(
                "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                active ? "text-brand-300" : "text-white/45 hover:text-white/80"
              )}
            >
              <Icon className="w-5 h-5" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* ── Desktop sidebar ── */}
      <aside className="hidden md:flex flex-col h-full w-60 glass border-r border-white/10 shrink-0">
        <div className="px-5 py-5 border-b border-white/10">
          <BrandLogo />
        </div>
        <div className="px-3 pt-3 space-y-2">
          <Link
            href="/dashboard/create"
            className="flex items-center justify-center gap-2 w-full rounded-xl bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 px-3 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-900/30 transition-colors"
          >
            <Plus className="w-4 h-4" /> New post
          </Link>
          <button
            onClick={openPalette}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-white/35 bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.07] hover:text-white/60 transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="flex-1 text-left text-xs">Quick jump…</span>
            <kbd className="text-[10px] bg-white/[0.06] border border-white/10 rounded px-1.5 py-0.5">
              Ctrl K
            </kbd>
          </button>
        </div>
        <NavLinks pathname={pathname} />
        <div className="px-3 pb-2">
          <a
            href="mailto:support@prompt2post.app"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-white/60 hover:text-white hover:bg-white/6 transition-colors"
          >
            <HelpCircle className="w-4 h-4 shrink-0" />
            Support
          </a>
        </div>
        <AccountRow />
      </aside>
    </>
  );
}
