"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Screen, Grow } from "@/components/Screen";
import { Close, Globe, Help, List, Lock, Logout, People, Plus } from "@/components/icons";
import { langName, t } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";
import { goBack } from "@/lib/nav";

function Row({ href, icon, label, extra }: { href: string; icon: ReactNode; label: string; extra?: string }) {
  return (
    <Link href={href} className="flex h-[68px] items-center gap-4 rounded-[18px] bg-white px-[18px]">
      {icon}
      <span className="flex-grow text-[21px] font-bold">{label}</span>
      {extra && <span className="text-lg font-semibold text-voice">{extra}</span>}
    </Link>
  );
}

export default function MenuPage() {
  const router = useRouter();
  const [s, save] = useSettings();
  const lang = s.uiLang;
  const op = s.operator;
  return (
    <Screen className="gap-3">
      <div className="flex items-center justify-between">
        <h1 className="text-[22px] font-bold">{t(lang, "menu")}</h1>
        <button className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-ink" aria-label="Close menu" onClick={() => goBack(router)}><Close size={22} color="#fff" /></button>
      </div>
      {op && (
        <div className="mt-1 flex items-center gap-3.5 rounded-[22px] bg-ink p-[18px] text-white">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-mark text-2xl font-bold text-ink">{op.name.slice(0, 1).toUpperCase()}</span>
          <div className="flex flex-col">
            <span className="text-[22px] font-bold leading-tight">{op.name}</span>
            <span className="text-base text-[#C9CDD3]">{op.role}{op.panchayat ? ` · ${op.panchayat}` : ""}</span>
          </div>
        </div>
      )}
      <Row href="/meeting/new" icon={<Plus size={28} />} label={t(lang, "newMeeting")} />
      <Row href="/" icon={<List size={28} />} label={t(lang, "pastMeetings")} />
      <Row href="/help#voters" icon={<People size={28} />} label={t(lang, "voters")} />
      <Row href="/language" icon={<Globe size={28} />} label={t(lang, "language")} extra={langName(lang)} />
      <Row href="/verify" icon={<Lock size={28} />} label={t(lang, "verify")} />
      <Row href="/help" icon={<Help size={28} />} label={t(lang, "help")} />
      <Grow />
      <button
        className="flex h-16 items-center justify-center gap-3 rounded-[18px] border-[3px] border-no text-xl font-bold text-no"
        onClick={() => { save({ operator: null }); router.replace("/login"); }}
      >
        <Logout size={24} /> {t(lang, "logout")}
      </button>
    </Screen>
  );
}
