"use client";

import Link from "next/link";
import { Download, Search, Send } from "lucide-react";
import { useMemo, useState } from "react";
import { PageTitle } from "@/components/app-shell";
import { Avatar, Badge, Button, Card, Select } from "@/components/ui/primitives";
import { STAGE_LABEL } from "@/lib/config";
import { timeAgo } from "@/lib/hooks";
import { useStore } from "@/lib/store";
import type { UserStatus } from "@/lib/types";

const STATUS_TONE: Record<UserStatus, "success" | "warning" | "danger"> = {
  active: "success",
  invited: "warning",
  suspended: "danger",
};

export default function AdminUsers() {
  const users = useStore((s) => s.users);
  const cohorts = useStore((s) => s.cohorts);
  const connections = useStore((s) => s.connections);
  const reports = useStore((s) => s.reports);
  const setStatus = useStore((s) => s.setUserStatus);
  const toast = useStore((s) => s.toast);
  const [q, setQ] = useState("");
  const [status, setStatusFilter] = useState("all");
  const [cohort, setCohort] = useState("all");

  const rows = useMemo(
    () =>
      users
        .filter((u) => !u.isAdmin)
        .filter((u) => status === "all" || u.status === status)
        .filter((u) => cohort === "all" || u.cohortId === cohort)
        .filter((u) => `${u.name} ${u.org} ${u.role} ${u.industry}`.toLowerCase().includes(q.toLowerCase()))
        .map((u) => ({
          u,
          conns: connections.filter((c) => c.status === "accepted" && (c.fromId === u.id || c.toId === u.id)).length,
          reports: reports.filter((r) => r.targetId === u.id).length,
        }))
        .sort((a, b) => b.u.lastActiveAt.localeCompare(a.u.lastActiveAt)),
    [users, status, cohort, q, connections, reports],
  );

  return (
    <div>
      <PageTitle
        title="Members"
        sub={`${rows.length} shown · pilot capacity 75, scaling to 250`}
        action={
          <Button size="sm" variant="secondary" onClick={() => toast({ title: "Member list exported", tone: "success" })}>
            <Download size={14} /> Export
          </Button>
        }
      />
      <div className="mb-4 grid gap-2 sm:grid-cols-[1fr_180px_200px]">
        <div className="relative">
          <Search size={16} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, organisation, role…"
            className="h-11 w-full rounded-xl border border-line bg-surface pr-3 pl-10 text-sm focus:border-brand-400 focus:ring-4 focus:ring-brand-100 focus:outline-none"
          />
        </div>
        <Select value={status} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="invited">Invited (not joined)</option>
          <option value="suspended">Suspended</option>
        </Select>
        <Select value={cohort} onChange={(e) => setCohort(e.target.value)}>
          <option value="all">All cohorts</option>
          {cohorts.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs text-muted uppercase">
              <th className="px-4 py-3 font-semibold">Member</th>
              <th className="px-4 py-3 font-semibold">Cohort</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 text-right font-semibold">Connections</th>
              <th className="px-4 py-3 font-semibold">Last active</th>
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map(({ u, conns, reports: r }) => (
              <tr key={u.id} className="hover:bg-canvas/60">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={u.name} hue={u.hue} size={34} />
                    <div className="min-w-0">
                      <p className="font-semibold">
                        {u.name}
                        {r > 0 && (
                          <Badge tone="danger" className="ml-2">
                            {r} report{r > 1 && "s"}
                          </Badge>
                        )}
                      </p>
                      <p className="truncate text-xs text-muted">
                        {u.role} · {u.org} · {STAGE_LABEL[u.careerStage]}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs">{cohorts.find((c) => c.id === u.cohortId)?.name}</td>
                <td className="px-4 py-3">
                  <Badge tone={STATUS_TONE[u.status]} className="capitalize">
                    {u.status}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right tabular-nums">{conns}</td>
                <td className="px-4 py-3 text-xs text-muted">{u.status === "invited" ? "Not joined" : timeAgo(u.lastActiveAt)}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1.5">
                    {u.status === "invited" && (
                      <Button size="sm" variant="ghost" onClick={() => toast({ title: `Invite re-sent to ${u.name}`, tone: "success" })}>
                        <Send size={13} /> Resend
                      </Button>
                    )}
                    {u.status === "active" && (
                      <Button size="sm" variant="ghost" className="text-red-600" onClick={() => setStatus(u.id, "suspended")}>
                        Suspend
                      </Button>
                    )}
                    {u.status === "suspended" && (
                      <Button size="sm" variant="ghost" onClick={() => setStatus(u.id, "active")}>
                        Reinstate
                      </Button>
                    )}
                    <Button size="sm" variant="secondary" href={`/profile/${u.id}`}>
                      View
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <p className="mt-3 text-xs text-muted">
        Admin actions are written to an audit log in production. Suspended members are hidden from discovery
        immediately. <Link href="/admin/moderation" className="font-semibold text-brand-700">Review reports →</Link>
      </p>
    </div>
  );
}
