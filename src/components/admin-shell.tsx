"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, BarChart3, Compass, Flag, KeyRound, SlidersHorizontal, Tags, Users } from "lucide-react";
import type { ReactNode } from "react";
import { useStore } from "@/lib/store";
import { ADMIN_ID } from "@/lib/data/users";
import { LogoMark } from "./logo";
import { Avatar, cn } from "./ui/primitives";
import { BRAND } from "@/lib/config";

const NAV = [
  { href: "/admin", label: "Pilot analytics", icon: BarChart3 },
  { href: "/admin/users", label: "Members", icon: Users },
  { href: "/admin/invites", label: "Invites & cohorts", icon: KeyRound },
  { href: "/admin/moderation", label: "Moderation", icon: Flag },
  { href: "/admin/taxonomy", label: "Skills taxonomy", icon: Tags },
  { href: "/admin/matching", label: "Matching rules", icon: SlidersHorizontal },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const openReports = useStore((s) => s.reports.filter((r) => r.status === "open").length);
  const admin = useStore((s) => s.users.find((u) => u.id === ADMIN_ID));
  const openGuide = useStore((s) => s.setGuideOpen);
  const active = (href: string) => (href === "/admin" ? pathname === href : pathname.startsWith(href));

  return (
    <div className="min-h-dvh lg:flex">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col bg-ink px-4 py-5 text-white lg:flex">
        <Link href="/admin" className="flex items-center gap-2 px-2">
          <LogoMark />
          <span className="text-lg font-extrabold">{BRAND.name}</span>
          <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-bold uppercase">Admin</span>
        </Link>
        <nav className="mt-8 flex flex-col gap-1">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                active(n.href) ? "bg-white/12 text-white" : "text-white/60 hover:bg-white/5 hover:text-white",
              )}
            >
              <n.icon size={18} />
              <span className="flex-1">{n.label}</span>
              {n.href === "/admin/moderation" && openReports > 0 && (
                <span className="rounded-full bg-get-500 px-1.5 text-[11px] font-bold">{openReports}</span>
              )}
            </Link>
          ))}
        </nav>
        <div className="mt-auto space-y-3">
          <button
            onClick={() => openGuide(true)}
            className="flex w-full items-center gap-2 rounded-xl bg-white/10 px-3 py-2.5 text-sm font-semibold text-white hover:bg-white/15"
          >
            <Compass size={16} /> Demo guide
          </button>
          <Link href="/dashboard" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/60 hover:bg-white/5 hover:text-white">
            <ArrowLeft size={16} /> Back to member app
          </Link>
          {admin && (
            <div className="flex items-center gap-3 rounded-2xl bg-white/5 p-3">
              <Avatar name={admin.name} hue={admin.hue} size={34} />
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold">{admin.name}</span>
                <span className="block text-xs text-white/50">Pilot administrator</span>
              </span>
            </div>
          )}
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 bg-ink text-white lg:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <Link href="/admin" className="flex items-center gap-2">
              <LogoMark size={28} />
              <span className="font-extrabold">Admin</span>
            </Link>
            <div className="flex items-center gap-3">
              <button onClick={() => openGuide(true)} className="flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold">
                <Compass size={13} /> Guide
              </button>
              <Link href="/dashboard" className="text-xs font-semibold text-white/70">
                Member app →
              </Link>
            </div>
          </div>
          <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-2">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold",
                  active(n.href) ? "bg-white text-ink" : "text-white/70",
                )}
              >
                <n.icon size={14} /> {n.label}
                {n.href === "/admin/moderation" && openReports > 0 && (
                  <span className="rounded-full bg-get-500 px-1.5 text-[10px] text-white">{openReports}</span>
                )}
              </Link>
            ))}
          </nav>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-6 pb-24 sm:px-6 lg:px-10 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
