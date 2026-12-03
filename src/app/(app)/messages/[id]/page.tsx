"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Ban, Lightbulb, MessageCircle, SendHorizonal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { DirectionBadge } from "@/components/match";
import { SafetyMenu } from "@/components/safety";
import { Avatar, Button, Card, EmptyState, cn } from "@/components/ui/primitives";
import { useMatchContext, useMatchWith, useMe, useRelationship, useSkillName, useUser } from "@/lib/hooks";
import { conversationPrompts } from "@/lib/prompts";
import { useStore } from "@/lib/store";

export default function ThreadPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const me = useMe();
  const thread = useStore((s) => s.threads.find((t) => t.id === id));
  const otherId = thread?.participantIds.find((p) => p !== me.id);
  const other = useUser(otherId);
  const match = useMatchWith(otherId);
  const rel = useRelationship(otherId);
  const send = useStore((s) => s.sendMessage);
  const markRead = useStore((s) => s.markThreadRead);
  const skillName = useSkillName();
  const ctx = useMatchContext();
  const [text, setText] = useState("");
  const [showPrompts, setShowPrompts] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const count = thread?.messages.length ?? 0;

  useEffect(() => {
    if (thread && thread.unreadFor.includes(me.id)) markRead(thread.id);
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [count, thread, me.id, markRead]);

  if (!thread || !other || !thread.participantIds.includes(me.id)) {
    return (
      <Card>
        <EmptyState icon={<MessageCircle />} title="Conversation not found" action={<Button size="sm" href="/messages">All messages</Button>} />
      </Card>
    );
  }

  const blocked = rel.kind === "blocked";
  const canMessage = !blocked && (rel.kind === "connected" || count > 0);
  const prompts = conversationPrompts(me, other, match, skillName, (g) => ctx.goalLabels[g] ?? g);
  const promptsVisible = canMessage && (showPrompts || count === 0);

  const submit = (value = text) => {
    const v = value.trim();
    if (!v) return;
    send(thread.id, v);
    setText("");
    setShowPrompts(false);
  };

  return (
    <Card className="flex h-[calc(100dvh-11.5rem)] flex-col overflow-hidden lg:h-[calc(100dvh-4rem)]">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-line px-3 py-2.5">
        <button onClick={() => router.push("/messages")} className="rounded-full p-2 hover:bg-ink/5 lg:hidden" aria-label="Back">
          <ArrowLeft size={18} />
        </button>
        <Link href={`/profile/${other.id}`} className="flex min-w-0 flex-1 items-center gap-3">
          <Avatar name={other.name} hue={other.hue} size={40} />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{other.name}</p>
            <p className="truncate text-xs text-muted">{other.role}</p>
          </div>
        </Link>
        {match && match.direction !== "none" && (
          <span className="hidden sm:block">
            <DirectionBadge match={match} />
          </span>
        )}
        <SafetyMenu user={other} onBlocked={() => router.push("/messages")} />
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-2 overflow-y-auto bg-canvas/60 px-4 py-4">
        {count === 0 && (
          <div className="mx-auto max-w-sm py-6 text-center">
            <Avatar name={other.name} hue={other.hue} size={64} className="mx-auto" />
            <p className="mt-3 font-bold">You&apos;re connected with {other.name.split(" ")[0]}</p>
            <p className="text-sm text-muted">Not sure how to start? Pick a prompt below.</p>
          </div>
        )}
        {thread.messages.map((m, i) => {
          const mine = m.fromId === me.id;
          const prev = thread.messages[i - 1];
          const showTime = !prev || new Date(m.at).getTime() - new Date(prev.at).getTime() > 3_600_000;
          return (
            <div key={m.id}>
              {showTime && (
                <p className="my-3 text-center text-[11px] text-muted">
                  {new Date(m.at).toLocaleString(undefined, { weekday: "short", hour: "numeric", minute: "2-digit" })}
                </p>
              )}
              <div className={cn("flex", mine ? "justify-end" : "justify-start")}>
                <p
                  className={cn(
                    "max-w-[80%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed whitespace-pre-wrap animate-fade-up",
                    mine ? "rounded-br-md bg-brand-600 text-white" : "rounded-bl-md bg-surface text-ink shadow-sm",
                  )}
                >
                  {m.text}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>

      {/* Prompts */}
      {promptsVisible && (
        <div className="border-t border-line bg-surface px-3 pt-3">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-muted uppercase">
            <Lightbulb size={13} className="text-get-500" /> Conversation prompts
          </p>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {prompts.map((p) => (
              <button
                key={p}
                onClick={() => setText(p)}
                className="w-64 shrink-0 rounded-xl border border-brand-200 bg-brand-50 p-2.5 text-left text-xs text-brand-900 hover:bg-brand-100"
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Composer */}
      {canMessage ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="flex items-end gap-2 border-t border-line bg-surface p-3"
        >
          <button
            type="button"
            onClick={() => setShowPrompts((v) => !v)}
            aria-label="Conversation prompts"
            className={cn("rounded-full p-2.5 hover:bg-ink/5", showPrompts ? "text-get-600" : "text-muted")}
          >
            <Lightbulb size={20} />
          </button>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            rows={1}
            placeholder={`Message ${other.name.split(" ")[0]}…`}
            className="max-h-32 min-h-11 flex-1 resize-none rounded-2xl border border-line bg-canvas px-4 py-2.5 text-sm focus:border-brand-400 focus:outline-none"
          />
          <Button type="submit" size="icon" aria-label="Send" disabled={!text.trim()}>
            <SendHorizonal size={18} />
          </Button>
        </form>
      ) : (
        <div className="flex items-center gap-2 border-t border-line bg-surface p-4 text-sm text-muted">
          <Ban size={16} />
          {blocked ? "You've blocked this member. Unblock them in Settings to message." : "Connect with this member to start messaging."}
        </div>
      )}
    </Card>
  );
}
