"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Screen, Grow } from "@/components/Screen";
import { PhotoButton } from "@/components/PhotoButton";
import { Back, Lock } from "@/components/icons";
import { minutes as buildMinutes, storeSeal } from "@/lib/client";
import { computeSeal } from "@/lib/seal";
import { t } from "@/lib/i18n";
import { useMeeting } from "@/lib/useMeeting";
import type { Meeting } from "@/lib/types";

// Lock: last photo, minutes, seal. After this nothing in the minutes can
// change without the seal breaking. Then the attendance check goes out.

function minutesInput(m: Meeting) {
  return {
    turns: m.turns.map((t) => ({
      speaker: t.anonymous ? null : t.speakerName, ward: t.ward, text: t.translation ?? t.transcript,
      objection: t.isObjection, anonymous: t.anonymous, proposal: t.isProposal, crosstalk: t.isCrosstalk, at: t.startedAt,
    })),
    decisions: m.decisions.map((d) => ({ text: d.text, proposer: d.proposerName, result: d.result })),
    gaps: m.gaps,
  };
}

export default function LockPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { meeting, update, latest } = useMeeting(id);
  const [who, setWho] = useState<"all" | "speakers">("all");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!meeting) return <Screen><p className="m-auto text-muted">…</p></Screen>;
  const lang = meeting.meetingLanguage;
  const pending = meeting.decisions.filter((d) => d.result === "pending" || d.result === "unclear").length;
  const hasEndPhoto = meeting.photos.some((p) => p.label === "end");

  async function lock() {
    setBusy(true);
    setError(null);
    try {
      const m = latest()!;
      const spokeIds = m.voters
        .filter((v) => m.turns.some((t) => t.speakerName && t.speakerName.toLowerCase() === v.name.toLowerCase()))
        .map((v) => v.id);
      const listed = m.attendanceListed.length ? m.attendanceListed : who === "all" ? m.voters.map((v) => v.id) : spokeIds;
      const mins = await buildMinutes(minutesInput(m), m.meetingLanguage).catch(() => null);

      const locked = await update((x) => ({
        ...x,
        attendanceListed: listed,
        recordingEndedAt: x.recordingEndedAt ?? new Date().toISOString(),
        minutes: mins && {
          summary60s: mins.summary_60s, demands: mins.demands, objections: mins.objections, unclear: mins.unclear,
          decisions: x.decisions.map((d) => ({ text: d.text, proposer: d.proposerName, result: d.result })),
        },
      }));
      const { payload, hash, code } = await computeSeal(locked!);
      // The server re-computes the hash and refuses a mismatch, so the stored
      // seal is the canonical one.
      const stored = await storeSeal(payload, locked!.id).catch(() => ({ code, hash }));
      const smsTo = locked!.voters.filter((v) => listed.includes(v.id) && v.phone).slice(0, 5).map((v) => v.phone);
      const startPhoto = locked!.photos.find((p) => p.label === "start");
      await update((x) => ({
        ...x,
        status: "locked",
        seal: { sha256: stored.hash, shortCode: stored.code, createdAt: new Date().toISOString(), lat: startPhoto?.lat ?? null, lng: startPhoto?.lng ?? null, smsSentTo: smsTo },
        attendance: x.attendance.length
          ? x.attendance
          : x.voters.filter((v) => listed.includes(v.id)).map((v) => ({
              voterId: v.id, name: v.name, phone: v.phone, language: v.language,
              source: spokeIds.includes(v.id) ? ("spoke" as const) : ("listed" as const), reply: "none" as const,
            })),
      }));
      if (smsTo.length) {
        fetch("/api/summary", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ voters: smsTo.map((p) => ({ phone: p, language: lang })), text: `Seal ${stored.code}. ${window.location.origin}/verify?code=${stored.code}`, sourceLanguage: lang, sealCode: stored.code }),
        }).catch(() => {});
      }
      router.push(`/meeting/${id}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <Screen className="gap-4">
      <div className="flex items-center gap-3">
        <Link href={`/meeting/${id}/readback`} className="btn-icon" aria-label="Back"><Back size={22} /></Link>
        <h1 className="text-[24px] font-bold">{t(lang, "lock")}</h1>
      </div>

      <div className="card flex flex-col gap-1">
        <span className="text-xl font-bold">{meeting.turns.filter((x) => x.endedAt).length} {t(lang, "speakers")} · {meeting.decisions.length} {t(lang, "decisions")}</span>
        <span className="text-muted">{meeting.photos.length} / 3 {t(lang, "photos")} · {meeting.gaps.length} {t(lang, "gaps")}</span>
        {pending > 0 && <span className="font-semibold text-no">{t(lang, "decisions")}: {pending} · {t(lang, "notVoted")}</span>}
      </div>

      <PhotoButton label="end" done={hasEndPhoto} text={t(lang, "photoEnd")} onPhoto={(p) => update((x) => ({ ...x, photos: [...x.photos, p] }))} />

      {!meeting.attendanceListed.length && (
        <fieldset className="card flex flex-col gap-2">
          <legend className="sr-only">{t(lang, "wereYouThere")}</legend>
          <span className="text-lg font-bold">&ldquo;{t(lang, "wereYouThere")}&rdquo; →</span>
          <label className="flex items-center gap-3 text-lg"><input type="radio" className="h-6 w-6" checked={who === "all"} onChange={() => setWho("all")} /> {t(lang, "everyone")} ({meeting.voters.length})</label>
          <label className="flex items-center gap-3 text-lg"><input type="radio" className="h-6 w-6" checked={who === "speakers"} onChange={() => setWho("speakers")} /> {t(lang, "onlySpeakers")}</label>
        </fieldset>
      )}

      {error && <p className="font-semibold text-no">{error}</p>}
      <Grow />
      <button className="btn-main" disabled={busy} onClick={lock}>
        <Lock size={26} color="#FFE58A" /> {busy ? "…" : t(lang, "lock")}
      </button>
    </Screen>
  );
}
