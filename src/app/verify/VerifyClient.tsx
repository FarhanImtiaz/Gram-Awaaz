"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Screen } from "@/components/Screen";
import { Alert, Back, Check } from "@/components/icons";
import { lookupSeal } from "@/lib/client";
import { listMeetings } from "@/lib/db";
import { t } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";
import { canonicalJson, changedLines, computeSeal, sha256Hex } from "@/lib/seal";

// Public seal check. Anyone enters the code; the page fetches the sealed
// record and compares it with a copy of the minutes. Edit any word in the
// copy and the result turns red, with the changed lines shown.

type Lookup = { code: string; hash: string; payload: string; created_at: string };

export default function VerifyClient() {
  const params = useSearchParams();
  const [{ uiLang: lang }] = useSettings();
  const [code, setCode] = useState(params.get("code") ?? "");
  const [sealed, setSealed] = useState<Lookup | null>(null);
  const [copy, setCopy] = useState("");
  const [result, setResult] = useState<{ same: boolean; lines: { line: number; was: string; now: string }[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  function find(c = code) {
    setError(null);
    setSealed(null);
    setResult(null);
    load(c);
  }

  async function load(c: string) {
    try {
      const row = await lookupSeal(c);
      setSealed(row);
      // Prefer this phone's own copy of the meeting, if it has one.
      const local = (await listMeetings()).find((m) => m.seal?.shortCode === row.code);
      const payload = local ? (await computeSeal(local)).payload : row.payload;
      setCopy(JSON.stringify(JSON.parse(payload), null, 1));
    } catch {
      // Not on the server (e.g. sealed offline): fall back to this phone's copy.
      const local = (await listMeetings()).find((m) => m.seal?.shortCode === c.trim().toUpperCase());
      if (!local?.seal) { setError("Seal not found"); return; }
      const s = await computeSeal(local);
      setSealed({ code: local.seal.shortCode, hash: local.seal.sha256, payload: s.payload, created_at: local.seal.createdAt });
      setCopy(JSON.stringify(JSON.parse(s.payload), null, 1));
    }
  }

  useEffect(() => {
    const c = params.get("code");
    if (c) load(c);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!sealed || !copy) return;
    let alive = true;
    (async () => {
      try {
        const canonical = canonicalJson(JSON.parse(copy));
        const h = await sha256Hex(canonical);
        if (!alive) return;
        setResult({ same: h === sealed.hash, lines: h === sealed.hash ? [] : changedLines(sealed.payload, canonical) });
      } catch {
        if (alive) setResult({ same: false, lines: [{ line: 0, was: "", now: "Copy is not valid JSON" }] });
      }
    })();
    return () => { alive = false; };
  }, [copy, sealed]);

  return (
    <Screen className="gap-4">
      <div className="flex items-center gap-3">
        <Link href="/" className="btn-icon" aria-label="Back"><Back size={22} /></Link>
        <h1 className="text-[24px] font-bold">{t(lang, "verify")}</h1>
      </div>
      <label htmlFor="code" className="text-lg font-semibold">{t(lang, "sealCode")}</label>
      <input id="code" className="field uppercase tracking-[0.08em]" placeholder="GA-XXXX" value={code} onChange={(e) => setCode(e.target.value)} />
      <button className="btn-main" onClick={() => find()} disabled={!code.trim()}>{t(lang, "verifyBtn")}</button>
      {error && <p className="text-xl font-bold text-no">{error}</p>}

      {sealed && result && (
        result.same ? (
          <div className="flex items-center gap-3 rounded-3xl bg-yes p-5 text-white">
            <Check size={40} color="#fff" />
            <div><p className="text-[26px] font-bold">{t(lang, "same")}</p><p>{new Date(sealed.created_at).toLocaleString()}</p></div>
          </div>
        ) : (
          <div className="flex flex-col gap-2 rounded-3xl border-4 border-no bg-white p-5">
            <div className="flex items-center gap-3"><Alert size={40} color="#C62828" /><p className="text-[26px] font-bold text-no">{t(lang, "changed")}</p></div>
            {result.lines.map((l) => (
              <p key={l.line} className="text-sm"><span className="text-muted line-through">{l.was}</span><br /><span className="rounded bg-mark px-1 font-semibold">{l.now}</span></p>
            ))}
          </div>
        )
      )}

      {sealed && (
        <>
          <label htmlFor="copy" className="text-lg font-semibold">{t(lang, "copyMinutes")}</label>
          <textarea id="copy" className="min-h-72 w-full rounded-[18px] border-[3px] border-ink bg-white p-3 font-mono text-xs outline-none focus:border-voice" value={copy} onChange={(e) => setCopy(e.target.value)} />
        </>
      )}
    </Screen>
  );
}
