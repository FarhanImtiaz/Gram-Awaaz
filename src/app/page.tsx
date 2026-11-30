"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Screen, TopBar } from "@/components/Screen";
import { StatusBanner } from "@/components/StatusBanner";
import { Menu, Plus, Play } from "@/components/icons";
import { listMeetings, saveMeeting } from "@/lib/db";
import { demoMeeting } from "@/lib/demo";
import { t } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";
import type { Meeting } from "@/lib/types";

const STATUS = {
  scheduled: "scheduled", recording: "recording", readback: "readbackStatus", locked: "locked",
} as const satisfies Record<Meeting["status"], string>;

export default function Home() {
  const router = useRouter();
  const [s, , ready] = useSettings();
  const [meetings, setMeetings] = useState<Meeting[] | null>(null);
  const lang = s.uiLang;

  useEffect(() => {
    if (ready && !s.operator) router.replace("/login");
  }, [ready, s.operator, router]);

  useEffect(() => { listMeetings().then(setMeetings); }, []);

  async function openDemo() {
    const phones = (process.env.NEXT_PUBLIC_DEMO_PHONES ?? "").split(",").map((p) => p.trim()).filter(Boolean);
    const m = demoMeeting(phones.length ? phones : undefined);
    m.meetingLanguage = lang; // the demo opens in the language the operator chose
    await saveMeeting(m);
    router.push(`/meeting/${m.id}/live`);
  }

  if (ready && !s.operator) return <Screen />; // redirecting to login: paint nothing

  return (
    <Screen className="gap-4">
      <TopBar
        left={<><Link href="/menu" className="btn-icon" aria-label="Menu"><Menu size={24} /></Link><span className="text-[22px] font-bold">Gram Awaaz</span></>}
      />
      <StatusBanner />
      <Link href="/meeting/new" className="btn-main"><Plus size={26} color="#fff" /> {t(lang, "newMeeting")}</Link>
      <button className="btn-line" onClick={openDemo}><Play size={22} /> {t(lang, "loadDemo")}</button>
      <h2 className="mt-2 text-lg font-bold text-muted">{t(lang, "pastMeetings")}</h2>
      {meetings?.length === 0 && <p className="text-muted">—</p>}
      <ul className="flex flex-col gap-2.5">
        {meetings?.map((m) => (
          <li key={m.id}>
            <Link
              href={m.status === "locked" ? `/meeting/${m.id}` : m.status === "readback" ? `/meeting/${m.id}/readback` : `/meeting/${m.id}/live`}
              className="flex items-center justify-between rounded-[18px] bg-white px-4 py-3.5"
            >
              <span className="flex flex-col">
                <span className="text-[19px] font-bold">{m.village || t(lang, "gramSabha")}{m.isDemo ? ` · ${t(lang, "demoBanner")}` : ""}</span>
                <span className="text-muted">{m.date} · {m.venue}</span>
              </span>
              <span className={`rounded-full px-3 py-1 text-sm font-bold ${m.status === "locked" ? "bg-ink text-white" : "bg-voice-tint text-voice-dark"}`}>
                {m.seal?.shortCode ?? t(lang, STATUS[m.status])}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Screen>
  );
}
