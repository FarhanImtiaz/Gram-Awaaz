"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Screen } from "@/components/Screen";
import { Back } from "@/components/icons";
import { newId, saveMeeting } from "@/lib/db";
import { blankMeeting } from "@/lib/demo";
import { LANGUAGES, t } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";
import { template } from "@/lib/templates";
import type { LangCode, Voter } from "@/lib/types";

// Schedule a meeting, load the voter list and send the notice in each voter's
// language. A meeting announced fewer than 7 days ahead gets flagged later.

function parseVoters(text: string, fallback: LangCode): Voter[] {
  return text
    .split("\n")
    .map((line) => line.split(",").map((p) => p.trim()))
    .filter((p) => p[0])
    .map((p, i) => {
      const digits = (p[2] ?? "").replace(/\D/g, "");
      const phone = digits.length === 10 ? `+91${digits}` : digits ? `+${digits}` : "";
      const lang = LANGUAGES.find((l) => l.code === p[3] || l.english.toLowerCase() === (p[3] ?? "").toLowerCase())?.code ?? fallback;
      return { id: `v${i + 1}`, name: p[0], ward: p[1] ?? "", phone, language: lang };
    });
}

function defaultDate() {
  return new Date(Date.now() + 8 * 86400000).toISOString().slice(0, 10);
}

export default function NewMeetingPage() {
  const router = useRouter();
  const [s] = useSettings();
  // Start from the phone's saved settings (not available during server render), until edited.
  const [villageEdit, setVillage] = useState<string | null>(null);
  const village = villageEdit ?? s.operator?.panchayat ?? "";
  const [date, setDate] = useState(defaultDate);
  const [venue, setVenue] = useState("Panchayat bhawan");
  const [agenda, setAgenda] = useState("");
  const [languageEdit, setLanguage] = useState<LangCode | null>(null);
  const language = languageEdit ?? s.uiLang;
  const [votersText, setVotersText] = useState("");
  const [gps, setGps] = useState<{ lat: number; lng: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const voters = parseVoters(votersText, language);

  function useHere() {
    navigator.geolocation?.getCurrentPosition(
      (p) => setGps({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setNote("Location not available"),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  async function create(announce: boolean) {
    setBusy(true);
    const m = blankMeeting(newId("m"), language);
    m.village = village.trim();
    m.date = date;
    m.venue = venue.trim();
    m.venueLat = gps?.lat ?? null;
    m.venueLng = gps?.lng ?? null;
    m.agenda = agenda.split(",").map((a) => a.trim()).filter(Boolean);
    m.voters = voters;
    if (announce && voters.some((v) => v.phone)) {
      const { tpl } = template(language);
      try {
        await fetch("/api/summary", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ voters: voters.filter((v) => v.phone), text: tpl.notice(date, venue), sourceLanguage: language, sealCode: "Notice" }),
        });
        m.announcedAt = new Date().toISOString();
      } catch {
        setNote("Notice not sent. Check your connection.");
      }
    }
    await saveMeeting(m);
    router.push(`/meeting/${m.id}/live`);
  }

  return (
    <Screen className="gap-3">
      <div className="flex items-center gap-3">
        <Link href="/" className="btn-icon" aria-label="Back"><Back size={22} /></Link>
        <h1 className="text-[24px] font-bold">{t(s.uiLang, "newMeeting")}</h1>
      </div>
      <label className="text-lg font-semibold" htmlFor="village">{t(s.uiLang, "panchayat")}</label>
      <input id="village" className="field" value={village} onChange={(e) => setVillage(e.target.value)} />
      <label className="text-lg font-semibold" htmlFor="date">{t(s.uiLang, "date")}</label>
      <input id="date" type="date" className="field" value={date} onChange={(e) => setDate(e.target.value)} />
      <label className="text-lg font-semibold" htmlFor="venue">{t(s.uiLang, "venue")}</label>
      <input id="venue" className="field" value={venue} onChange={(e) => setVenue(e.target.value)} />
      <button className="btn-line" onClick={useHere}>{gps ? t(s.uiLang, "locationSaved") : t(s.uiLang, "useLocation")}</button>
      <label className="text-lg font-semibold" htmlFor="agenda">{t(s.uiLang, "agenda")}</label>
      <input id="agenda" className="field text-xl" value={agenda} onChange={(e) => setAgenda(e.target.value)} placeholder="Paani, Sadak" />
      <label className="text-lg font-semibold" htmlFor="lang">{t(s.uiLang, "meetingLanguage")}</label>
      <select id="lang" className="field" value={language} onChange={(e) => setLanguage(e.target.value as LangCode)}>
        {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.native}</option>)}
      </select>
      <label className="text-lg font-semibold" htmlFor="voters">{t(s.uiLang, "voters")} ({voters.length})</label>
      <textarea
        id="voters"
        className="min-h-36 w-full rounded-[18px] border-[3px] border-ink bg-white p-4 text-lg outline-none focus:border-voice"
        placeholder={"Sunita Patil, 3, 9876543210, mr-IN\nMurugan, 2, 9876543211, ta-IN"}
        value={votersText}
        onChange={(e) => setVotersText(e.target.value)}
      />
      {note && <p className="font-semibold text-no">{note}</p>}
      <button className="btn-main mt-2" disabled={busy || !village || !venue} onClick={() => create(true)}>
        {t(s.uiLang, "sendNotice")}
      </button>
      <button className="btn-line" disabled={busy || !village || !venue} onClick={() => create(false)}>
        {t(s.uiLang, "saveNoNotice")}
      </button>
    </Screen>
  );
}
