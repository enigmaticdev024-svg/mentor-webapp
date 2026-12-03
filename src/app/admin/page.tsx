"use client";

import Link from "next/link";
import { AlertTriangle, Download, Info } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageTitle } from "@/components/app-shell";
import { Badge, Button, Card, SectionHeader, Tabs } from "@/components/ui/primitives";
import { PILOT_WEEKS } from "@/lib/data/seed";
import { useMatchContext } from "@/lib/hooks";
import { rankMatches } from "@/lib/matching";
import { useStore } from "@/lib/store";

// Validated categorical slots (see dataviz check): brand violet, teal, amber
const C = { brand: "#6d4ff2", give: "#14a88b", get: "#f08c1a", grid: "#e7e5ef", axis: "#6b6883" };

const axisProps = { stroke: C.axis, fontSize: 12, tickLine: false, axisLine: false } as const;

export default function AdminOverview() {
  const users = useStore((s) => s.users);
  const connections = useStore((s) => s.connections);
  const threads = useStore((s) => s.threads);
  const reports = useStore((s) => s.reports);
  const skills = useStore((s) => s.skills);
  const categories = useStore((s) => s.categories);
  const weights = useStore((s) => s.weights);
  const ctx = useMatchContext();
  const toast = useStore((s) => s.toast);
  const [gapView, setGapView] = useState<"chart" | "table">("chart");

  const members = users.filter((u) => !u.isAdmin);
  const active = members.filter((u) => u.status === "active");

  const kpis = useMemo(() => {
    const accepted = connections.filter((c) => c.status === "accepted").length;
    const declined = connections.filter((c) => c.status === "declined").length;
    const messages = threads.reduce((n, t) => n + t.messages.length, 0);
    const connectedIds = new Set(
      connections.filter((c) => c.status === "accepted").flatMap((c) => [c.fromId, c.toId]),
    );
    const matchCounts = active.map((u) => rankMatches(u, users, weights, ctx).length);
    const avgMatches = matchCounts.reduce((a, b) => a + b, 0) / Math.max(1, matchCounts.length);
    const noMatch = matchCounts.filter((n) => n === 0).length;
    return {
      activation: active.length / Math.max(1, members.length),
      accepted,
      acceptance: accepted / Math.max(1, accepted + declined),
      messages,
      connectedShare: active.filter((u) => connectedIds.has(u.id)).length / Math.max(1, active.length),
      avgMatches,
      noMatch,
      openReports: reports.filter((r) => r.status === "open").length,
    };
  }, [connections, threads, active, members.length, users, weights, ctx, reports]);

  // Skills supply vs demand
  const supplyDemand = useMemo(() => {
    const offered = new Map<string, number>();
    const wanted = new Map<string, number>();
    for (const u of active) {
      u.offered.forEach((o) => offered.set(o.skillId, (offered.get(o.skillId) ?? 0) + 1));
      u.wanted.forEach((w) => wanted.set(w.skillId, (wanted.get(w.skillId) ?? 0) + 1));
    }
    const byCategory = categories.map((c) => {
      const ids = skills.filter((s) => s.categoryId === c.id).map((s) => s.id);
      return {
        category: c.name.split(" & ")[0],
        Offered: ids.reduce((n, id) => n + (offered.get(id) ?? 0), 0),
        Wanted: ids.reduce((n, id) => n + (wanted.get(id) ?? 0), 0),
      };
    });
    const gaps = skills
      .map((s) => ({ name: s.name, offered: offered.get(s.id) ?? 0, wanted: wanted.get(s.id) ?? 0 }))
      .map((s) => ({ ...s, gap: s.wanted - s.offered }))
      .filter((s) => s.wanted > 0)
      .sort((a, b) => b.gap - a.gap)
      .slice(0, 6);
    return { byCategory, gaps };
  }, [active, categories, skills]);

  const latest = PILOT_WEEKS.at(-1)!;
  const funnel = [
    { label: "Invited", value: latest.invited },
    { label: "Completed onboarding", value: latest.activated },
    { label: "Viewed a match", value: 55 },
    { label: "Made a connection", value: 44 },
    { label: "Started a conversation", value: 37 },
  ];

  return (
    <div className="space-y-6">
      <PageTitle
        title="Pilot analytics"
        sub="Founding pilot · week 4 of 12"
        action={
          <Button
            size="sm"
            variant="secondary"
            onClick={() => toast({ title: "Export queued", body: "CSV of pilot metrics will be emailed to admins.", tone: "success" })}
          >
            <Download size={14} /> Export CSV
          </Button>
        }
      />

      {/* KPI tiles (live from demo data) */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Kpi label="Activation rate" value={`${Math.round(kpis.activation * 100)}%`} sub={`${active.length} of ${members.length} invited`} />
        <Kpi label="Connections made" value={kpis.accepted} sub={`${Math.round(kpis.acceptance * 100)}% acceptance`} />
        <Kpi label="Members connected" value={`${Math.round(kpis.connectedShare * 100)}%`} sub="have ≥ 1 connection" />
        <Kpi label="Messages sent" value={kpis.messages} sub="across all threads" />
        <Kpi label="Avg. two-way matches" value={kpis.avgMatches.toFixed(1)} sub={`${kpis.noMatch} members with none`} warn={kpis.noMatch > 0} />
        <Kpi label="Open reports" value={kpis.openReports} sub="awaiting review" warn={kpis.openReports > 0} href="/admin/moderation" />
      </div>
      <p className="-mt-3 flex items-center gap-1.5 text-xs text-muted">
        <Info size={12} /> Tiles are calculated live from the demo data. Try accepting requests or tuning the matching
        rules, then come back.
      </p>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <SectionHeader title="Invited vs activated members" sub="Cumulative, by pilot week (illustrative)" />
          <div className="h-60">
            <ResponsiveContainer>
              <LineChart data={PILOT_WEEKS} margin={{ top: 8, right: 92, left: -18, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={C.grid} />
                <XAxis dataKey="week" {...axisProps} />
                <YAxis {...axisProps} allowDecimals={false} />
                <Tooltip cursor={{ stroke: C.grid, strokeWidth: 2 }} contentStyle={{ borderRadius: 12, border: `1px solid ${C.grid}`, fontSize: 12 }} />
                <Legend iconType="plainline" wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="invited" name="Invited" stroke={C.brand} strokeWidth={2} dot={{ r: 4, strokeWidth: 2, fill: "#fff" }}>
                  <LabelList dataKey="invited" position="right" content={endLabel(PILOT_WEEKS.length, "Invited")} />
                </Line>
                <Line type="monotone" dataKey="activated" name="Activated" stroke={C.give} strokeWidth={2} dot={{ r: 4, strokeWidth: 2, fill: "#fff" }}>
                  <LabelList dataKey="activated" position="right" content={endLabel(PILOT_WEEKS.length, "Activated")} />
                </Line>
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <SectionHeader title="Activation funnel" sub="Founding pilot to date (illustrative)" />
          <div className="space-y-3">
            {funnel.map((f, i) => (
              <div key={f.label}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-medium">{f.label}</span>
                  <span className="font-bold tabular-nums">
                    {f.value}
                    {i > 0 && (
                      <span className="ml-1.5 text-xs font-medium text-muted">
                        {Math.round((f.value / funnel[0].value) * 100)}%
                      </span>
                    )}
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-ink/5">
                  <div className="h-full rounded-full bg-brand-500" style={{ width: `${(f.value / funnel[0].value) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 rounded-xl bg-canvas p-3 text-xs text-ink/80">
            <b>Insight:</b> the biggest drop is invite → onboarding. Consider a reminder email at 48h and a shorter
            first-run flow.
          </p>
        </Card>

        <Card className="p-5">
          <SectionHeader title="Messages per week" sub="All pilot conversations (illustrative)" />
          <div className="h-52">
            <ResponsiveContainer>
              <BarChart data={PILOT_WEEKS} margin={{ top: 20, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={C.grid} />
                <XAxis dataKey="week" {...axisProps} />
                <YAxis {...axisProps} />
                <Tooltip cursor={{ fill: "rgba(109,79,242,0.06)" }} contentStyle={{ borderRadius: 12, border: `1px solid ${C.grid}`, fontSize: 12 }} />
                <Bar dataKey="messages" name="Messages" fill={C.brand} radius={[4, 4, 0, 0]} maxBarSize={44}>
                  <LabelList dataKey="messages" position="top" fontSize={11} fill={C.axis} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <SectionHeader title="Mentoring sessions logged" sub="Self-reported after meetings (illustrative)" />
          <div className="h-52">
            <ResponsiveContainer>
              <BarChart data={PILOT_WEEKS} margin={{ top: 20, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={C.grid} />
                <XAxis dataKey="week" {...axisProps} />
                <YAxis {...axisProps} />
                <Tooltip cursor={{ fill: "rgba(20,168,139,0.06)" }} contentStyle={{ borderRadius: 12, border: `1px solid ${C.grid}`, fontSize: 12 }} />
                <Bar dataKey="sessions" name="Sessions" fill={C.give} radius={[4, 4, 0, 0]} maxBarSize={44}>
                  <LabelList dataKey="sessions" position="top" fontSize={11} fill={C.axis} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Supply vs demand */}
      <Card className="p-5">
        <SectionHeader
          title="Skills supply vs demand"
          sub="Where the pilot needs more mentors (live from member profiles)"
          action={
            <Tabs
              value={gapView}
              onChange={setGapView}
              tabs={[
                { value: "chart", label: "By category" },
                { value: "table", label: "Top gaps" },
              ]}
            />
          }
        />
        {gapView === "chart" ? (
          <div className="h-72">
            <ResponsiveContainer>
              <BarChart data={supplyDemand.byCategory} layout="vertical" margin={{ top: 0, right: 24, left: 8, bottom: 0 }} barGap={2}>
                <CartesianGrid horizontal={false} stroke={C.grid} />
                <XAxis type="number" {...axisProps} allowDecimals={false} />
                <YAxis type="category" dataKey="category" {...axisProps} width={110} />
                <Tooltip cursor={{ fill: "rgba(27,24,48,0.04)" }} contentStyle={{ borderRadius: 12, border: `1px solid ${C.grid}`, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Offered" fill={C.give} radius={[0, 4, 4, 0]} maxBarSize={14}>
                  <LabelList dataKey="Offered" position="right" fontSize={11} fill={C.axis} />
                </Bar>
                <Bar dataKey="Wanted" fill={C.get} radius={[0, 4, 4, 0]} maxBarSize={14}>
                  <LabelList dataKey="Wanted" position="right" fontSize={11} fill={C.axis} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted uppercase">
                  <th className="py-2 font-semibold">Skill</th>
                  <th className="py-2 text-right font-semibold">Want it</th>
                  <th className="py-2 text-right font-semibold">Offer it</th>
                  <th className="py-2 text-right font-semibold">Gap</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {supplyDemand.gaps.map((g) => (
                  <tr key={g.name}>
                    <td className="py-2.5 font-medium">{g.name}</td>
                    <td className="py-2.5 text-right tabular-nums">{g.wanted}</td>
                    <td className="py-2.5 text-right tabular-nums">{g.offered}</td>
                    <td className="py-2.5 text-right">
                      {g.gap > 0 ? (
                        <Badge tone="warning">
                          <AlertTriangle size={11} /> {g.gap} short
                        </Badge>
                      ) : (
                        <Badge tone="success">Balanced</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-xs text-muted">
              Use this to target recruitment for the next cohort, e.g. invite people who can offer the top-gap skills.
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}

function Kpi({
  label,
  value,
  sub,
  warn,
  href,
}: {
  label: string;
  value: string | number;
  sub: string;
  warn?: boolean;
  href?: string;
}) {
  const body = (
    <Card className={`h-full p-4 ${href ? "transition hover:ring-2 hover:ring-brand-200" : ""}`}>
      <p className="text-xs font-semibold text-muted">{label}</p>
      <p className="mt-1 text-2xl font-extrabold tabular-nums">{value}</p>
      <p className={`mt-0.5 flex items-center gap-1 text-xs ${warn ? "text-amber-700" : "text-muted"}`}>
        {warn && <AlertTriangle size={11} />}
        {sub}
      </p>
    </Card>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

/** Direct label at the end of a line series. */
function endLabel(count: number, name: string) {
  function EndLabel(props: { index?: number; x?: unknown; y?: unknown; value?: unknown }) {
    if (props.index !== count - 1) return null;
    return (
      <text x={Number(props.x) + 8} y={Number(props.y) + 4} fontSize={11} fill={C.axis} fontWeight={600}>
        {name} {String(props.value ?? "")}
      </text>
    );
  }
  return EndLabel;
}
