"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Screen, Grow } from "@/components/Screen";
import { Check, Mic, Speaker } from "@/components/icons";
import { speak } from "@/lib/client";
import { t } from "@/lib/i18n";
import { recordClip } from "@/lib/recorder";
import { template } from "@/lib/templates";
import type { LangCode } from "@/lib/types";

// What a villager sees from the WhatsApp link: one question, read aloud in
// their language, answered with one tap or by voice.

export default function ReplyPage() {
  const { token } = useParams<{ token: string }>();
  const [info, setInfo] = useState<{ name: string; language: LangCode; reply: string } | null>(null);
  const [answer, setAnswer] = useState<"yes" | "no" | null>(null);
  const [listening, setListening] = useState(false);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    fetch(`/api/attendance/reply?token=${token}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => { setInfo(j); if (j.reply !== "none") setAnswer(j.reply); })
      .catch(() => setMissing(true));
  }, [token]);

  const lang: LangCode = info?.language ?? "hi-IN";
  const { tpl, needsTranslation } = template(lang);

  async function send(form: FormData) {
    form.append("token", token);
    const r = await fetch("/api/attendance/reply", { method: "POST", body: form }).then((x) => x.json());
    if (r.answer === "yes" || r.answer === "no") setAnswer(r.answer);
  }

  async function byVoice() {
    setListening(true);
    try {
      const clip = await recordClip(4000);
      const f = new FormData();
      f.append("file", clip, "reply.webm");
      await send(f);
    } finally {
      setListening(false);
    }
  }

  if (missing) return <Screen dark><p className="m-auto text-xl">Link expired.</p></Screen>;

  return (
    <Screen dark className="items-center pt-10">
      <span className="text-lg text-[#C9CDD3]">Gram Awaaz</span>
      <span className="mt-1 text-[26px] font-bold">{t(lang, "gramSabha")}</span>
      <Grow />
      <button
        aria-label="Play question"
        onClick={() => speak(tpl.attendance, lang, needsTranslation ? "hi-IN" : undefined)}
        className="flex h-[150px] w-[150px] items-center justify-center rounded-full border-[6px] border-mark"
      >
        <Speaker size={64} color="#FFE58A" />
      </button>
      <p className="mt-7 text-center text-[34px] font-bold leading-snug">{t(lang, "wereYouThere")}</p>
      {info && <p className="mt-2 text-lg text-[#C9CDD3]">{info.name}</p>}
      <Grow />
      {answer ? (
        <div className={`flex items-center gap-3 rounded-3xl px-6 py-5 text-2xl font-bold ${answer === "yes" ? "bg-yes" : "bg-no"}`}>
          <Check size={32} color="#fff" /> {answer === "yes" ? t(lang, "yes") : t(lang, "no")} · {t(lang, "thanks")}
        </div>
      ) : (
        <>
          <div className="flex gap-[18px]">
            <button className="aspect-square w-[min(10rem,calc(50vw-1.5rem))] rounded-full bg-yes text-[40px] font-bold" onClick={() => { const f = new FormData(); f.append("answer", "yes"); send(f); }}>{t(lang, "yes")}</button>
            <button className="aspect-square w-[min(10rem,calc(50vw-1.5rem))] rounded-full bg-no text-[40px] font-bold" onClick={() => { const f = new FormData(); f.append("answer", "no"); send(f); }}>{t(lang, "no")}</button>
          </div>
          <button className="mt-5 flex items-center gap-2 text-lg text-[#C9CDD3]" onClick={byVoice} disabled={listening}>
            <Mic size={22} color="#C9CDD3" /> {listening ? t(lang, "listening") + "…" : t(lang, "answerByVoice")}
          </button>
        </>
      )}
    </Screen>
  );
}
