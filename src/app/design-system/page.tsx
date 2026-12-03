"use client";

import Link from "next/link";
import { ArrowLeft, Heart, Inbox, Plus } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Logo, LogoMark } from "@/components/logo";
import { DirectionBadge, Exchange, MatchReasons } from "@/components/match";
import { SkillChip, SkillLegend } from "@/components/skills";
import { Sheet } from "@/components/ui/overlay";
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  MatchRing,
  ProgressBar,
  Select,
  Tabs,
  Textarea,
  Toggle,
} from "@/components/ui/primitives";
import { DEFAULT_WEIGHTS } from "@/lib/config";
import { ME_ID } from "@/lib/data/users";
import { useMatchContext } from "@/lib/hooks";
import { scoreMatch } from "@/lib/matching";
import { useStore } from "@/lib/store";

const RAMPS: { name: string; role: string; steps: [string, string][] }[] = [
  {
    name: "brand",
    role: "Primary actions, focus, selection",
    steps: [["50", "#f3f1ff"], ["100", "#e8e4ff"], ["200", "#d3ccff"], ["300", "#b2a5ff"], ["400", "#8f78fb"], ["500", "#6d4ff2"], ["600", "#5b35e0"], ["700", "#4b28bd"], ["800", "#3e239a"], ["900", "#2a1a66"]],
  },
  {
    name: "give",
    role: "Skills a person offers (teaches)",
    steps: [["50", "#effcf9"], ["100", "#d0f6ee"], ["200", "#a2ecdd"], ["500", "#14a88b"], ["600", "#0d8a73"], ["700", "#0f6e5d"]],
  },
  {
    name: "get",
    role: "Skills a person wants (learns)",
    steps: [["50", "#fff8ed"], ["100", "#ffeed3"], ["200", "#ffd9a5"], ["500", "#f08c1a"], ["600", "#d56f0b"], ["700", "#b0530c"]],
  },
  {
    name: "neutral",
    role: "Text, borders, surfaces",
    steps: [["ink", "#1b1830"], ["muted", "#6b6883"], ["line", "#e7e5ef"], ["canvas", "#f7f6fb"], ["surface", "#ffffff"]],
  },
];

export default function DesignSystemPage() {
  const users = useStore((s) => s.users);
  const ctx = useMatchContext();
  const me = users.find((u) => u.id === ME_ID)!;
  const maya = users.find((u) => u.id === "u-maya")!;
  const match = scoreMatch(me, maya, DEFAULT_WEIGHTS, ctx);
  const [tab, setTab] = useState<"a" | "b" | "c">("a");
  const [on, setOn] = useState(true);
  const [sheet, setSheet] = useState(false);

  return (
    <div className="min-h-dvh bg-canvas">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Logo />
          <Link href="/" className="flex items-center gap-1 text-sm font-semibold text-muted hover:text-ink">
            <ArrowLeft size={15} /> Back to app
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-12 px-5 py-10">
        <div>
          <Badge tone="brand">v0.1 · prototype</Badge>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight">Design system</h1>
          <p className="mt-2 max-w-2xl text-muted">
            Tokens and reusable components behind every screen. They live in <code>globals.css</code> (Tailwind v4
            theme) and <code>src/components/ui</code>, and mirror one-to-one into a Figma library so designers and
            developers share one source of truth.
          </p>
        </div>

        <Section title="Colour" sub="Semantic, not decorative: teal always means “offers”, amber always means “wants”.">
          <div className="grid gap-4 md:grid-cols-2">
            {RAMPS.map((r) => (
              <Card key={r.name} className="p-4">
                <p className="font-bold">{r.name}</p>
                <p className="mb-3 text-xs text-muted">{r.role}</p>
                <div className="flex overflow-hidden rounded-xl border border-line">
                  {r.steps.map(([step, hex]) => (
                    <div key={step} className="flex-1">
                      <div className="h-12" style={{ background: hex }} />
                      <div className="bg-surface px-1 py-1 text-center">
                        <p className="text-[10px] font-bold">{step}</p>
                        <p className="font-mono text-[9px] text-muted">{hex}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </Section>

        <Section title="Typography" sub="Plus Jakarta Sans: friendly, professional, highly legible on mobile.">
          <Card className="space-y-3 p-6">
            <p className="text-4xl font-extrabold tracking-tight">Display · 36 / extrabold</p>
            <p className="text-2xl font-extrabold">Page title · 24 / extrabold</p>
            <p className="text-base font-bold">Section header · 16 / bold</p>
            <p className="text-sm">Body · 14 / regular: the quick brown fox shares product strategy.</p>
            <p className="text-xs text-muted">Caption · 12 / muted</p>
          </Card>
        </Section>

        <Section title="Brand">
          <Card className="flex flex-wrap items-center gap-8 p-6">
            <LogoMark size={56} />
            <Logo />
            <div className="rounded-2xl bg-ink p-4">
              <Logo light />
            </div>
            <p className="max-w-xs text-sm text-muted">Two interlocking arcs: knowledge flowing in both directions.</p>
          </Card>
        </Section>

        <Section title="Buttons">
          <Card className="space-y-4 p-6">
            <Row>
              <Button>Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="soft">Soft</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Danger</Button>
              <Button disabled>Disabled</Button>
            </Row>
            <Row>
              <Button size="sm">
                <Plus size={14} /> Small
              </Button>
              <Button>Medium</Button>
              <Button size="lg">Large</Button>
              <Button size="icon" aria-label="Like">
                <Heart size={18} />
              </Button>
            </Row>
          </Card>
        </Section>

        <Section title="Form controls">
          <Card className="grid gap-4 p-6 md:grid-cols-2">
            <Field label="Text input" hint="Helper text">
              <Input placeholder="Placeholder" />
            </Field>
            <Field label="Select">
              <Select>
                <option>Option one</option>
                <option>Option two</option>
              </Select>
            </Field>
            <Field label="Textarea">
              <Textarea rows={3} placeholder="Write something…" />
            </Field>
            <div>
              <Toggle checked={on} onChange={setOn} label="Toggle" description="Accessible switch with role=switch" />
              <Tabs
                className="mt-3"
                value={tab}
                onChange={setTab}
                tabs={[
                  { value: "a", label: "Tab one" },
                  { value: "b", label: "Tab two", count: 3 },
                  { value: "c", label: "Tab three" },
                ]}
              />
            </div>
          </Card>
        </Section>

        <Section title="Badges, chips & avatars">
          <Card className="space-y-4 p-6">
            <Row>
              <Badge>Neutral</Badge>
              <Badge tone="brand">Brand</Badge>
              <Badge tone="give">Give</Badge>
              <Badge tone="get">Get</Badge>
              <Badge tone="success">Success</Badge>
              <Badge tone="warning">Warning</Badge>
              <Badge tone="danger">Danger</Badge>
              <DirectionBadge match={match} />
            </Row>
            <Row>
              <SkillChip skillId="product-strategy" kind="give" strength={3} />
              <SkillChip skillId="ux-research" kind="give" strength={2} />
              <SkillChip skillId="fin-model" kind="get" strength={3} />
              <SkillChip skillId="python" kind="get" strength={1} size="sm" />
              <SkillLegend />
            </Row>
            <Row>
              {users.slice(0, 6).map((u, i) => (
                <Avatar key={u.id} name={u.name} hue={u.hue} size={[24, 32, 40, 48, 56, 64][i]} />
              ))}
            </Row>
          </Card>
        </Section>

        <Section title="Matching components" sub="The visual language for explainable recommendations.">
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="space-y-4 p-6">
              <Row>
                <MatchRing score={92} />
                <MatchRing score={68} size={64} />
                <MatchRing score={41} size={44} />
              </Row>
              <ProgressBar value={0.66} />
              <MatchReasons match={match} />
            </Card>
            <Card className="p-6">
              <Exchange match={match} other={maya} />
            </Card>
          </div>
        </Section>

        <Section title="Feedback & overlays">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <EmptyState icon={<Inbox />} title="Empty state" body="Every list has a helpful empty state with a next action." action={<Button size="sm">Call to action</Button>} />
            </Card>
            <Card className="flex flex-col items-start justify-center gap-3 p-6">
              <Button onClick={() => setSheet(true)}>Open sheet / dialog</Button>
              <Button
                variant="secondary"
                onClick={() => useStore.getState().toast({ title: "This is a toast", body: "Used for confirmations.", tone: "success" })}
              >
                Show toast
              </Button>
              <p className="text-xs text-muted">Sheets become bottom sheets on mobile and dialogs on desktop. Esc closes them.</p>
            </Card>
          </div>
        </Section>
      </main>

      <Sheet open={sheet} onClose={() => setSheet(false)} title="Example sheet" footer={<Button onClick={() => setSheet(false)}>Done</Button>}>
        <p className="text-sm text-muted">Content goes here.</p>
      </Sheet>
    </div>
  );
}

function Section({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-xl font-extrabold">{title}</h2>
      {sub && <p className="mb-4 text-sm text-muted">{sub}</p>}
      {!sub && <div className="mb-4" />}
      {children}
    </section>
  );
}

function Row({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3">{children}</div>;
}
