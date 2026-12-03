"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Eye, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Logo } from "@/components/logo";
import { DirectionBadge, MatchReasons } from "@/components/match";
import { SkillPicker, toOffered, toWanted } from "@/components/skills";
import { Avatar, Button, Card, Field, Input, MatchRing, ProgressBar, Select, Textarea, Toggle, cn } from "@/components/ui/primitives";
import { AVAILABILITY_LABEL, FORMAT_LABEL, INDUSTRIES, STAGE_LABEL } from "@/lib/config";
import { GOALS } from "@/lib/data/taxonomy";
import { useMatches, useUser } from "@/lib/hooks";
import { DEFAULT_PRIVACY, useStore } from "@/lib/store";
import type { Availability, CareerStage, Format, PrivacySettings } from "@/lib/types";

type Picked = { skillId: string; strength: number };

const STEPS = ["Account", "About you", "Skills you offer", "Skills you want", "Goals & format", "Privacy"];

export default function OnboardingPage() {
  const router = useRouter();
  const complete = useStore((s) => s.completeOnboarding);
  const setPrivacy = useStore((s) => s.setPrivacy);
  const toast = useStore((s) => s.toast);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);

  // Draft profile
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [role, setRole] = useState("");
  const [org, setOrg] = useState("");
  const [industry, setIndustry] = useState(INDUSTRIES[0]);
  const [location, setLocation] = useState("");
  const [stage, setStage] = useState<CareerStage>("mid");
  const [pronouns, setPronouns] = useState("");
  const [headline, setHeadline] = useState("");
  const [offered, setOffered] = useState<Picked[]>([]);
  const [wanted, setWanted] = useState<Picked[]>([]);
  const [goals, setGoals] = useState<string[]>([]);
  const [formats, setFormats] = useState<Format[]>(["video"]);
  const [availability, setAvailability] = useState<Availability>("regular");
  const [privacy, setPriv] = useState<PrivacySettings>(DEFAULT_PRIVACY);

  const fillDemo = () => {
    setName("Alex Morgan");
    setEmail("alex@example.com");
    setPassword("demo-password");
    setConsent(true);
    setRole("Marketing Manager");
    setOrg("Fernway Travel");
    setIndustry("Retail & consumer");
    setLocation("Bristol, UK");
    setStage("mid");
    setPronouns("");
    setHeadline("Marketer learning the numbers behind the brand");
    setOffered([
      { skillId: "content", strength: 3 },
      { skillId: "brand", strength: 3 },
      { skillId: "storytelling", strength: 2 },
    ]);
    setWanted([
      { skillId: "fin-model", strength: 3 },
      { skillId: "data-viz", strength: 2 },
      { skillId: "people-mgmt", strength: 2 },
    ]);
    setGoals(["leadership", "promotion"]);
    setFormats(["video", "chat"]);
  };

  const valid = [
    name.trim().length > 1 && /.+@.+\..+/.test(email) && password.length >= 8 && consent,
    role.trim() && org.trim() && location.trim(),
    offered.length > 0,
    wanted.length > 0,
    goals.length > 0 && formats.length > 0,
    true,
  ][step];

  const finish = () => {
    complete({
      name: name.trim(),
      pronouns: pronouns.trim() || undefined,
      headline: headline.trim() || `${role} at ${org}`,
      role,
      org,
      industry,
      location,
      careerStage: stage,
      yearsExp: 5,
      bio: headline,
      offered: toOffered(offered),
      wanted: toWanted(wanted),
      goals,
      formats,
      availability,
      cohortId: "c-founding",
      discoverable: privacy.discoverable,
    });
    setPrivacy(privacy);
    setDone(true);
  };

  if (done) return <FirstMatches onContinue={() => router.push("/discover")} />;

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <Link href="/">
            <Logo />
          </Link>
          <button onClick={fillDemo} className="rounded-full bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700 hover:bg-brand-100">
            <Sparkles size={12} className="mr-1 inline" />
            Fill with demo data
          </button>
        </div>
        <div className="mx-auto max-w-2xl px-4 pb-3">
          <div className="mb-1.5 flex justify-between text-xs font-semibold text-muted">
            <span>
              Step {step + 1} of {STEPS.length}: <span className="text-ink">{STEPS[step]}</span>
            </span>
            <span>{Math.round(((step + 1) / STEPS.length) * 100)}%</span>
          </div>
          <ProgressBar value={(step + 1) / STEPS.length} />
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6 pb-32">
        <div key={step} className="animate-fade-up">
          {step === 0 && (
            <StepCard title="Create your account" sub="Secure sign-in for invited members.">
              <div className="space-y-4">
                <Field label="Full name">
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" />
                </Field>
                <Field label="Work or personal email" hint="We'll send a verification link.">
                  <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" autoComplete="email" />
                </Field>
                <Field label="Password" hint="At least 8 characters. Or use a passwordless magic link.">
                  <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
                </Field>
                <div className="flex items-center gap-3 text-xs text-muted">
                  <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
                </div>
                <Button
                  variant="secondary"
                  className="w-full"
                  type="button"
                  onClick={() => {
                    setPassword("magic-link-verified");
                    toast({ title: "Magic link sent (demo)", body: "In the pilot, sign-in happens from the emailed link.", tone: "success" });
                  }}
                >
                  <Mail size={16} /> Email me a magic link instead
                </Button>
                <label className="flex items-start gap-3 rounded-xl bg-canvas p-3 text-sm">
                  <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-4 w-4 accent-brand-600" />
                  <span>
                    I agree to the pilot <u>terms</u>, <u>community guidelines</u> and <u>privacy notice</u>.
                  </span>
                </label>
              </div>
            </StepCard>
          )}

          {step === 1 && (
            <StepCard title="About you" sub="This helps us match you across industries and career stages.">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Current role">
                  <Input value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Operations Manager" />
                </Field>
                <Field label="Organisation">
                  <Input value={org} onChange={(e) => setOrg(e.target.value)} placeholder="e.g. Acme Ltd" />
                </Field>
                <Field label="Industry">
                  <Select value={industry} onChange={(e) => setIndustry(e.target.value)}>
                    {INDUSTRIES.map((i) => (
                      <option key={i}>{i}</option>
                    ))}
                  </Select>
                </Field>
                <Field label="Location">
                  <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City, Country" />
                </Field>
                <Field label="Pronouns (optional)">
                  <Input value={pronouns} onChange={(e) => setPronouns(e.target.value)} placeholder="e.g. she/her" />
                </Field>
              </div>
              <p className="mt-5 mb-2 text-sm font-semibold">Career stage</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {(Object.keys(STAGE_LABEL) as CareerStage[]).map((s) => (
                  <Choice key={s} on={stage === s} onClick={() => setStage(s)}>
                    {STAGE_LABEL[s]}
                  </Choice>
                ))}
              </div>
              <div className="mt-5">
                <Field label="One-line headline" hint="Shown on your discovery card.">
                  <Textarea rows={2} value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="What you're known for, or what you're working toward" />
                </Field>
              </div>
            </StepCard>
          )}

          {step === 2 && (
            <StepCard
              title="What can you share?"
              sub="Pick up to 6 skills you could help someone with, and how confident you are in each. Everyone has something to offer."
              accent="give"
            >
              <SkillPicker kind="give" value={offered} onChange={setOffered} disabledIds={wanted.map((w) => w.skillId)} />
            </StepCard>
          )}

          {step === 3 && (
            <StepCard
              title="What do you want to learn?"
              sub="Pick up to 6 skills and how important each one is. We match you with people who can teach them and want what you offer."
              accent="get"
            >
              <SkillPicker kind="get" value={wanted} onChange={setWanted} disabledIds={offered.map((o) => o.skillId)} />
            </StepCard>
          )}

          {step === 4 && (
            <StepCard title="Goals & how you like to connect" sub="Used as secondary matching signals.">
              <p className="mb-2 text-sm font-semibold">Your development goals (up to 3)</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {GOALS.map((g) => (
                  <Choice
                    key={g.id}
                    on={goals.includes(g.id)}
                    onClick={() =>
                      setGoals((cur) =>
                        cur.includes(g.id) ? cur.filter((x) => x !== g.id) : cur.length < 3 ? [...cur, g.id] : cur,
                      )
                    }
                  >
                    {g.label}
                  </Choice>
                ))}
              </div>
              <p className="mt-6 mb-2 text-sm font-semibold">Preferred formats</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(Object.keys(FORMAT_LABEL) as Format[]).map((f) => (
                  <Choice
                    key={f}
                    on={formats.includes(f)}
                    onClick={() => setFormats((cur) => (cur.includes(f) ? cur.filter((x) => x !== f) : [...cur, f]))}
                  >
                    {FORMAT_LABEL[f]}
                  </Choice>
                ))}
              </div>
              <p className="mt-6 mb-2 text-sm font-semibold">Time you can give</p>
              <div className="grid grid-cols-3 gap-2">
                {(Object.keys(AVAILABILITY_LABEL) as Availability[]).map((a) => (
                  <Choice key={a} on={availability === a} onClick={() => setAvailability(a)}>
                    {AVAILABILITY_LABEL[a]}
                  </Choice>
                ))}
              </div>
            </StepCard>
          )}

          {step === 5 && (
            <StepCard title="Your privacy" sub="You're in control. Change these any time in Settings.">
              <p className="mb-2 text-sm font-semibold">Who can see your full profile?</p>
              <div className="grid gap-2 sm:grid-cols-3">
                {(
                  [
                    ["members", "All pilot members"],
                    ["cohort", "My cohort only"],
                    ["connections", "Connections only"],
                  ] as const
                ).map(([v, l]) => (
                  <Choice key={v} on={privacy.visibility === v} onClick={() => setPriv({ ...privacy, visibility: v })}>
                    {l}
                  </Choice>
                ))}
              </div>
              <div className="mt-4 divide-y divide-line">
                <Toggle
                  checked={privacy.discoverable}
                  onChange={(v) => setPriv({ ...privacy, discoverable: v })}
                  label="Show me in discovery"
                  description="Turn off to browse privately. You can still send requests."
                />
                <Toggle
                  checked={privacy.showOrg}
                  onChange={(v) => setPriv({ ...privacy, showOrg: v })}
                  label="Show my organisation"
                  description="Otherwise only your industry is shown."
                />
              </div>
              <p className="mt-4 flex items-start gap-2 rounded-xl bg-give-50 p-3 text-xs text-give-700">
                <ShieldCheck size={16} className="shrink-0" />
                Your email is never shown to other members. You can block or report anyone, and your data is
                exportable and deletable on request.
              </p>
            </StepCard>
          )}
        </div>
      </main>

      <footer className="pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3">
          <Button variant="ghost" onClick={() => (step === 0 ? router.push("/invite") : setStep(step - 1))}>
            <ArrowLeft size={16} /> Back
          </Button>
          {step < STEPS.length - 1 ? (
            <Button size="lg" disabled={!valid} onClick={() => setStep(step + 1)}>
              Continue <ArrowRight size={18} />
            </Button>
          ) : (
            <Button size="lg" onClick={finish}>
              <Check size={18} /> Finish & see my matches
            </Button>
          )}
        </div>
      </footer>
    </div>
  );
}

function StepCard({
  title,
  sub,
  children,
  accent,
}: {
  title: string;
  sub: string;
  children: ReactNode;
  accent?: "give" | "get";
}) {
  return (
    <Card className="p-5 sm:p-7">
      {accent && (
        <span
          className={cn(
            "mb-3 inline-block rounded-full px-2.5 py-1 text-xs font-bold uppercase",
            accent === "give" ? "bg-give-50 text-give-700" : "bg-get-50 text-get-700",
          )}
        >
          {accent === "give" ? "Skills offered" : "Skills wanted"}
        </span>
      )}
      <h1 className="text-2xl font-extrabold">{title}</h1>
      <p className="mt-1 mb-6 text-sm text-muted">{sub}</p>
      {children}
    </Card>
  );
}

function Choice({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex min-h-11 items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-sm font-semibold transition",
        on ? "border-brand-500 bg-brand-50 text-brand-800" : "border-line bg-surface hover:border-ink/25",
      )}
    >
      {children}
      {on && <Check size={16} className="shrink-0 text-brand-600" />}
    </button>
  );
}

function FirstMatches({ onContinue }: { onContinue: () => void }) {
  const matches = useMatches().slice(0, 3);
  return (
    <div className="min-h-dvh bg-gradient-to-b from-brand-50 to-canvas px-4 py-10">
      <div className="mx-auto max-w-2xl">
        <div className="text-center animate-fade-up">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-give-500 text-white">
            <Check size={28} />
          </div>
          <h1 className="mt-4 text-3xl font-extrabold">Your profile is live 🎉</h1>
          <p className="mt-2 text-muted">
            Based on what you offer and want, here are your strongest <b className="text-ink">two-way</b> matches.
          </p>
        </div>
        <div className="mt-8 space-y-3">
          {matches.map((m, i) => (
            <MatchRow key={m.userId} userId={m.userId} match={m} delay={i * 90} />
          ))}
          {matches.length === 0 && (
            <Card className="p-6 text-center text-sm text-muted">
              No two-way matches yet. Try adding a few more skills. Admins can also relax the reciprocity rule.
            </Card>
          )}
        </div>
        <div className="mt-8 flex flex-col items-center gap-2">
          <Button size="lg" onClick={onContinue}>
            Start discovering <ArrowRight size={18} />
          </Button>
          <p className="flex items-center gap-1.5 text-xs text-muted">
            <Eye size={12} /> Tip: a member may reach out to you in a few seconds…
          </p>
        </div>
      </div>
    </div>
  );
}

function MatchRow({ userId, match, delay }: { userId: string; match: ReturnType<typeof useMatches>[number]; delay: number }) {
  const u = useUser(userId);
  if (!u) return null;
  return (
    <Link href={`/profile/${u.id}`} className="block animate-fade-up" style={{ animationDelay: `${delay}ms` }}>
      <Card className="flex gap-4 p-4 transition hover:ring-2 hover:ring-brand-200">
        <Avatar name={u.name} hue={u.hue} size={52} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-bold">{u.name}</p>
            <DirectionBadge match={match} />
          </div>
          <p className="mb-2 text-xs text-muted">
            {u.role} · {u.industry}
          </p>
          <MatchReasons match={match} limit={2} />
        </div>
        <MatchRing score={match.score} />
      </Card>
    </Link>
  );
}
