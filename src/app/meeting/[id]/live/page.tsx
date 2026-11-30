"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Screen, TopBar, Grow } from "@/components/Screen";
import { StatusBanner } from "@/components/StatusBanner";
import { PhotoButton } from "@/components/PhotoButton";
import { Arrow, Menu, Mic } from "@/components/icons";
import { card, speak, stt } from "@/lib/client";
import { splitTrailingCommand, type Intent } from "@/lib/commands";
import { newId, putBlob } from "@/lib/db";
import { LANGUAGES, langName, t } from "@/lib/i18n";
import { useChunkRecorder, type ChunkInfo } from "@/lib/recorder";
import { template } from "@/lib/templates";
import { useMeeting } from "@/lib/useMeeting";
import type { LangCode, Meeting, Turn } from "@/lib/types";

// Live recording. One speaker at a time: each speaker says their name and
// ward first; the operator says "Agla vakta" (or taps Next) between speakers.
// Audio is cut into short chunks, transcribed, and checked for commands.

const QUIET = 0.04; // peak level below this = "bring the phone closer"

function initials(name: string | null) {
  if (!name) return null;
  return name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
}

function openTurn(m: Meeting): Turn | undefined {
  return m.turns.find((t) => t.endedAt === null);
}

export default function LivePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { meeting, missing, update, latest } = useMeeting(id);
  const [warning, setWarning] = useState<string | null>(null);
  const [busy, setBusy] = useState(0); // chunks being processed
  const [elapsed, setElapsed] = useState(0);
  const [showList, setShowList] = useState(false);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const pendingCommand = useRef<Intent>("none");
  const stopRec = useRef<() => void>(() => {});
  const lang = meeting?.meetingLanguage ?? "hi-IN";

  // ---------- turn handling ----------

  async function finalizeTurn() {
    const m = latest();
    const turn = m && openTurn(m);
    if (!m || !turn) return;
    const endedAt = new Date().toISOString();
    if (!turn.transcript.trim()) {
      await update((x) => ({ ...x, turns: x.turns.filter((t) => t.id !== turn.id) }));
      return;
    }
    await update((x) => ({ ...x, turns: x.turns.map((t) => (t.id === turn.id ? { ...t, endedAt } : t)) }));
    try {
      const r = await card(turn.transcript, turn.languageDetected, m.meetingLanguage);
      const c = r.card;
      await update((x) => {
        const turns = x.turns.map((t) =>
          t.id === turn.id
            ? { ...t, speakerName: c.anonymous ? null : c.speaker_name, ward: c.ward, isObjection: c.is_objection, anonymous: c.anonymous, isProposal: c.is_proposal, proposalText: c.proposal_text, summary: c.summary, translation: r.translation }
            : t,
        );
        const decisions = c.is_proposal && c.proposal_text
          ? [...x.decisions, { id: newId("d"), text: c.proposal_text, proposerTurnId: turn.id, proposerName: c.speaker_name ?? "Chair", result: "pending" as const, voteTranscript: null }]
          : x.decisions;
        return { ...x, turns, decisions };
      });
      if (!c.speaker_name && !c.anonymous && !c.is_proposal) {
        const { tpl, needsTranslation } = template(m.meetingLanguage);
        speak(tpl.askName, m.meetingLanguage, needsTranslation ? "hi-IN" : undefined);
      }
    } catch {
      setWarning(t(lang, "cardRetry"));
    }
  }

  async function markRepeat() {
    const m = latest();
    const turn = m && openTurn(m);
    if (turn) {
      await update((x) => ({ ...x, turns: x.turns.map((t) => (t.id === turn.id ? { ...t, isCrosstalk: true, endedAt: new Date().toISOString(), transcript: t.transcript || "[many voices]" } : t)) }));
    }
    const { tpl, needsTranslation } = template(lang);
    speak(tpl.oneAtATime, lang, needsTranslation ? "hi-IN" : undefined);
  }

  async function runCommand(intent: Intent) {
    if (intent === "next_speaker") await finalizeTurn();
    else if (intent === "repeat") await markRepeat();
    else if (intent === "read_back") { await finalizeTurn(); stopRec.current(); await update((x) => ({ ...x, status: "readback" })); router.push(`/meeting/${id}/readback`); }
    else if (intent === "lock") { await finalizeTurn(); stopRec.current(); router.push(`/meeting/${id}/lock`); }
  }

  async function handleChunk(c: ChunkInfo) {
    const key = newId("audio-");
    await putBlob(key, c.blob);
    setWarning(c.peakLevel < QUIET ? template(lang).tpl.louder : null);
    let text = "";
    let language: string | null = null;
    let intent: Intent = "none";
    try {
      const r = await stt(c.blob);
      language = r.languageCode;
      const split = splitTrailingCommand(r.transcript);
      text = split.text;
      intent = r.intent !== "none" && split.intent === "none" ? r.intent : split.intent;
      if (r.intent !== "none" && split.intent === "none") text = "";
    } catch {
      setWarning(t(lang, "offlineSaved"));
    }
    if (text || key) {
      await update((x) => {
        let turn = openTurn(x);
        const turns = [...x.turns];
        if (!turn) {
          turn = {
            id: newId("t"), order: turns.length + 1, speakerName: null, ward: null, languageDetected: language,
            transcript: "", translation: null, summary: null, confidence: null, isCrosstalk: false, isObjection: false,
            anonymous: false, isProposal: false, proposalText: null, audioKeys: [], startedAt: c.startedAt, endedAt: null,
          };
          turns.push(turn);
        }
        const updated: Turn = {
          ...turn,
          transcript: [turn.transcript, text].filter(Boolean).join(" "),
          languageDetected: turn.languageDetected ?? language,
          audioKeys: [...turn.audioKeys, key],
        };
        return { ...x, turns: turns.map((t) => (t.id === updated.id ? updated : t)) };
      });
    }
    const queued = pendingCommand.current;
    pendingCommand.current = "none";
    if (intent !== "none") await runCommand(intent);
    else if (queued !== "none") await runCommand(queued);
  }

  const rec = useChunkRecorder((c) => {
    setBusy((b) => b + 1);
    queue.current = queue.current.then(() => handleChunk(c)).finally(() => setBusy((b) => b - 1));
  });
  useEffect(() => { stopRec.current = rec.stop; }, [rec.stop]);

  // ---------- start / resume ----------

  async function start() {
    const m = latest();
    if (!m) return;
    const now = new Date().toISOString();
    const lastEnd = [...m.turns].reverse().find((t) => t.endedAt)?.endedAt;
    await update((x) => ({
      ...x,
      status: "recording",
      recordingStartedAt: x.recordingStartedAt ?? now,
      // A pause in the same meeting is a gap; a resume days later (or a demo) is not.
      gaps: x.recordingStartedAt && lastEnd && Date.now() - new Date(lastEnd).getTime() < 6 * 3600_000
        ? [...x.gaps, { from: lastEnd, to: now }]
        : x.gaps,
    }));
    await rec.start();
    const { tpl, needsTranslation } = template(m.meetingLanguage);
    speak(tpl.askName.replace("?", "") + ".", m.meetingLanguage, needsTranslation ? "hi-IN" : undefined).catch(() => {});
  }

  function press(intent: Intent) {
    if (!rec.recording) { runCommand(intent); return; }
    pendingCommand.current = intent;
    rec.cut();
  }

  useEffect(() => {
    if (!rec.recording) return;
    const startedAt = Date.now();
    const timer = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [rec.recording]);

  useEffect(() => { if (missing) router.replace("/"); }, [missing, router]);
  if (!meeting) return <Screen><p className="m-auto text-muted">…</p></Screen>;

  const current = rec.recording ? openTurn(meeting) ?? [...meeting.turns].reverse()[0] : undefined;
  const done = meeting.turns.filter((t) => t.endedAt);
  const ring = rec.recording ? `0 0 0 ${6 + Math.round(rec.level * 40)}px rgba(21,70,200,0.18)` : "none";
  const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const ss = String(elapsed % 60).padStart(2, "0");

  return (
    <Screen className="items-center">
      <div className="w-full">
        <TopBar
          left={<><Link href="/menu" className="btn-icon" aria-label="Menu"><Menu size={24} /></Link><span className="truncate text-[22px] font-bold">{meeting.village || "Gram Awaaz"}</span></>}
          right={
            <span className="flex items-center gap-3">
              {rec.recording && <span className="flex items-center gap-2 text-lg font-bold"><span className="h-3 w-3 animate-pulse rounded-full bg-no" />{mm}:{ss}</span>}
              {/* The panchayat can switch the language the phone speaks and shows at any time. */}
              <select
                aria-label={t(lang, "meetingLanguage")}
                className="h-12 max-w-[9rem] rounded-[14px] border-2 border-ink bg-white px-2 text-lg font-bold"
                value={meeting.meetingLanguage}
                onChange={(e) => update((x) => ({ ...x, meetingLanguage: e.target.value as LangCode }))}
              >
                {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.native}</option>)}
              </select>
            </span>
          }
        />
        <StatusBanner />
      </div>

      <Grow />

      <div className="flex h-[232px] w-[232px] items-center justify-center rounded-full border-[6px] border-voice transition-shadow duration-100" style={{ boxShadow: ring }}>
        <div className="flex h-[184px] w-[184px] items-center justify-center rounded-full bg-ink text-white">
          {initials(current?.speakerName ?? null) ? (
            <span className="text-[72px] font-bold leading-none">{initials(current?.speakerName ?? null)}</span>
          ) : (
            <Mic size={72} color="#fff" />
          )}
        </div>
      </div>
      <h1 className="mt-5 text-center text-[34px] font-bold leading-tight">
        {current?.speakerName ?? (current?.anonymous ? t(lang, "anonymous") : rec.recording ? t(lang, "listening") + "…" : meeting.village)}
      </h1>
      {current && (
        <p className="mt-1 text-xl text-muted">
          {current.ward ? `Ward ${current.ward} · ` : ""}{langName(current.languageDetected)}
        </p>
      )}
      {current?.isCrosstalk && <p className="mt-4 rounded-xl bg-no px-4 py-2 text-xl font-bold text-white">{t(lang, "manyVoices")}</p>}
      {!current?.isCrosstalk && (current?.summary || current?.transcript) && (
        <p className="mt-5 max-w-full rounded-xl bg-mark px-4 py-2 text-center text-[22px] font-semibold">
          &ldquo;{current.summary ?? current.transcript.split(" ").slice(-8).join(" ")}&rdquo;
        </p>
      )}
      {warning && <p className="mt-3 text-center text-lg font-semibold text-no">{warning}</p>}
      {rec.error && <p className="mt-3 text-center text-lg font-semibold text-no">Mic: {rec.error}</p>}

      <Grow />

      {done.length > 0 && (
        <button className="mb-3 text-lg font-semibold text-muted underline" onClick={() => setShowList((s) => !s)}>
          {done.length} {t(lang, "speakers")} · {meeting.decisions.length} {t(lang, "decisions")} {busy > 0 ? "· …" : ""}
        </button>
      )}
      {showList && (
        <ul className="mb-4 flex w-full flex-col gap-2">
          {done.map((tn) => (
            <li key={tn.id} className={`rounded-2xl px-4 py-2.5 ${tn.isCrosstalk ? "bg-no text-white" : "bg-white"}`}>
              <b>{tn.order}. {tn.isCrosstalk ? t(lang, "manyVoices") : tn.anonymous ? t(lang, "anonymous") : tn.speakerName ?? "?"}</b>
              {tn.isObjection && ` · ${t(lang, "objection")}`}{tn.isProposal && ` · ${t(lang, "proposal")}`}
              <br /><span className={tn.isCrosstalk ? "" : "text-muted"}>{tn.translation ?? tn.transcript}</span>
            </li>
          ))}
        </ul>
      )}

      {!rec.recording ? (
        <div className="flex w-full flex-col gap-2.5">
          {!meeting.photos.some((p) => p.label === "start") && (
            <PhotoButton label="start" done={false} text={t(lang, "photoStart")} onPhoto={(p) => update((x) => ({ ...x, photos: [...x.photos, p] }))} />
          )}
          <button className="btn-main" onClick={start}><Mic size={26} color="#fff" /> {meeting.turns.length ? t(lang, "resume") : t(lang, "start")}</button>
          {meeting.decisions.length > 0 && (
            <Link href={`/meeting/${id}/readback`} className="btn-voice">{t(lang, "decisions")} ({meeting.decisions.length})</Link>
          )}
        </div>
      ) : (
        <>
          <div className="mb-3.5 flex items-center gap-2 text-voice">
            <Mic size={22} />
            <span className="text-lg font-semibold">{t(lang, "sayNext")}</span>
          </div>
          <button className="btn-main" onClick={() => press("next_speaker")}>
            {t(lang, "next")} <Arrow size={26} color="#fff" />
          </button>
          <div className="mt-2.5 grid w-full grid-cols-2 gap-2.5">
            <button className="btn-line" onClick={() => press("repeat")}>{t(lang, "repeat")}</button>
            <button className="btn-voice" onClick={() => press("read_back")}>{t(lang, "decisions")}</button>
          </div>
          {done.length >= 3 && !meeting.photos.some((p) => p.label === "middle") && (
            <div className="mt-2.5 w-full">
              <PhotoButton label="middle" done={false} text={t(lang, "photoMiddle")} onPhoto={(p) => update((x) => ({ ...x, photos: [...x.photos, p] }))} />
            </div>
          )}
        </>
      )}
    </Screen>
  );
}
