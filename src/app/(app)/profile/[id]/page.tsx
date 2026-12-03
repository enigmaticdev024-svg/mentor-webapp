"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CalendarClock, Check, ChevronDown, Clock, Eye, Handshake, MessageCircle, Pencil, Target, UserX, Video } from "lucide-react";
import { useState } from "react";
import { DirectionBadge, Exchange, MatchReasons, PersonMeta, ScoreBreakdown } from "@/components/match";
import { SafetyMenu } from "@/components/safety";
import { SkillChip, SkillLegend } from "@/components/skills";
import { Sheet } from "@/components/ui/overlay";
import { Avatar, Badge, Button, Card, EmptyState, MatchRing, SectionHeader, Textarea, cn } from "@/components/ui/primitives";
import { AVAILABILITY_LABEL, FORMAT_LABEL, LEVEL_LABEL, PRIORITY_LABEL, STAGE_LABEL } from "@/lib/config";
import { GOALS } from "@/lib/data/taxonomy";
import { timeAgo, useMatchContext, useMatchWith, useMe, useRelationship, useSkillName, useUser } from "@/lib/hooks";
import { conversationPrompts } from "@/lib/prompts";
import { DEFAULT_PRIVACY, useStore } from "@/lib/store";

export default function ProfilePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const me = useMe();
  const user = useUser(id);
  const match = useMatchWith(id);
  const rel = useRelationship(id);
  const privacy = useStore((s) => (id ? s.privacy[id] : undefined)) ?? DEFAULT_PRIVACY;
  const connect = useStore((s) => s.connect);
  const respond = useStore((s) => s.respond);
  const withdraw = useStore((s) => s.withdraw);
  const removeConnection = useStore((s) => s.removeConnection);
  const unblock = useStore((s) => s.unblock);
  const openThread = useStore((s) => s.openThread);
  const skillName = useSkillName();
  const ctx = useMatchContext();
  const [noteOpen, setNoteOpen] = useState(false);
  const [note, setNote] = useState("");
  const [showMath, setShowMath] = useState(false);

  if (!user || user.status === "suspended") {
    return (
      <Card>
        <EmptyState icon={<UserX />} title="Profile unavailable" body="This member may have left the pilot or changed their privacy settings." action={<Button size="sm" href="/discover">Back to discover</Button>} />
      </Card>
    );
  }

  const isSelf = rel.kind === "self";
  const first = user.name.split(" ")[0];
  const restricted =
    !isSelf && rel.kind !== "connected" && (privacy.visibility === "connections" || (privacy.visibility === "cohort" && user.cohortId !== me.cohortId));
  const prompts = match ? conversationPrompts(me, user, match, skillName, (g) => ctx.goalLabels[g] ?? g) : [];

  const message = () => router.push(`/messages/${openThread(user.id)}`);

  return (
    <div className="space-y-5">
      <button onClick={() => router.back()} className="flex items-center gap-1 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft size={16} /> Back
      </button>

      {isSelf && (
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-brand-50 p-3 text-sm text-brand-900">
          <span className="flex items-center gap-2">
            <Eye size={16} /> This is how other members see your profile.
          </span>
          <Button size="sm" href="/me">
            <Pencil size={14} /> Edit
          </Button>
        </div>
      )}

      {/* Header */}
      <Card className="overflow-hidden">
        <div
          className="h-28 sm:h-36"
          style={{ background: `linear-gradient(135deg, hsl(${user.hue} 75% 90%), hsl(${(user.hue + 60) % 360} 70% 86%))` }}
        />
        <div className="px-5 pb-5 sm:px-7">
          <div className="-mt-12 flex items-end justify-between gap-3">
            <Avatar name={user.name} hue={user.hue} size={96} className="ring-4 ring-surface" />
            {!isSelf && <SafetyMenu user={user} onBlocked={() => router.push("/discover")} />}
          </div>
          <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="text-2xl font-extrabold">
                {user.name} {user.pronouns && <span className="text-base font-medium text-muted">({user.pronouns})</span>}
              </h1>
              <p className="font-medium text-ink/80">
                {user.role}
                {privacy.showOrg && ` · ${user.org}`}
              </p>
              <div className="mt-1.5">
                <PersonMeta user={user} />
              </div>
              <p className="mt-3 text-ink/80 italic">“{user.headline}”</p>
            </div>
            {!isSelf && (
              <div className="flex shrink-0 flex-wrap gap-2">
                {rel.kind === "none" && (
                  <Button size="lg" onClick={() => setNoteOpen(true)}>
                    <Handshake size={18} /> Connect
                  </Button>
                )}
                {rel.kind === "outgoing" && (
                  <>
                    <Badge tone="brand" className="h-10 px-3">
                      <Clock size={14} /> Request sent
                    </Badge>
                    <Button variant="ghost" size="sm" onClick={() => withdraw(rel.connection.id)}>
                      Withdraw
                    </Button>
                  </>
                )}
                {rel.kind === "incoming" && (
                  <>
                    <Button variant="secondary" onClick={() => respond(rel.connection.id, false)}>
                      Decline
                    </Button>
                    <Button onClick={() => respond(rel.connection.id, true)}>
                      <Check size={16} /> Accept request
                    </Button>
                  </>
                )}
                {rel.kind === "connected" && (
                  <>
                    <Button onClick={message}>
                      <MessageCircle size={16} /> Message
                    </Button>
                    <Button variant="secondary" onClick={() => removeConnection(user.id)} title="Remove connection">
                      <Check size={16} /> Connected
                    </Button>
                  </>
                )}
                {rel.kind === "blocked" && (
                  <Button variant="secondary" onClick={() => unblock(user.id)}>
                    Unblock {first}
                  </Button>
                )}
              </div>
            )}
          </div>
          {rel.kind === "incoming" && rel.connection.note && (
            <p className="mt-4 rounded-xl bg-canvas p-3 text-sm">
              <b>{first} wrote:</b> “{rel.connection.note}”
            </p>
          )}
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="space-y-5 lg:col-span-3">
          {/* Why you matched */}
          {match && !isSelf && (
            <Card className="p-5">
              <div className="mb-4 flex items-center gap-4">
                <MatchRing score={match.score} size={64} />
                <div>
                  <h2 className="text-lg font-bold">Why you matched</h2>
                  <DirectionBadge match={match} />
                </div>
              </div>
              <Exchange match={match} other={user} />
              <div className="mt-4">
                <MatchReasons match={match} />
              </div>
              <button
                onClick={() => setShowMath(!showMath)}
                className="mt-4 flex items-center gap-1 text-xs font-semibold text-brand-700"
              >
                How is this score calculated?
                <ChevronDown size={14} className={cn("transition", showMath && "rotate-180")} />
              </button>
              {showMath && (
                <div className="mt-3 rounded-2xl bg-canvas p-4">
                  <ScoreBreakdown match={match} />
                  <p className="mt-3 text-xs text-muted">
                    Reciprocity is the harmonic mean of how well each of you covers the other&apos;s wanted skills,
                    weighted by priority and proficiency, so a one-sided match scores low. The pilot team tunes these
                    weights in the admin console.
                  </p>
                </div>
              )}
            </Card>
          )}

          <Card className="p-5">
            <SectionHeader title="About" />
            {restricted ? (
              <p className="text-sm text-muted">{first} shares their full profile with connections only.</p>
            ) : (
              <p className="text-sm leading-relaxed text-ink/85">{user.bio}</p>
            )}
          </Card>

          <Card className="p-5">
            <SectionHeader title="Skills" action={<SkillLegend />} />
            <p className="mb-2 text-xs font-bold text-give-700 uppercase">Can share</p>
            <div className="mb-4 flex flex-wrap gap-2">
              {user.offered.map((o) => (
                <span key={o.skillId} className="flex flex-col gap-0.5">
                  <SkillChip skillId={o.skillId} kind="give" strength={o.level} highlight={match?.theyTeach.some((t) => t.skillId === o.skillId)} />
                  <span className="pl-2 text-[10px] text-muted">{LEVEL_LABEL[o.level]}</span>
                </span>
              ))}
            </div>
            <p className="mb-2 text-xs font-bold text-get-700 uppercase">Wants to learn</p>
            <div className="flex flex-wrap gap-2">
              {user.wanted.map((w) => (
                <span key={w.skillId} className="flex flex-col gap-0.5">
                  <SkillChip skillId={w.skillId} kind="get" strength={w.priority} highlight={match?.youTeach.some((t) => t.skillId === w.skillId)} />
                  <span className="pl-2 text-[10px] text-muted">{PRIORITY_LABEL[w.priority]}</span>
                </span>
              ))}
            </div>
            {match && !isSelf && (
              <p className="mt-4 text-xs text-muted">Highlighted skills are the ones you could exchange.</p>
            )}
          </Card>
        </div>

        <div className="space-y-5 lg:col-span-2">
          <Card className="space-y-3 p-5 text-sm">
            <SectionHeader title="Mentoring preferences" />
            <p className="flex items-start gap-2">
              <Target size={16} className="mt-0.5 text-brand-600" />
              <span>{user.goals.map((g) => GOALS.find((x) => x.id === g)?.label).join(" · ")}</span>
            </p>
            <p className="flex items-start gap-2">
              <Video size={16} className="mt-0.5 text-brand-600" />
              <span>{user.formats.map((f) => FORMAT_LABEL[f]).join(" · ")}</span>
            </p>
            <p className="flex items-start gap-2">
              <CalendarClock size={16} className="mt-0.5 text-brand-600" />
              <span>{AVAILABILITY_LABEL[user.availability]}</span>
            </p>
            <div className="border-t border-line pt-3 text-xs text-muted">
              {STAGE_LABEL[user.careerStage]} · {user.yearsExp} yrs experience
              <br />
              Joined {timeAgo(user.joinedAt)} · active {timeAgo(user.lastActiveAt)}
            </div>
          </Card>

          {!isSelf && prompts.length > 0 && (
            <Card className="p-5">
              <SectionHeader title="Conversation starters" sub="Based on why you matched" />
              <ul className="space-y-2">
                {prompts.slice(0, 3).map((p) => (
                  <li key={p} className="rounded-xl bg-canvas p-3 text-sm text-ink/85">
                    {p}
                  </li>
                ))}
              </ul>
              {rel.kind === "connected" && (
                <Button variant="soft" size="sm" className="mt-3" onClick={message}>
                  Open chat
                </Button>
              )}
            </Card>
          )}
        </div>
      </div>

      <Sheet
        open={noteOpen}
        onClose={() => setNoteOpen(false)}
        title={`Connect with ${first}`}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setNoteOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                connect(user.id, note.trim() || undefined);
                setNoteOpen(false);
              }}
            >
              Send request
            </Button>
          </div>
        }
      >
        <p className="mb-3 text-sm text-muted">A short personal note helps {first} understand what you&apos;d both get from connecting.</p>
        <Textarea rows={4} value={note} onChange={(e) => setNote(e.target.value)} placeholder={`Hi ${first}…`} maxLength={300} />
        {prompts[0] && (
          <button onClick={() => setNote(prompts[0])} className="mt-2 text-left text-xs font-semibold text-brand-700 hover:underline">
            ✨ Use suggested note
          </button>
        )}
      </Sheet>

      {!isSelf && (
        <p className="text-center text-xs text-muted">
          <Link href="/settings" className="hover:underline">
            Privacy & safety settings
          </Link>
        </p>
      )}
    </div>
  );
}
