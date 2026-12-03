"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Compass, RotateCcw, Shield, Sparkles, UserRound } from "lucide-react";
import { useStore } from "@/lib/store";
import { ME_ID } from "@/lib/data/users";
import { Sheet } from "./ui/overlay";
import { Button, Select, cn } from "./ui/primitives";

const TOUR = [
  { href: "/invite", title: "Join with an invite code", brief: "Invite-only pilot access · onboarding" },
  { href: "/discover", title: "Swipe through reciprocal matches", brief: "Card discovery · swipe · filters" },
  { href: "/profile/u-maya", title: "See exactly why you matched", brief: "Explainable recommendations" },
  { href: "/connections", title: "Accept a connection request", brief: "Requests · network management" },
  { href: "/messages/t-priya", title: "Chat with conversation prompts", brief: "1:1 messaging · icebreakers" },
  { href: "/dashboard", title: "Your network dashboard", brief: "Personalised dashboard" },
  { href: "/notifications", title: "In-app & email notifications", brief: "Notification centre · email preview" },
  { href: "/settings", title: "Privacy, blocking & reporting", brief: "Privacy controls · safety" },
  { href: "/admin", title: "Admin: pilot analytics & moderation", brief: "Admin console · users · invites" },
  { href: "/admin/matching", title: "Tune the matching rules live", brief: "Configurable rules engine" },
  { href: "/design-system", title: "Design system", brief: "Tokens · reusable components" },
];

export function DemoGuide() {
  const open = useStore((s) => s.guideOpen);
  const setOpen = useStore((s) => s.setGuideOpen);
  const users = useStore((s) => s.users);
  const meId = useStore((s) => s.meId);
  const setMe = useStore((s) => s.setMe);
  const reset = useStore((s) => s.resetDemo);
  const pathname = usePathname();
  const router = useRouter();

  const personas = users.filter((u) => u.status === "active" && !u.isAdmin);
  const floating = ["/", "/invite", "/design-system"].includes(pathname);

  return (
    <>
      {floating && (
        <button
          onClick={() => setOpen(true)}
          className="fixed right-3 bottom-5 z-40 flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-2 text-xs font-bold text-white shadow-[var(--shadow-pop)] transition hover:bg-brand-700"
        >
          <Compass size={15} /> Demo guide
        </button>
      )}

      <Sheet open={open} onClose={() => setOpen(false)} title="Prototype demo guide" wide>
        <div className="space-y-5">
          <p className="rounded-2xl bg-brand-50 p-3 text-sm text-brand-900">
            <Sparkles size={14} className="mr-1 inline" />
            A clickable <b>frontend prototype</b> of the pilot MVP. All people are fictional and all data
            lives in your browser, so feel free to click everything. Each step maps to an item in the brief.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block rounded-2xl border border-line p-3">
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-muted uppercase">
                <UserRound size={14} /> View the app as
              </span>
              <Select
                value={personas.some((p) => p.id === meId) ? meId : ME_ID}
                onChange={(e) => {
                  setMe(e.target.value);
                  router.push("/dashboard");
                  setOpen(false);
                }}
              >
                {personas.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}: {p.role}
                  </option>
                ))}
              </Select>
            </label>
            <div className="flex flex-col justify-between gap-2 rounded-2xl border border-line p-3">
              <span className="flex items-center gap-1.5 text-xs font-bold text-muted uppercase">
                <Shield size={14} /> Switch side
              </span>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" href="/dashboard" onClick={() => setOpen(false)} className="flex-1">
                  Member app
                </Button>
                <Button size="sm" href="/admin" onClick={() => setOpen(false)} className="flex-1">
                  Admin console
                </Button>
              </div>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-bold text-muted uppercase">Suggested 5-minute tour</p>
            <ol className="space-y-1">
              {TOUR.map((t, i) => (
                <li key={t.href}>
                  <Link
                    href={t.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-canvas",
                      pathname === t.href && "bg-brand-50",
                    )}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-[11px] font-bold text-white">
                      {i + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{t.title}</span>
                      <span className="block text-xs text-muted">{t.brief}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
            <span className="text-xs text-muted">Changed lots of things? Start the demo fresh.</span>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                reset();
                setOpen(false);
                router.push("/");
              }}
            >
              <RotateCcw size={14} /> Reset demo data
            </Button>
          </div>
        </div>
      </Sheet>
    </>
  );
}
