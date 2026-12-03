"use client";

import { Ban, Download, Eye, LogOut, Mail, ShieldCheck, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PageTitle } from "@/components/app-shell";
import { EmailPreview } from "@/components/email-preview";
import { Sheet } from "@/components/ui/overlay";
import { Avatar, Button, Card, SectionHeader, Toggle, cn } from "@/components/ui/primitives";
import { useMe } from "@/lib/hooks";
import { DEFAULT_EMAIL, DEFAULT_PRIVACY, useStore } from "@/lib/store";
import type { Visibility } from "@/lib/types";

const VIS: { value: Visibility; label: string; body: string }[] = [
  { value: "members", label: "All pilot members", body: "Best for getting matched" },
  { value: "cohort", label: "My cohort only", body: "Only people in your cohort" },
  { value: "connections", label: "Connections only", body: "Others see name, role and skills" },
];

export default function SettingsPage() {
  const me = useMe();
  const router = useRouter();
  const privacy = useStore((s) => s.privacy[me.id]) ?? DEFAULT_PRIVACY;
  const email = useStore((s) => s.emailPrefs[me.id]) ?? DEFAULT_EMAIL;
  const setPrivacy = useStore((s) => s.setPrivacy);
  const setEmail = useStore((s) => s.setEmailPrefs);
  const blocks = useStore((s) => s.blocks);
  const users = useStore((s) => s.users);
  const unblock = useStore((s) => s.unblock);
  const toast = useStore((s) => s.toast);
  const [preview, setPreview] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const blocked = blocks.filter((b) => b.by === me.id).map((b) => users.find((u) => u.id === b.target)!).filter(Boolean);

  return (
    <div className="max-w-2xl space-y-6">
      <PageTitle title="Privacy & settings" sub="You decide who sees you and how we contact you." />

      <Card className="p-5">
        <SectionHeader title="Profile visibility" sub="Who can see your full profile and bio" />
        <div className="grid gap-2 sm:grid-cols-3">
          {VIS.map((v) => (
            <button
              key={v.value}
              onClick={() => setPrivacy({ visibility: v.value })}
              className={cn(
                "rounded-xl border p-3 text-left transition",
                privacy.visibility === v.value ? "border-brand-500 bg-brand-50" : "border-line hover:border-ink/25",
              )}
            >
              <span className="block text-sm font-bold">{v.label}</span>
              <span className="block text-xs text-muted">{v.body}</span>
            </button>
          ))}
        </div>
        <div className="mt-3 divide-y divide-line">
          <Toggle
            checked={privacy.discoverable}
            onChange={(v) => setPrivacy({ discoverable: v })}
            label="Appear in discovery & search"
            description="When off, you're hidden from swipe and search but can still send requests."
          />
          <Toggle checked={privacy.showOrg} onChange={(v) => setPrivacy({ showOrg: v })} label="Show my organisation" description="Otherwise only your industry is shown." />
          <Toggle
            checked={privacy.allowMessagesFrom === "cohort"}
            onChange={(v) => setPrivacy({ allowMessagesFrom: v ? "cohort" : "connections" })}
            label="Allow messages from my cohort"
            description="By default only accepted connections can message you."
          />
        </div>
        <Button variant="ghost" size="sm" href={`/profile/${me.id}`} className="mt-2">
          <Eye size={14} /> See how others view your profile
        </Button>
      </Card>

      <Card className="p-5">
        <SectionHeader
          title="Email notifications"
          sub="In-app notifications are always on"
          action={
            <Button size="sm" variant="soft" onClick={() => setPreview(true)}>
              <Mail size={14} /> Preview email
            </Button>
          }
        />
        <div className="divide-y divide-line">
          <Toggle checked={email.requests} onChange={(v) => setEmail({ requests: v })} label="Connection requests & acceptances" />
          <Toggle checked={email.messages} onChange={(v) => setEmail({ messages: v })} label="New messages" description="Batched: at most one email per conversation per hour." />
          <Toggle checked={email.matchSuggestions} onChange={(v) => setEmail({ matchSuggestions: v })} label="New strong matches" />
          <Toggle checked={email.weeklyDigest} onChange={(v) => setEmail({ weeklyDigest: v })} label="Weekly digest" description="Your new matches and network activity every Monday." />
        </div>
      </Card>

      <Card className="p-5">
        <SectionHeader title="Blocked members" sub="Blocked people can't see you or message you" />
        {blocked.length === 0 ? (
          <p className="flex items-center gap-2 text-sm text-muted">
            <Ban size={16} /> You haven&apos;t blocked anyone. Use the ••• menu on any profile or chat.
          </p>
        ) : (
          <div className="divide-y divide-line">
            {blocked.map((u) => (
              <div key={u.id} className="flex items-center gap-3 py-2.5">
                <Avatar name={u.name} hue={u.hue} size={36} />
                <span className="flex-1 text-sm font-semibold">{u.name}</span>
                <Button size="sm" variant="secondary" onClick={() => unblock(u.id)}>
                  Unblock
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="p-5">
        <SectionHeader title="Your data & account" />
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => toast({ title: "Data export requested", body: "We'll email you a download link (GDPR-style export).", tone: "success" })}
          >
            <Download size={14} /> Export my data
          </Button>
          <Button variant="secondary" size="sm" onClick={() => router.push("/")}>
            <LogOut size={14} /> Sign out
          </Button>
          <Button variant="ghost" size="sm" className="text-red-600" onClick={() => setConfirmDelete(true)}>
            <Trash2 size={14} /> Delete account
          </Button>
        </div>
        <p className="mt-4 flex items-start gap-2 rounded-xl bg-give-50 p-3 text-xs text-give-700">
          <ShieldCheck size={16} className="shrink-0" />
          Member data is encrypted in transit and at rest, hosted in the region you choose, and never sold or
          used for advertising. Reports are reviewed by pilot moderators.
        </p>
      </Card>

      <Sheet open={preview} onClose={() => setPreview(false)} title="Email preview">
        <EmailPreview
          me={me}
          actor={users.find((u) => u.id === "u-daniel")}
          n={{
            id: "preview",
            userId: me.id,
            type: "request",
            text: "Daniel Kim wants to connect: “Would love to swap some Python for your stakeholder-management wisdom!”",
            href: "/connections",
            at: new Date().toISOString(),
            read: false,
            emailed: true,
          }}
        />
      </Sheet>

      <Sheet
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete your account?"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setConfirmDelete(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setConfirmDelete(false);
                toast({ title: "Demo only", body: "In the pilot this permanently deletes your profile and messages after 14 days." });
              }}
            >
              Delete
            </Button>
          </div>
        }
      >
        <p className="text-sm text-ink/80">
          Your profile, connections and messages will be removed. You&apos;ll have 14 days to change your mind.
        </p>
      </Sheet>
    </div>
  );
}
