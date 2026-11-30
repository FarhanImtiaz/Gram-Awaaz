"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { goBack } from "@/lib/nav";
import { Screen, Grow } from "@/components/Screen";
import { Close, Mic } from "@/components/icons";
import { LANGUAGES, t } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";
import { useChunkRecorder } from "@/lib/recorder";
import { stt } from "@/lib/client";
import type { LangCode } from "@/lib/types";

// Pick the app's language by tapping it, or by saying its name.
export default function LanguagePage() {
  const router = useRouter();
  const [settings, save] = useSettings();
  const [choice, setPicked] = useState<LangCode | null>(null);
  const picked = choice ?? settings.uiLang;
  const stopRef = useRef<() => void>(() => {});

  const rec = useChunkRecorder(async (c) => {
    stopRef.current();
    try {
      const r = await stt(c.blob);
      if (r.languageCode && LANGUAGES.some((l) => l.code === r.languageCode)) setPicked(r.languageCode as LangCode);
    } catch { /* keep current choice */ }
  }, 3000);
  useEffect(() => { stopRef.current = rec.stop; }, [rec.stop]);

  return (
    <Screen>
      <div className="flex items-center justify-between">
        <h1 className="text-[26px] font-bold">{t(picked, "language")}</h1>
        <button className="btn-icon" aria-label="Close" onClick={() => goBack(router)}><Close size={22} /></button>
      </div>
      <button
        onClick={() => (rec.recording ? rec.stop() : rec.start())}
        className={`mt-4 flex items-center gap-2.5 rounded-2xl px-4 py-3 text-left ${rec.recording ? "bg-voice text-white" : "bg-voice-tint text-voice-dark"}`}
      >
        <Mic size={24} />
        <span className="text-[19px] font-semibold">{rec.recording ? t(picked, "listening") + "…" : t(picked, "speakLanguage")}</span>
      </button>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        {LANGUAGES.map((l) => (
          <button
            key={l.code}
            onClick={() => setPicked(l.code)}
            className={`h-[72px] rounded-[18px] text-2xl font-bold ${picked === l.code ? "bg-ink text-white" : "border-[3px] border-ink bg-white"}`}
            aria-pressed={picked === l.code}
          >
            {l.native}{picked === l.code ? " ✓" : ""}
          </button>
        ))}
      </div>
      <Grow />
      <button className="btn-voice mt-6 h-[72px]" onClick={() => { save({ uiLang: picked }); goBack(router); }}>
        {t(picked, "ok")}
      </button>
    </Screen>
  );
}
