"use client";

import Link from "next/link";
import { Screen } from "@/components/Screen";
import { Back } from "@/components/icons";
import { t } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";

// Short help: the voice commands and how to load a voter list.
export default function HelpPage() {
  const [{ uiLang: lang }] = useSettings();
  const commands = [
    ["Sabha shuru karo · Kootam thodangu", "Start the meeting"],
    ["Agla vakta · Porer bokta · Pudhcha vakta", "Next speaker"],
    ["Dobara", "Ask the last speaker to repeat"],
    ["Faisle sunao", "Read the decisions back"],
    ["Sabha band karo", "Lock the meeting"],
  ];
  return (
    <Screen className="gap-4">
      <div className="flex items-center gap-3">
        <Link href="/menu" className="btn-icon" aria-label="Back"><Back size={22} /></Link>
        <h1 className="text-[26px] font-bold">{t(lang, "help")}</h1>
      </div>
      <section className="card">
        <h2 className="mb-2 text-xl font-bold">{t(lang, "voiceCommands")}</h2>
        <ul className="flex flex-col gap-2">
          {commands.map(([say, does]) => (
            <li key={say}><b className="text-lg">&ldquo;{say}&rdquo;</b><br /><span className="text-muted">{does}</span></li>
          ))}
        </ul>
        <p className="mt-3 text-muted">Every command also has a button. Speakers start with their name and ward: &ldquo;Main Sunita Patil, ward 3 se…&rdquo;</p>
      </section>
      <section id="voters" className="card">
        <h2 className="mb-2 text-xl font-bold">{t(lang, "voters")}</h2>
        <p>When creating a meeting, paste one voter per line:</p>
        <pre className="mt-2 whitespace-pre-wrap break-words rounded-xl bg-ground p-3 text-sm">Sunita Patil, 3, 9876543210, mr-IN{"\n"}Murugan, 2, 9876543211, ta-IN</pre>
        <p className="mt-2 text-muted">Name, ward, mobile, language. Every voter gets the notice and the summary in their own language.</p>
      </section>
    </Screen>
  );
}
