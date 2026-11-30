"use client";

import { useEffect, useState } from "react";
import { status } from "@/lib/client";
import { t } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";

/** Small strip showing which services are running as demo mocks. */
export function StatusBanner() {
  const [{ uiLang: lang }] = useSettings();
  const [mocks, setMocks] = useState<string[] | null>(null);
  useEffect(() => {
    status()
      .then((s) => setMocks(Object.entries({ Speech: s.sarvam, AI: s.llm, WhatsApp: s.twilio }).filter(([, v]) => v === "mock").map(([k]) => k)))
      .catch(() => setMocks([]));
  }, []);
  if (!mocks?.length) return <div className="mt-2 h-8" aria-hidden />; // keep the row so the page never jumps
  return (
    <p className="mt-2 rounded-xl bg-mark px-3 py-1.5 text-sm font-semibold text-ink">
      {t(lang, "demoBanner")}{lang.startsWith("en") ? ` · ${mocks.join(", ")}` : ""}
    </p>
  );
}
