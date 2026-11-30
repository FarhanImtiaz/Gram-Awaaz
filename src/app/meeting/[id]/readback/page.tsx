"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Screen, Grow } from "@/components/Screen";
import { Back, Mic, Speaker } from "@/components/icons";
import { speak, stopSpeaking, vote } from "@/lib/client";
import { t } from "@/lib/i18n";
import { recordClip } from "@/lib/recorder";
import { template } from "@/lib/templates";
import { useMeeting } from "@/lib/useMeeting";
import type { ReadbackResult } from "@/lib/types";

// Each decision is read aloud in the meeting language; the room answers out
// loud and the phone classifies yes / no. Buttons are a backup.

type Phase = "idle" | "reading" | "listening" | "deciding";

export default function ReadbackPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { meeting, update, latest } = useMeeting(id);
  const [chosen, setIndex] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [heard, setHeard] = useState<string | null>(null);
  const cancelled = useRef(false);
  const lang = meeting?.meetingLanguage ?? "hi-IN";

  const firstOpen = meeting ? meeting.decisions.findIndex((d) => d.result === "pending" || d.result === "unclear") : 0;
  const index = chosen ?? (firstOpen === -1 ? 0 : firstOpen);

  useEffect(() => () => { cancelled.current = true; stopSpeaking(); }, []);

  async function setResult(result: ReadbackResult, transcript: string | null) {
    const m = latest();
    if (!m) return;
    const d = m.decisions[index];
    await update((x) => ({ ...x, decisions: x.decisions.map((y) => (y.id === d.id ? { ...y, result, voteTranscript: transcript } : y)) }));
    setPhase("idle");
    if (result !== "unclear" && index < m.decisions.length - 1) setTimeout(() => setIndex(index + 1), 900);
  }

  async function ask() {
    const m = latest();
    if (!m) return;
    const d = m.decisions[index];
    setHeard(null);
    setPhase("reading");
    const { tpl, needsTranslation } = template(m.meetingLanguage);
    await speak(tpl.readback(index + 1, d.text), m.meetingLanguage, needsTranslation ? "hi-IN" : undefined);
    if (cancelled.current) return;
    setPhase("listening");
    try {
      const clip = await recordClip(5000);
      setPhase("deciding");
      const r = await vote(clip);
      setHeard(r.transcript);
      await setResult(r.answer === "yes" ? "approved" : r.answer === "no" ? "rejected" : "unclear", r.transcript);
    } catch {
      setPhase("idle");
    }
  }

  if (!meeting) return <Screen><p className="m-auto text-muted">…</p></Screen>;
  const decisions = meeting.decisions;
  const allDone = decisions.length > 0 && decisions.every((d) => d.result === "approved" || d.result === "rejected");

  if (decisions.length === 0) {
    return (
      <Screen className="items-center justify-center gap-4 text-center">
        <p className="text-2xl font-bold">{t(meeting.meetingLanguage, "noDecisions")}</p>
        <p className="text-muted">{t(meeting.meetingLanguage, "addHint")}</p>
        <Link className="btn-line" href={`/meeting/${id}/live`}>{t(meeting.meetingLanguage, "backToMeeting")}</Link>
      </Screen>
    );
  }

  const d = decisions[Math.min(index, decisions.length - 1)];
  const status = phase === "reading" ? t(lang, "reading") : phase === "listening" ? t(lang, "listening") + "…" : phase === "deciding" ? "…" : null;

  return (
    <Screen className="items-center">
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href={`/meeting/${id}/live`} className="btn-icon" aria-label="Back"><Back size={22} /></Link>
          <span className="text-[22px] font-bold">{t(lang, "decisionN")} {index + 1} / {decisions.length}</span>
        </div>
        <div className="flex gap-1.5" aria-hidden>
          {decisions.map((x, i) => (
            <span key={x.id} className={`h-2.5 w-8 rounded-full ${x.result === "approved" ? "bg-yes" : x.result === "rejected" ? "bg-no" : i === index ? "bg-ink" : "bg-line"}`} />
          ))}
        </div>
      </div>

      <Grow />

      {status && (
        <div className="flex items-center gap-2.5 text-voice">
          {phase === "listening" ? <Mic size={30} /> : <Speaker size={30} />}
          <span className="text-xl font-semibold">{status}</span>
        </div>
      )}
      <h1 className="mt-3.5 text-center text-[40px] font-bold leading-tight">{d.text}</h1>
      {d.result !== "pending" && (
        <p className={`mt-4 rounded-xl px-4 py-1.5 text-xl font-bold text-white ${d.result === "approved" ? "bg-yes" : d.result === "rejected" ? "bg-no" : "bg-muted"}`}>
          {d.result === "approved" ? `${t(lang, "yes")} ✓` : d.result === "rejected" ? t(lang, "no") : t(lang, "notClear")}
        </p>
      )}
      {heard && <p className="mt-2 text-muted">&ldquo;{heard}&rdquo;</p>}

      <Grow />

      <span className="mb-4.5 text-[22px] font-semibold">{t(lang, "agree")}</span>
      <div className="flex gap-[18px]">
        <button className="aspect-square w-[min(10rem,calc(50vw-1.5rem))] rounded-full bg-yes text-[40px] font-bold text-white active:scale-95" onClick={() => setResult("approved", null)}>{t(lang, "yes")}</button>
        <button className="aspect-square w-[min(10rem,calc(50vw-1.5rem))] rounded-full border-[5px] border-no bg-white text-[40px] font-bold text-no active:scale-95" onClick={() => setResult("rejected", null)}>{t(lang, "no")}</button>
      </div>
      <div className="mt-4.5 flex items-center gap-2 text-muted">
        <Mic size={22} />
        <span className="text-lg">{t(lang, "roomOrTap")}</span>
      </div>

      <Grow />

      {allDone ? (
        <button className="btn-main" onClick={() => router.push(`/meeting/${id}/lock`)}>{t(lang, "lock")}</button>
      ) : (
        <>
          <button className="btn-main" disabled={phase !== "idle"} onClick={ask}>
            <Speaker size={26} color="#fff" /> {d.result === "unclear" ? t(lang, "unclearAsk") : t(lang, "readAloud")}
          </button>
          {index < decisions.length - 1 && (
            <button className="mt-2.5 text-lg font-semibold text-muted underline" onClick={() => setIndex(index + 1)}>{t(lang, "skip")} →</button>
          )}
        </>
      )}
    </Screen>
  );
}
