"use client";

import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BarChart3,
  Bell,
  Compass,
  KeyRound,
  Layers,
  LayoutDashboard,
  Lock,
  MessageCircle,
  Shield,
  Smartphone,
  Sparkles,
  Tags,
  UserPlus,
  Users,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { Avatar, Badge, Button, MatchRing } from "@/components/ui/primitives";
import { BRAND } from "@/lib/config";
import { useStore } from "@/lib/store";

const FEATURES = [
  { icon: Smartphone, title: "Mobile-first PWA", body: "Installable, responsive, app-like.", href: "/dashboard" },
  { icon: KeyRound, title: "Invite-only pilot access", body: "Cohort codes control who joins.", href: "/invite" },
  { icon: UserPlus, title: "Guided onboarding", body: "Profile, skills, goals and privacy in about 3 minutes.", href: "/onboarding" },
  { icon: Tags, title: "Configurable skills taxonomy", body: "Admins curate categories and skills.", href: "/admin/taxonomy" },
  { icon: ArrowLeftRight, title: "Offered ↔ wanted skills", body: "Everyone teaches, everyone learns.", href: "/me" },
  { icon: Sparkles, title: "Reciprocal, explainable matching", body: "Every score comes with its reasons.", href: "/profile/u-maya" },
  { icon: Layers, title: "Swipe discovery & filters", body: "Cards, list view and search.", href: "/discover" },
  { icon: Users, title: "Connections & network", body: "Requests, accept/decline, manage.", href: "/connections" },
  { icon: LayoutDashboard, title: "Personal dashboard", body: "Matches, requests, exchange balance.", href: "/dashboard" },
  { icon: MessageCircle, title: "Messaging + prompts", body: "Icebreakers based on why you matched.", href: "/messages/t-priya" },
  { icon: Bell, title: "In-app & email notifications", body: "With per-type email preferences.", href: "/notifications" },
  { icon: Lock, title: "Privacy, block & report", body: "Member-controlled visibility.", href: "/settings" },
  { icon: BarChart3, title: "Admin & pilot analytics", body: "Activation, engagement, moderation.", href: "/admin" },
  { icon: Shield, title: "Moderation queue", body: "Review reports, warn, suspend.", href: "/admin/moderation" },
];

export default function Landing() {
  const setGuideOpen = useStore((s) => s.setGuideOpen);

  return (
    <div className="min-h-dvh bg-surface">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Logo />
        <div className="flex items-center gap-2">
          <Badge tone="get" className="hidden sm:inline-flex">
            Pilot · invite only
          </Badge>
          <Button variant="ghost" size="sm" href="/dashboard">
            Sign in
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-6 pb-16 lg:grid-cols-2 lg:pt-14">
        <div className="animate-fade-up">
          <Badge tone="brand" className="mb-4">
            <Sparkles size={12} /> Multidirectional mentoring
          </Badge>
          <h1 className="text-4xl leading-[1.08] font-extrabold tracking-tight sm:text-5xl">
            Everyone has something to <span className="text-give-600">teach</span>.<br />
            Everyone has something to <span className="text-get-600">learn</span>.
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted">
            {BRAND.name} connects professionals across industries, organisations and career stages through
            <b className="text-ink"> complementary skills</b>. You share your expertise and learn from others at the
            same time.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" href="/invite">
              I have an invite code <ArrowRight size={18} />
            </Button>
            <Button size="lg" variant="secondary" href="/dashboard">
              Explore as a pilot member
            </Button>
          </div>
          <button
            onClick={() => setGuideOpen(true)}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
          >
            <Compass size={15} /> Take the 5-minute guided tour
          </button>
        </div>

        {/* Hero visual: a reciprocal match */}
        <div className="relative mx-auto w-full max-w-md animate-fade-up [animation-delay:120ms]">
          <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-br from-brand-100 via-give-50 to-get-100 blur-2xl" />
          <div className="rounded-[2rem] bg-surface p-5 shadow-[var(--shadow-pop)]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar name="Jordan Lee" hue={250} size={48} />
                <div>
                  <p className="font-bold">Jordan</p>
                  <p className="text-xs text-muted">Product · Healthcare</p>
                </div>
              </div>
              <MatchRing score={86} />
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="font-bold">Maya</p>
                  <p className="text-xs text-muted">Finance · Banking</p>
                </div>
                <Avatar name="Maya Okafor" hue={297} size={48} />
              </div>
            </div>
            <div className="mt-5 space-y-2.5">
              <div className="flex items-center gap-2 rounded-2xl bg-get-50 p-3 text-sm">
                <ArrowUpRight size={16} className="shrink-0 text-get-600" />
                <span>
                  Jordan teaches <b>Product strategy</b> & <b>User research</b>
                </span>
              </div>
              <div className="flex items-center gap-2 rounded-2xl bg-give-50 p-3 text-sm">
                <ArrowDownLeft size={16} className="shrink-0 text-give-600" />
                <span>
                  Maya teaches <b>Financial modelling</b> & <b>Fundraising</b>
                </span>
              </div>
              <div className="flex items-center gap-2 rounded-2xl bg-brand-50 p-3 text-sm">
                <BadgeCheck size={16} className="shrink-0 text-brand-600" />
                <span>Both want to step into leadership · different industries</span>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <Button variant="secondary">Pass</Button>
              <Button>Connect</Button>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-canvas py-16">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-center text-3xl font-extrabold tracking-tight">How it works</h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-muted">
            Traditional mentoring flows one way, from senior to junior. Here, value flows in every direction.
          </p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              {
                n: 1,
                title: "Share what you know and what you want",
                body: "Pick skills you can offer (with proficiency) and skills you want (with priority) from a curated taxonomy, then add your goals.",
              },
              {
                n: 2,
                title: "Get reciprocal matches, explained",
                body: "A transparent rules engine pairs people where both sides gain, and shows exactly why: no black box.",
              },
              {
                n: 3,
                title: "Connect, talk, grow",
                body: "Swipe, connect and start with conversation prompts. Track your exchange balance as your network grows.",
              },
            ].map((s) => (
              <div key={s.n} className="rounded-3xl bg-surface p-6 shadow-[var(--shadow-card)]">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 font-bold text-white">
                  {s.n}
                </span>
                <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
                <p className="mt-2 text-sm text-muted">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MVP scope map */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight">Every MVP requirement, clickable</h2>
            <p className="mt-2 text-muted">Each tile opens the working screen for that part of the brief.</p>
          </div>
          <Badge tone="neutral">Frontend prototype · mock data</Badge>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <Link
              key={f.title}
              href={f.href}
              className="group rounded-2xl border border-line p-4 transition hover:border-brand-300 hover:bg-brand-50/40"
            >
              <f.icon size={20} className="text-brand-600" />
              <p className="mt-3 text-sm font-bold">{f.title}</p>
              <p className="mt-0.5 text-xs text-muted">{f.body}</p>
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 opacity-0 transition group-hover:opacity-100">
                Open <ArrowRight size={12} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-xs text-muted">
          <Logo />
          <span>Prototype for discussion. All people and organisations shown are fictional.</span>
        </div>
      </footer>
    </div>
  );
}
