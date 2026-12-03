"use client";

import { Eye, Save } from "lucide-react";
import { useState } from "react";
import { PageTitle } from "@/components/app-shell";
import { PersonMeta } from "@/components/match";
import { SkillPicker, fromOffered, fromWanted, toOffered, toWanted } from "@/components/skills";
import { Avatar, Button, Card, Field, Input, Select, Tabs, Textarea, cn } from "@/components/ui/primitives";
import { AVAILABILITY_LABEL, FORMAT_LABEL, INDUSTRIES, STAGE_LABEL } from "@/lib/config";
import { GOALS } from "@/lib/data/taxonomy";
import { useMatches, useMe } from "@/lib/hooks";
import { useStore } from "@/lib/store";
import type { Availability, CareerStage, Format } from "@/lib/types";

type Section = "profile" | "offered" | "wanted" | "prefs";

export default function MePage() {
  const me = useMe();
  return <MeEditor key={me.id} />;
}

function MeEditor() {
  const me = useMe();
  const updateMe = useStore((s) => s.updateMe);
  const toast = useStore((s) => s.toast);
  const matchCount = useMatches().length;
  const [section, setSection] = useState<Section>("profile");

  const [draft, setDraft] = useState(() => ({
    name: me.name,
    pronouns: me.pronouns ?? "",
    headline: me.headline,
    bio: me.bio,
    role: me.role,
    org: me.org,
    industry: me.industry,
    location: me.location,
    careerStage: me.careerStage,
    offered: fromOffered(me.offered),
    wanted: fromWanted(me.wanted),
    goals: me.goals,
    formats: me.formats,
    availability: me.availability,
  }));
  const set = (patch: Partial<typeof draft>) => setDraft((d) => ({ ...d, ...patch }));

  const save = () => {
    updateMe({
      ...draft,
      pronouns: draft.pronouns || undefined,
      offered: toOffered(draft.offered),
      wanted: toWanted(draft.wanted),
    });
    toast({ title: "Profile saved", body: "Your matches have been recalculated.", tone: "success" });
  };

  return (
    <div>
      <PageTitle
        title="Your profile"
        sub="Keep your skills current. Every change re-ranks your matches instantly."
        action={
          <Button variant="secondary" size="sm" href={`/profile/${me.id}`}>
            <Eye size={15} /> Preview
          </Button>
        }
      />

      <Card className="mb-5 flex items-center gap-4 p-5">
        <Avatar name={draft.name || me.name} hue={me.hue} size={64} />
        <div className="min-w-0 flex-1">
          <p className="text-lg font-bold">{draft.name}</p>
          <p className="text-sm text-muted">
            {draft.role} · {draft.org}
          </p>
          <div className="mt-1">
            <PersonMeta user={me} compact />
          </div>
        </div>
        <div className="hidden text-right sm:block">
          <p className="text-2xl font-extrabold">{matchCount}</p>
          <p className="text-xs text-muted">active matches</p>
        </div>
      </Card>

      <Tabs
        className="no-scrollbar mb-5 overflow-x-auto"
        value={section}
        onChange={setSection}
        tabs={[
          { value: "profile", label: "Profile" },
          { value: "offered", label: "I offer" },
          { value: "wanted", label: "I want" },
          { value: "prefs", label: "Goals" },
        ]}
      />

      <Card className="p-5 sm:p-6">
        {section === "profile" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name">
              <Input value={draft.name} onChange={(e) => set({ name: e.target.value })} />
            </Field>
            <Field label="Pronouns">
              <Input value={draft.pronouns} onChange={(e) => set({ pronouns: e.target.value })} placeholder="optional" />
            </Field>
            <Field label="Role">
              <Input value={draft.role} onChange={(e) => set({ role: e.target.value })} />
            </Field>
            <Field label="Organisation">
              <Input value={draft.org} onChange={(e) => set({ org: e.target.value })} />
            </Field>
            <Field label="Industry">
              <Select value={draft.industry} onChange={(e) => set({ industry: e.target.value })}>
                {INDUSTRIES.map((i) => (
                  <option key={i}>{i}</option>
                ))}
              </Select>
            </Field>
            <Field label="Career stage">
              <Select value={draft.careerStage} onChange={(e) => set({ careerStage: e.target.value as CareerStage })}>
                {(Object.keys(STAGE_LABEL) as CareerStage[]).map((s) => (
                  <option key={s} value={s}>
                    {STAGE_LABEL[s]}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="sm:col-span-2">
              <Field label="Headline">
                <Input value={draft.headline} onChange={(e) => set({ headline: e.target.value })} maxLength={90} />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="About you" hint="What you're working on, and what a great exchange looks like for you.">
                <Textarea rows={4} value={draft.bio} onChange={(e) => set({ bio: e.target.value })} />
              </Field>
            </div>
          </div>
        )}
        {section === "offered" && (
          <SkillPicker kind="give" value={draft.offered} onChange={(v) => set({ offered: v })} disabledIds={draft.wanted.map((w) => w.skillId)} />
        )}
        {section === "wanted" && (
          <SkillPicker kind="get" value={draft.wanted} onChange={(v) => set({ wanted: v })} disabledIds={draft.offered.map((o) => o.skillId)} />
        )}
        {section === "prefs" && (
          <div className="space-y-6">
            <div>
              <p className="mb-2 text-sm font-semibold">Goals (up to 3)</p>
              <div className="flex flex-wrap gap-2">
                {GOALS.map((g) => (
                  <Pill
                    key={g.id}
                    on={draft.goals.includes(g.id)}
                    onClick={() =>
                      set({
                        goals: draft.goals.includes(g.id)
                          ? draft.goals.filter((x) => x !== g.id)
                          : draft.goals.length < 3
                            ? [...draft.goals, g.id]
                            : draft.goals,
                      })
                    }
                  >
                    {g.label}
                  </Pill>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold">Formats</p>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(FORMAT_LABEL) as Format[]).map((f) => (
                  <Pill
                    key={f}
                    on={draft.formats.includes(f)}
                    onClick={() =>
                      set({ formats: draft.formats.includes(f) ? draft.formats.filter((x) => x !== f) : [...draft.formats, f] })
                    }
                  >
                    {FORMAT_LABEL[f]}
                  </Pill>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold">Availability</p>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(AVAILABILITY_LABEL) as Availability[]).map((a) => (
                  <Pill key={a} on={draft.availability === a} onClick={() => set({ availability: a })}>
                    {AVAILABILITY_LABEL[a]}
                  </Pill>
                ))}
              </div>
            </div>
          </div>
        )}
      </Card>

      <div className="sticky bottom-24 mt-5 flex justify-end lg:bottom-6">
        <Button size="lg" onClick={save} className="shadow-[var(--shadow-pop)]">
          <Save size={18} /> Save changes
        </Button>
      </div>
    </div>
  );
}

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-3.5 py-2 text-sm font-semibold transition",
        on ? "border-brand-500 bg-brand-600 text-white" : "border-line bg-surface hover:border-ink/30",
      )}
    >
      {children}
    </button>
  );
}
