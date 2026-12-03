"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, KeyRound, Lock } from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/logo";
import { Button, Card, Field, Input, ProgressBar } from "@/components/ui/primitives";
import { DEMO_INVITE_CODE } from "@/lib/config";
import { useStore } from "@/lib/store";
import type { Cohort } from "@/lib/types";

export default function InvitePage() {
  const router = useRouter();
  const acceptInvite = useStore((s) => s.acceptInvite);
  const users = useStore((s) => s.users);
  const toast = useStore((s) => s.toast);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [cohort, setCohort] = useState<Cohort | null>(null);

  const submit = (value = code) => {
    const c = acceptInvite(value);
    if (!c) {
      setError("That code isn't valid or the cohort isn't open yet. Check your invitation email.");
      return;
    }
    setError("");
    setCohort(c);
  };

  const taken = cohort ? users.filter((u) => u.cohortId === cohort.id).length : 0;

  return (
    <div className="flex min-h-dvh flex-col bg-gradient-to-b from-brand-50 to-canvas">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-4">
        <Link href="/">
          <Logo />
        </Link>
      </header>
      <main className="flex flex-1 items-start justify-center px-4 pt-6 pb-16 sm:items-center sm:pt-0">
        <Card className="w-full max-w-md p-6 sm:p-8">
          {!cohort ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
              className="space-y-5"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white">
                <KeyRound size={22} />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold">Join the pilot</h1>
                <p className="mt-1 text-sm text-muted">
                  Access is invite-only while we run small, supported pilot cohorts. Enter the code from your
                  invitation.
                </p>
              </div>
              <Field label="Invitation code">
                <Input
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="e.g. PILOT-2027"
                  autoFocus
                  className="font-mono tracking-wider uppercase"
                />
              </Field>
              {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
              <Button type="submit" size="lg" className="w-full" disabled={!code.trim()}>
                Continue <ArrowRight size={18} />
              </Button>
              <div className="rounded-xl border border-dashed border-brand-300 bg-brand-50/60 p-3 text-sm">
                <span className="text-brand-900">Demo: use code </span>
                <button
                  type="button"
                  onClick={() => {
                    setCode(DEMO_INVITE_CODE);
                    submit(DEMO_INVITE_CODE);
                  }}
                  className="font-mono font-bold text-brand-700 underline"
                >
                  {DEMO_INVITE_CODE}
                </button>
              </div>
              <p className="text-center text-xs text-muted">
                No code?{" "}
                <button
                  type="button"
                  className="font-semibold text-brand-700 hover:underline"
                  onClick={() =>
                    toast({ title: "You're on the waitlist", body: "We'll email you when the next cohort opens.", tone: "success" })
                  }
                >
                  Join the waitlist
                </button>
              </p>
            </form>
          ) : (
            <div className="space-y-5 animate-fade-up">
              <CheckCircle2 size={44} className="text-give-500" />
              <div>
                <h1 className="text-2xl font-extrabold">You&apos;re invited!</h1>
                <p className="mt-1 text-sm text-muted">
                  Welcome to <b className="text-ink">{cohort.name}</b> ({cohort.org}).
                </p>
              </div>
              <div className="rounded-2xl bg-canvas p-4">
                <div className="mb-2 flex justify-between text-xs font-semibold">
                  <span>Cohort places</span>
                  <span>
                    {taken} / {cohort.capacity}
                  </span>
                </div>
                <ProgressBar value={taken / cohort.capacity} />
              </div>
              <ul className="space-y-2 text-sm text-ink/80">
                <li>✓ Takes about 3 minutes</li>
                <li>✓ You control who sees your profile</li>
                <li>✓ Matches improve as you add skills and goals</li>
              </ul>
              <Button size="lg" className="w-full" onClick={() => router.push("/onboarding")}>
                Create my profile <ArrowRight size={18} />
              </Button>
              <p className="flex items-center justify-center gap-1.5 text-xs text-muted">
                <Lock size={12} /> Your data stays within the pilot and is never sold.
              </p>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}
