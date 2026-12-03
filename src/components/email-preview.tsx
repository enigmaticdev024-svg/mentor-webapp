"use client";

import { BRAND } from "@/lib/config";
import type { AppNotification, User } from "@/lib/types";
import { LogoMark } from "./logo";
import { Avatar } from "./ui/primitives";

const SUBJECT: Record<AppNotification["type"], (n: AppNotification) => string> = {
  request: () => "You have a new connection request",
  accepted: () => "Your connection request was accepted 🎉",
  message: () => "You have a new message",
  match: () => "A new strong match for you",
  system: () => `Welcome to ${BRAND.name}`,
};

/** What the transactional email for a notification looks like. */
export function EmailPreview({ n, me, actor }: { n: AppNotification; me: User; actor?: User }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white text-left">
      <div className="space-y-0.5 border-b border-line bg-canvas px-4 py-3 text-xs text-muted">
        <p>
          <b className="text-ink">From:</b> {BRAND.name} Pilot &lt;hello@{BRAND.name.toLowerCase()}.app&gt;
        </p>
        <p>
          <b className="text-ink">To:</b> {me.name}
        </p>
        <p>
          <b className="text-ink">Subject:</b> {SUBJECT[n.type](n)}
        </p>
      </div>
      <div className="px-6 py-6">
        <LogoMark size={28} />
        <p className="mt-5 text-sm">Hi {me.name.split(" ")[0]},</p>
        <div className="my-4 flex items-center gap-3 rounded-xl bg-canvas p-3">
          {actor && <Avatar name={actor.name} hue={actor.hue} size={36} />}
          <p className="text-sm font-semibold">{n.text}</p>
        </div>
        <span className="inline-block rounded-lg bg-brand-600 px-4 py-2 text-sm font-bold text-white">Open {BRAND.name}</span>
        <p className="mt-6 border-t border-line pt-3 text-[11px] text-muted">
          You&apos;re receiving this because you&apos;re part of the {BRAND.name} pilot. Manage email preferences or
          unsubscribe in Settings.
        </p>
      </div>
    </div>
  );
}
