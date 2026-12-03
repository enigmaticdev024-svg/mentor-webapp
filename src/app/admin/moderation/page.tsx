"use client";

import Link from "next/link";
import { ArrowRight, Flag, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { PageTitle } from "@/components/app-shell";
import { Avatar, Badge, Button, Card, EmptyState, Tabs } from "@/components/ui/primitives";
import { timeAgo } from "@/lib/hooks";
import { useStore } from "@/lib/store";
import type { ReportReason, ReportStatus } from "@/lib/types";

const REASON: Record<ReportReason, string> = {
  spam: "Spam / selling",
  harassment: "Harassment",
  inappropriate: "Inappropriate behaviour",
  fake: "Fake profile",
  other: "Other",
};

const OUTCOME: Record<Exclude<ReportStatus, "open">, { label: string; tone: "neutral" | "warning" | "danger" }> = {
  dismissed: { label: "Dismissed", tone: "neutral" },
  warned: { label: "Warning sent", tone: "warning" },
  suspended: { label: "Member suspended", tone: "danger" },
};

export default function ModerationPage() {
  const reports = useStore((s) => s.reports);
  const users = useStore((s) => s.users);
  const resolve = useStore((s) => s.resolveReport);
  const toast = useStore((s) => s.toast);
  const [tab, setTab] = useState<"open" | "resolved">("open");
  const user = (id: string) => users.find((u) => u.id === id)!;

  const open = reports.filter((r) => r.status === "open");
  const list = (tab === "open" ? open : reports.filter((r) => r.status !== "open")).sort((a, b) => b.at.localeCompare(a.at));

  const act = (id: string, status: Exclude<ReportStatus, "open">, name: string) => {
    resolve(id, status);
    toast({
      title: status === "dismissed" ? "Report dismissed" : status === "warned" ? `Warning sent to ${name}` : `${name} suspended`,
      body: "The reporter has been notified that their report was reviewed.",
      tone: "success",
    });
  };

  return (
    <div className="max-w-3xl">
      <PageTitle title="Moderation" sub="Reports from members, reviewed within 24 hours during the pilot" />
      <Tabs
        className="mb-5 max-w-xs"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "open", label: "Open", count: open.length },
          { value: "resolved", label: "Resolved" },
        ]}
      />

      {list.length === 0 && (
        <Card>
          <EmptyState icon={<ShieldCheck />} title="Queue is clear" body="No reports waiting. Nice work keeping the community safe." />
        </Card>
      )}

      <div className="space-y-4">
        {list.map((r) => {
          const target = user(r.targetId);
          const reporter = user(r.reporterId);
          const priorReports = reports.filter((x) => x.targetId === r.targetId).length;
          return (
            <Card key={r.id} className="p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="danger">
                  <Flag size={11} /> {REASON[r.reason]}
                </Badge>
                {priorReports > 1 && <Badge tone="warning">{priorReports} reports about this member</Badge>}
                {r.status !== "open" && <Badge tone={OUTCOME[r.status].tone}>{OUTCOME[r.status].label}</Badge>}
                <span className="ml-auto text-xs text-muted">{timeAgo(r.at)}</span>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
                <span className="flex items-center gap-2">
                  <Avatar name={reporter.name} hue={reporter.hue} size={28} />
                  <span className="text-muted">{reporter.name}</span>
                </span>
                <ArrowRight size={14} className="text-muted" />
                <Link href={`/profile/${target.id}`} className="flex items-center gap-2 font-semibold hover:underline">
                  <Avatar name={target.name} hue={target.hue} size={28} />
                  {target.name}
                  <span className="text-xs font-normal text-muted">({target.status})</span>
                </Link>
              </div>
              <p className="mt-3 rounded-xl bg-canvas p-3 text-sm text-ink/85">“{r.details || "No details provided."}”</p>
              {r.status === "open" && (
                <div className="mt-4 flex flex-wrap justify-end gap-2">
                  <Button size="sm" variant="ghost" onClick={() => act(r.id, "dismissed", target.name)}>
                    Dismiss
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => act(r.id, "warned", target.name)}>
                    Send warning
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => act(r.id, "suspended", target.name)}>
                    Suspend member
                  </Button>
                </div>
              )}
            </Card>
          );
        })}
      </div>
      <p className="mt-6 text-xs text-muted">
        Reporters stay anonymous to the reported member. Every decision is recorded in the audit log, and suspended
        members are removed from discovery straight away.
      </p>
    </div>
  );
}
