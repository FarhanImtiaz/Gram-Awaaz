"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Screen, Grow } from "@/components/Screen";
import { Globe, Mic } from "@/components/icons";
import { langName, t } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";

// Operator login. For the hackathon this saves the operator on the phone;
// real OTP needs an SMS provider (see docs/BUILD_PLAN.md, "After the hackathon").
export default function LoginPage() {
  const router = useRouter();
  const [settings, save] = useSettings();
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [panchayat, setPanchayat] = useState("");
  const lang = settings.uiLang;
  const ok = phone.replace(/\D/g, "").length === 10 && name.trim().length > 1;

  return (
    <Screen>
      <div className="flex justify-end">
        <Link href="/language" className="flex h-12 items-center gap-2 rounded-[14px] border-2 border-ink px-4 text-lg font-bold">
          <Globe size={20} /> {langName(lang)}
        </Link>
      </div>
      <Grow />
      <div className="flex flex-col items-center gap-2.5">
        <div className="flex h-28 w-28 items-center justify-center rounded-full bg-ink">
          <Mic size={52} color="#FFE58A" />
        </div>
        <h1 className="text-[38px] font-bold leading-tight">Gram Awaaz</h1>
        <p className="text-[19px] text-muted">{t(lang, "tagline")}</p>
      </div>
      <Grow />
      <label htmlFor="name" className="mb-2 text-[19px] font-semibold">{t(lang, "name")}</label>
      <input id="name" className="field" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
      <label htmlFor="panchayat" className="mb-2 mt-4 text-[19px] font-semibold">{t(lang, "panchayat")}</label>
      <input id="panchayat" className="field" value={panchayat} onChange={(e) => setPanchayat(e.target.value)} />
      <label htmlFor="phone" className="mb-2 mt-4 text-[19px] font-semibold">{t(lang, "mobile")}</label>
      <div className="flex h-[72px] items-center gap-3 rounded-[18px] border-[3px] border-ink bg-white px-[18px] focus-within:border-voice">
        <span className="text-2xl font-bold text-muted">+91</span>
        <input id="phone" inputMode="numeric" className="w-full bg-transparent text-[26px] font-bold outline-none" value={phone} onChange={(e) => setPhone(e.target.value)} />
      </div>
      <button
        className="btn-main mt-6"
        disabled={!ok}
        onClick={() => {
          save({ operator: { name: name.trim(), phone: "+91" + phone.replace(/\D/g, ""), role: "Secretary", panchayat: panchayat.trim() } });
          router.push("/");
        }}
      >
        {t(lang, "continue")}
      </button>
    </Screen>
  );
}
