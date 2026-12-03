"use client";

import { Check, Pencil, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { PageTitle } from "@/components/app-shell";
import { Badge, Button, Card, Input, cn } from "@/components/ui/primitives";
import { useStore } from "@/lib/store";
import type { Skill } from "@/lib/types";

export default function TaxonomyPage() {
  const categories = useStore((s) => s.categories);
  const skills = useStore((s) => s.skills);
  const users = useStore((s) => s.users);
  const addSkill = useStore((s) => s.addSkill);
  const addCategory = useStore((s) => s.addCategory);
  const [newCat, setNewCat] = useState("");

  const usage = useMemo(() => {
    const m = new Map<string, { offered: number; wanted: number }>();
    for (const u of users) {
      u.offered.forEach((o) => {
        const x = m.get(o.skillId) ?? { offered: 0, wanted: 0 };
        x.offered++;
        m.set(o.skillId, x);
      });
      u.wanted.forEach((w) => {
        const x = m.get(w.skillId) ?? { offered: 0, wanted: 0 };
        x.wanted++;
        m.set(w.skillId, x);
      });
    }
    return m;
  }, [users]);

  return (
    <div>
      <PageTitle
        title="Skills taxonomy"
        sub={`${skills.filter((s) => s.active).length} active skills in ${categories.length} categories. Changes apply to pickers instantly.`}
      />
      <div className="grid gap-4 lg:grid-cols-2">
        {categories.map((c) => (
          <CategoryCard
            key={c.id}
            name={c.name}
            skills={skills.filter((s) => s.categoryId === c.id)}
            usage={usage}
            onAdd={(name) => addSkill(name, c.id)}
          />
        ))}
        <Card className="flex flex-col justify-center gap-3 border-2 border-dashed border-line bg-transparent p-5 shadow-none">
          <p className="text-sm font-bold">Add a category</p>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (newCat.trim()) addCategory(newCat.trim());
              setNewCat("");
            }}
          >
            <Input value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="e.g. Health & social care" />
            <Button type="submit" disabled={!newCat.trim()}>
              <Plus size={16} />
            </Button>
          </form>
        </Card>
      </div>
      <p className="mt-6 text-xs text-muted">
        Retired skills stay on existing profiles (so nobody loses history) but disappear from pickers and stop
        generating new matches.
      </p>
    </div>
  );
}

function CategoryCard({
  name,
  skills,
  usage,
  onAdd,
}: {
  name: string;
  skills: Skill[];
  usage: Map<string, { offered: number; wanted: number }>;
  onAdd: (name: string) => void;
}) {
  const update = useStore((s) => s.updateSkill);
  const [adding, setAdding] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  return (
    <Card className="p-5">
      <div className="mb-3 flex items-center justify-between">
        <p className="font-bold">{name}</p>
        <Badge>{skills.length} skills</Badge>
      </div>
      <div className="divide-y divide-line">
        {skills.map((s) => {
          const u = usage.get(s.id) ?? { offered: 0, wanted: 0 };
          return (
            <div key={s.id} className={cn("flex items-center gap-2 py-2", !s.active && "opacity-50")}>
              {editing === s.id ? (
                <form
                  className="flex flex-1 gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (editName.trim()) update(s.id, { name: editName.trim() });
                    setEditing(null);
                  }}
                >
                  <Input autoFocus value={editName} onChange={(e) => setEditName(e.target.value)} className="h-9" />
                  <Button size="sm" type="submit">
                    <Check size={14} />
                  </Button>
                </form>
              ) : (
                <>
                  <span className="flex-1 text-sm font-medium">{s.name}</span>
                  <span className="hidden text-[11px] text-muted sm:inline" title="Members offering / wanting">
                    <span className="text-give-700">{u.offered} offer</span> · <span className="text-get-700">{u.wanted} want</span>
                  </span>
                  <button
                    onClick={() => {
                      setEditing(s.id);
                      setEditName(s.name);
                    }}
                    aria-label={`Rename ${s.name}`}
                    className="rounded-lg p-1.5 text-muted hover:bg-ink/5 hover:text-ink"
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    onClick={() => update(s.id, { active: !s.active })}
                    className="w-16 rounded-lg px-2 py-1 text-[11px] font-semibold text-muted hover:bg-ink/5 hover:text-ink"
                  >
                    {s.active ? "Retire" : "Restore"}
                  </button>
                </>
              )}
            </div>
          );
        })}
      </div>
      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (adding.trim()) onAdd(adding.trim());
          setAdding("");
        }}
      >
        <Input value={adding} onChange={(e) => setAdding(e.target.value)} placeholder="Add a skill…" className="h-9" />
        <Button size="sm" type="submit" variant="soft" disabled={!adding.trim()}>
          <Plus size={14} /> Add
        </Button>
      </form>
    </Card>
  );
}
