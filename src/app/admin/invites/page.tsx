"use client";

import { Copy, KeyRound, Mail, Plus } from "lucide-react";
import { useState } from "react";
import { PageTitle } from "@/components/app-shell";
import { Sheet } from "@/components/ui/overlay";
import { Badge, Button, Card, Field, Input, ProgressBar, SectionHeader, Select, Textarea } from "@/components/ui/primitives";
import { useStore } from "@/lib/store";
import type { Cohort } from "@/lib/types";

const STATUS_TONE: Record<Cohort["status"], "success" | "brand" | "neutral"> = {
  active: "success",
  scheduled: "brand",
  closed: "neutral",
};

export default function AdminInvites() {
  const cohorts = useStore((s) => s.cohorts);
  const users = useStore((s) => s.users);
  const addCohort = useStore((s) => s.addCohort);
  const setCohortStatus = useStore((s) => s.setCohortStatus);
  const toast = useStore((s) => s.toast);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ name: "", org: "", capacity: 25 });
  const [emails, setEmails] = useState("");
  const [target, setTarget] = useState(cohorts[0]?.id ?? "");

  const totalCap = cohorts.reduce((n, c) => n + c.capacity, 0);
  const totalUsed = users.filter((u) => !u.isAdmin).length;
  const emailCount = emails.split(/[\s,;]+/).filter((e) => /.+@.+\..+/.test(e)).length;

  return (
    <div className="space-y-6">
      <PageTitle
        title="Invites & cohorts"
        sub="Invite-only access keeps each pilot cohort small and supported"
        action={
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus size={15} /> New cohort
          </Button>
        }
      />

      <Card className="p-5">
        <div className="mb-2 flex justify-between text-sm">
          <span className="font-semibold">Pilot roadmap capacity</span>
          <span className="font-bold tabular-nums">
            {totalUsed} / {totalCap} seats
          </span>
        </div>
        <ProgressBar value={totalUsed / totalCap} />
        <p className="mt-2 text-xs text-muted">Founding pilot of 50–75 members, then wave 2 expands to 250 after validation.</p>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        {cohorts.map((c) => {
          const used = users.filter((u) => u.cohortId === c.id && !u.isAdmin).length;
          return (
            <Card key={c.id} className="flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold">{c.name}</p>
                  <p className="text-xs text-muted">{c.org}</p>
                </div>
                <Badge tone={STATUS_TONE[c.status]} className="capitalize">
                  {c.status}
                </Badge>
              </div>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(c.code).catch(() => {});
                  toast({ title: `Copied ${c.code}` });
                }}
                className="mt-4 flex items-center justify-between rounded-xl border border-dashed border-brand-300 bg-brand-50/60 px-3 py-2 font-mono text-sm font-bold text-brand-800 hover:bg-brand-50"
              >
                <span className="flex items-center gap-2">
                  <KeyRound size={14} /> {c.code}
                </span>
                <Copy size={14} />
              </button>
              <div className="mt-4">
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-muted">Seats used</span>
                  <span className="font-semibold">
                    {used} / {c.capacity}
                  </span>
                </div>
                <ProgressBar value={used / c.capacity} />
              </div>
              <p className="mt-3 text-xs text-muted">
                {c.status === "scheduled" ? "Opens" : "Started"} {new Date(c.startsAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}
              </p>
              <div className="mt-auto flex gap-2 pt-4">
                {c.status !== "active" && (
                  <Button size="sm" variant="soft" onClick={() => setCohortStatus(c.id, "active")}>
                    Open cohort
                  </Button>
                )}
                {c.status === "active" && (
                  <Button size="sm" variant="secondary" onClick={() => setCohortStatus(c.id, "closed")}>
                    Close to new joins
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="p-5">
        <SectionHeader title="Send invitations" sub="Paste email addresses. Each person gets a personal link and the cohort code." />
        <div className="grid gap-3 md:grid-cols-[1fr_220px]">
          <Textarea rows={4} value={emails} onChange={(e) => setEmails(e.target.value)} placeholder={"alex@company.com, sam@charity.org\n…"} />
          <div className="flex flex-col gap-2">
            <Select value={target} onChange={(e) => setTarget(e.target.value)}>
              {cohorts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
            <Button
              disabled={emailCount === 0}
              onClick={() => {
                toast({
                  title: `${emailCount} invitation${emailCount > 1 ? "s" : ""} queued`,
                  body: `For ${cohorts.find((c) => c.id === target)?.name}. Reminders go out automatically after 48h.`,
                  tone: "success",
                });
                setEmails("");
              }}
            >
              <Mail size={15} /> Send {emailCount || ""} invite{emailCount === 1 ? "" : "s"}
            </Button>
          </div>
        </div>
      </Card>

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title="Create a cohort"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!draft.name.trim()}
              onClick={() => {
                const code = `${draft.name.replace(/[^a-z]/gi, "").slice(0, 6).toUpperCase() || "COHORT"}-${Math.floor(100 + Math.random() * 900)}`;
                addCohort({
                  name: draft.name.trim(),
                  org: draft.org.trim() || "Mixed organisations",
                  capacity: draft.capacity,
                  code,
                  status: "scheduled",
                  startsAt: new Date(Date.now() + 14 * 86_400_000).toISOString(),
                });
                toast({ title: `Cohort created: code ${code}`, tone: "success" });
                setDraft({ name: "", org: "", capacity: 25 });
                setOpen(false);
              }}
            >
              Create cohort
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Field label="Cohort name">
            <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="e.g. Women in Tech circle" />
          </Field>
          <Field label="Partner organisation(s)">
            <Input value={draft.org} onChange={(e) => setDraft({ ...draft, org: e.target.value })} placeholder="optional" />
          </Field>
          <Field label="Capacity" hint="A unique invite code is generated automatically.">
            <Input type="number" min={5} max={250} value={draft.capacity} onChange={(e) => setDraft({ ...draft, capacity: Number(e.target.value) })} />
          </Field>
        </div>
      </Sheet>
    </div>
  );
}
