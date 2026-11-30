"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Screen, TopBar, Grow } from "@/components/Screen";
import { Alert, Check, Lock, Menu, Speaker } from "@/components/icons";
import { speak } from "@/lib/client";
import { computeFlags } from "@/lib/flags";
import { t } from "@/lib/i18n";
import { computeSeal } from "@/lib/seal";
import { useMeeting } from "@/lib/useMeeting";

// The locked meeting: seal code, "Kya aap aaye the?" replies, red flags and
// decisions. Flags are recomputed every time this page opens.

export default function MeetingPage() {
  const { id } = useParams<{ id: string }>();
  const { meeting, update, latest } = useMeeting(id);
  const [hash, setHash] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [showQr, setShowQr] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const [summaryBusy, setSummaryBusy] = useState(false);

  // Re-hash on open: if anything changed since locking, the "Changed" flag shows.
  useEffect(() => {
    if (meeting?.seal) computeSeal(meeting).then((s) => setHash(s.hash));
  }, [meeting]);

  useEffect(() => {
    if (meeting?.seal) QRCode.toDataURL(`${window.location.origin}/verify?code=${meeting.seal.shortCode}`, { margin: 1, width: 320 }).then(setQr);
  }, [meeting?.seal]);

  // Poll for villagers' replies while the page is open.
  useEffect(() => {
    if (!meeting?.seal) return;
    const poll = async () => {
      try {
        const r = await fetch(`/api/attendance/status?meetingId=${encodeURIComponent(id)}`).then((x) => x.json());
        const rows = (r.rows ?? []) as { voterId: string; reply: "yes" | "no" | "none" }[];
        const m = latest();
        if (!m || !rows.length) return;
        const changed = rows.some((row) => row.reply !== "none" && m.attendance.find((a) => a.voterId === row.voterId)?.reply !== row.reply);
        if (changed) {
          await update((x) => ({
            ...x,
            attendance: x.attendance.map((a) => {
              const row = rows.find((y) => y.voterId === a.voterId);
              return row && row.reply !== "none" ? { ...a, reply: row.reply } : a;
            }),
          }));
        }
      } catch { /* offline: try again next tick */ }
    };
    poll();
    const timer = setInterval(poll, 5000);
    return () => clearInterval(timer);
  }, [id, meeting?.seal, latest, update]);

  if (!meeting) return <Screen><p className="m-auto text-muted">…</p></Screen>;
  const lang = meeting.meetingLanguage;

  if (!meeting.seal) {
    return (
      <Screen className="items-center justify-center gap-4 text-center">
        <p className="text-2xl font-bold">{t(meeting.meetingLanguage, "notLockedYet")}</p>
        <Link className="btn-main" href={`/meeting/${id}/live`}>{t(meeting.meetingLanguage, "openMeeting")}</Link>
      </Screen>
    );
  }

  const listed = meeting.attendance.filter((a) => a.source === "listed" || a.source === "spoke");
  const yes = listed.filter((a) => a.reply === "yes").length;
  const no = listed.filter((a) => a.reply === "no").length;
  const none = listed.length - yes - no;
  const flags = computeFlags(meeting, hash);
  const red = flags.filter((f) => f.severity === "red");

  async function sendCheck() {
    const m = latest();
    if (!m) return;
    setSending(true);
    const rows = (m.isDemo ? m.attendance.slice(0, 2) : m.attendance).filter((a) => a.phone);
    try {
      const r = await fetch("/api/attendance/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ meetingId: m.id, baseUrl: window.location.origin, rows: rows.map((a) => ({ voterId: a.voterId, name: a.name, phone: a.phone, language: a.language })) }),
      }).then((x) => x.json());
      const links = (r.results ?? []).map((x: { token: string }) => `${window.location.origin}/r/${x.token}`);
      setSent(links.length ? `Sent to ${links.length}. Test link: ${links[0]}` : "Sent.");
    } catch {
      setSent("Not sent. Check your connection.");
    }
    setSending(false);
  }

  async function sendSummary() {
    const m = latest();
    if (!m) return;
    const text = m.minutes?.summary60s ?? m.decisions.map((d, i) => `${i + 1}. ${d.text}: ${d.result}`).join(". ");
    setSummaryBusy(true);
    const spoken = speak(text, m.meetingLanguage).catch(() => {});
    const voters = (m.isDemo ? m.voters.slice(0, 2) : m.voters).filter((v) => v.phone).map((v) => ({ phone: v.phone, language: v.language }));
    await fetch("/api/summary", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ voters, text, sourceLanguage: m.meetingLanguage, sealCode: m.seal!.shortCode }) }).catch(() => {});
    await spoken;
    setSummaryBusy(false);
  }

  return (
    <Screen className="gap-4">
      <TopBar left={<><Link href="/menu" className="btn-icon" aria-label="Menu"><Menu size={24} /></Link><span className="text-[22px] font-bold">{t(lang, "locked")}</span></>} />

      <button className="flex items-center gap-4 rounded-3xl bg-ink p-[22px] text-left text-white" onClick={() => setShowQr((s) => !s)} aria-label="Show QR code">
        <Lock size={44} color="#FFE58A" />
        <span className="text-[36px] font-bold tracking-[0.08em]">{meeting.seal.shortCode}</span>
      </button>
      {showQr && qr && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={qr} alt={`QR code for seal ${meeting.seal.shortCode}`} className="mx-auto w-56 rounded-2xl bg-white p-2" />
      )}

      <span className="mt-1.5 text-[22px] font-semibold">&ldquo;{t(lang, "wereYouThere")}&rdquo;</span>
      <div className="grid grid-cols-3 gap-2.5">
        <div className="flex flex-col items-center rounded-[20px] bg-yes px-1.5 py-4 text-white"><span className="text-[40px] font-bold leading-none">{yes}</span><span className="text-lg">{t(lang, "yes")}</span></div>
        <div className="flex flex-col items-center rounded-[20px] bg-no px-1.5 py-4 text-white"><span className="text-[40px] font-bold leading-none">{no}</span><span className="text-lg">{t(lang, "no")}</span></div>
        <div className="flex flex-col items-center rounded-[20px] border-[3px] border-ink bg-white px-1.5 py-[13px]"><span className="text-[40px] font-bold leading-none">{none}</span><span className="text-lg">{t(lang, "silent")}</span></div>
      </div>
      {!sent ? (
        <button className="btn-voice" disabled={sending} onClick={sendCheck}>{sending ? "…" : `"${t(lang, "wereYouThere")}" →`}</button>
      ) : (
        <p className="break-all text-muted">{sent}</p>
      )}

      {red.length > 0 && (
        <div className="flex gap-3.5 rounded-3xl border-4 border-no bg-white p-[18px]">
          <Alert size={40} color="#C62828" />
          <div className="flex flex-col gap-1">
            <span className="text-[22px] font-bold text-no">{t(lang, "check")}</span>
            {red.map((f) => <span key={f.id} className="text-[17px]">{f.text}</span>)}
          </div>
        </div>
      )}

      <ul className="flex flex-col gap-2.5">
        {meeting.decisions.map((d) => (
          <li key={d.id} className="flex items-center gap-3 rounded-[18px] bg-white px-4 py-3.5">
            <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white ${d.result === "approved" ? "bg-yes" : d.result === "rejected" ? "bg-no" : "bg-muted"}`}>
              {d.result === "approved" ? <Check size={18} color="#fff" /> : d.result === "rejected" ? "✕" : "?"}
            </span>
            <span className="text-[19px] font-semibold">{d.text}</span>
          </li>
        ))}
      </ul>

      {meeting.minutes && (meeting.minutes.demands.length > 0 || meeting.minutes.objections.length > 0) && (
        <details className="card">
          <summary className="text-lg font-bold">{t(lang, "minutes")}</summary>
          <ul className="mt-2 flex flex-col gap-1.5">
            {meeting.minutes.demands.map((d, i) => <li key={`d${i}`}><b>{d.by}{d.ward ? ` (ward ${d.ward})` : ""}:</b> {d.text}</li>)}
            {meeting.minutes.objections.map((o, i) => <li key={`o${i}`} className="text-no"><b>{t(lang, "objection")} · {o.by}:</b> {o.text}</li>)}
          </ul>
        </details>
      )}

      <Grow />
      <button className="btn-main" disabled={summaryBusy} onClick={sendSummary}><Speaker size={26} color="#fff" /> {summaryBusy ? t(lang, "reading") : t(lang, "sendAll")}</button>
      <Link href={`/verify?code=${meeting.seal.shortCode}`} className="text-center text-lg font-semibold text-muted underline">{t(lang, "verify")}</Link>
    </Screen>
  );
}
