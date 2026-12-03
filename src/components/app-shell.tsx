"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Compass,
  Layers,
  LayoutDashboard,
  MessageCircle,
  Settings,
  Shield,
  UserRound,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";
import { useMe, useMyConnections, useUnreadCounts } from "@/lib/hooks";
import { useStore } from "@/lib/store";
import { Logo } from "./logo";
import { Avatar, cn } from "./ui/primitives";

const NAV = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/discover", label: "Discover", icon: Layers },
  { href: "/connections", label: "Network", icon: Users },
  { href: "/messages", label: "Messages", icon: MessageCircle },
  { href: "/me", label: "Profile", icon: UserRound },
];

function Dot({ n }: { n: number }) {
  if (!n) return null;
  return (
    <span className="absolute -top-1 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-get-500 px-1 text-[10px] font-bold text-white ring-2 ring-surface">
      {n}
    </span>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const me = useMe();
  const unread = useUnreadCounts();
  const { incoming } = useMyConnections();
  const cohorts = useStore((s) => s.cohorts);
  const cohort = cohorts.find((c) => c.id === me.cohortId);
  const openGuide = useStore((s) => s.setGuideOpen);

  const badge = (href: string) =>
    href === "/messages" ? unread.messages : href === "/connections" ? incoming.length : 0;
  const active = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <div className="min-h-dvh lg:flex">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-surface px-4 py-5 lg:flex">
        <Link href="/dashboard" className="px-2">
          <Logo />
        </Link>
        <nav className="mt-8 flex flex-col gap-1">
          {[...NAV, { href: "/notifications", label: "Notifications", icon: Bell }].map((n) => {
            const count = n.href === "/notifications" ? unread.notifications : badge(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                  active(n.href) ? "bg-brand-50 text-brand-700" : "text-muted hover:bg-canvas hover:text-ink",
                )}
              >
                <n.icon size={19} />
                <span className="flex-1">{n.label}</span>
                {count > 0 && (
                  <span className="rounded-full bg-get-500 px-1.5 text-[11px] font-bold text-white">{count}</span>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto space-y-1">
          <button
            onClick={() => openGuide(true)}
            className="mb-2 flex w-full items-center gap-3 rounded-xl bg-ink px-3 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <Compass size={19} /> Demo guide
          </button>
          <Link
            href="/settings"
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold",
              active("/settings") ? "bg-brand-50 text-brand-700" : "text-muted hover:bg-canvas hover:text-ink",
            )}
          >
            <Settings size={19} /> Privacy & settings
          </Link>
          <Link href="/admin" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-muted hover:bg-canvas hover:text-ink">
            <Shield size={19} /> Admin console
          </Link>
          <Link href="/me" className="mt-3 flex items-center gap-3 rounded-2xl bg-canvas p-3">
            <Avatar name={me.name} hue={me.hue} size={36} />
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold">{me.name}</span>
              <span className="block truncate text-xs text-muted">{cohort?.name ?? "Pilot member"}</span>
            </span>
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-surface/90 px-4 py-3 backdrop-blur lg:hidden">
          <Link href="/dashboard">
            <Logo />
          </Link>
          <div className="flex items-center gap-1">
            <button
              onClick={() => openGuide(true)}
              className="mr-1 flex items-center gap-1 rounded-full bg-ink px-2.5 py-1.5 text-[11px] font-bold text-white"
            >
              <Compass size={13} /> Guide
            </button>
            <Link href="/notifications" aria-label="Notifications" className="relative rounded-full p-2 text-ink hover:bg-ink/5">
              <Bell size={21} />
              <Dot n={unread.notifications} />
            </Link>
            <Link href="/settings" aria-label="Settings" className="rounded-full p-2 text-ink hover:bg-ink/5">
              <Settings size={21} />
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-5 pb-28 sm:px-6 lg:px-10 lg:pt-8 lg:pb-12">
          {children}
        </main>

        {/* Mobile bottom nav */}
        <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur lg:hidden">
          <div className="mx-auto flex max-w-md justify-around px-2 pt-1.5">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  "flex w-16 flex-col items-center gap-0.5 rounded-xl py-1 text-[11px] font-semibold",
                  active(n.href) ? "text-brand-600" : "text-muted",
                )}
              >
                <span className="relative">
                  <n.icon size={22} strokeWidth={active(n.href) ? 2.4 : 2} />
                  <Dot n={badge(n.href)} />
                </span>
                {n.label}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}

export function PageTitle({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight lg:text-3xl">{title}</h1>
        {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  );
}
