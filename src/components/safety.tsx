"use client";

import { Ban, Flag, MoreHorizontal, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/lib/store";
import type { ReportReason, User } from "@/lib/types";
import { Sheet } from "./ui/overlay";
import { Button, Field, Textarea, cn } from "./ui/primitives";

const REASONS: { value: ReportReason; label: string }[] = [
  { value: "spam", label: "Spam or selling" },
  { value: "harassment", label: "Harassment or bullying" },
  { value: "inappropriate", label: "Inappropriate behaviour" },
  { value: "fake", label: "Fake profile / impersonation" },
  { value: "other", label: "Something else" },
];

/** "•••" menu offering Block and Report, available on profiles and chats. */
export function SafetyMenu({ user, onBlocked }: { user: User; onBlocked?: () => void }) {
  const [open, setOpen] = useState<"menu" | "report" | "block" | null>(null);
  const [reason, setReason] = useState<ReportReason>("spam");
  const [details, setDetails] = useState("");
  const report = useStore((s) => s.report);
  const block = useStore((s) => s.block);
  const first = user.name.split(" ")[0];

  return (
    <>
      <Button variant="ghost" size="icon" aria-label="More options" onClick={() => setOpen("menu")}>
        <MoreHorizontal size={20} />
      </Button>

      <Sheet open={open === "menu"} onClose={() => setOpen(null)} title={`Safety options for ${first}`}>
        <div className="space-y-2">
          <button
            onClick={() => setOpen("report")}
            className="flex w-full items-center gap-3 rounded-xl p-3 text-left hover:bg-canvas"
          >
            <Flag size={18} className="text-amber-600" />
            <span>
              <span className="block text-sm font-semibold">Report {first}</span>
              <span className="block text-xs text-muted">Confidential. Reviewed by the pilot moderation team.</span>
            </span>
          </button>
          <button
            onClick={() => setOpen("block")}
            className="flex w-full items-center gap-3 rounded-xl p-3 text-left hover:bg-canvas"
          >
            <Ban size={18} className="text-red-600" />
            <span>
              <span className="block text-sm font-semibold">Block {first}</span>
              <span className="block text-xs text-muted">
                They won&apos;t be able to find you, view your profile or message you.
              </span>
            </span>
          </button>
          <p className="flex items-center gap-2 rounded-xl bg-canvas p-3 text-xs text-muted">
            <ShieldCheck size={16} className="shrink-0 text-give-600" />
            {first} is never told who reported or blocked them.
          </p>
        </div>
      </Sheet>

      <Sheet
        open={open === "report"}
        onClose={() => setOpen(null)}
        title={`Report ${user.name}`}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                report(user.id, reason, details);
                setDetails("");
                setOpen(null);
              }}
            >
              Send report
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            {REASONS.map((r) => (
              <button
                key={r.value}
                onClick={() => setReason(r.value)}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-sm font-medium",
                  reason === r.value ? "border-brand-500 bg-brand-50 text-brand-800" : "border-line",
                )}
              >
                {r.label}
                <span
                  className={cn(
                    "h-4 w-4 rounded-full border-2",
                    reason === r.value ? "border-brand-600 bg-brand-600 ring-2 ring-white ring-inset" : "border-line",
                  )}
                />
              </button>
            ))}
          </div>
          <Field label="What happened? (optional)">
            <Textarea rows={3} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Add any detail that helps the moderators…" />
          </Field>
        </div>
      </Sheet>

      <Sheet
        open={open === "block"}
        onClose={() => setOpen(null)}
        title={`Block ${user.name}?`}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setOpen(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                block(user.id);
                setOpen(null);
                onBlocked?.();
              }}
            >
              Block
            </Button>
          </div>
        }
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-ink/80">
          <li>Any connection between you is removed.</li>
          <li>You disappear from each other&apos;s discovery and search.</li>
          <li>They can&apos;t message you. You can unblock any time in Settings.</li>
        </ul>
      </Sheet>
    </>
  );
}
