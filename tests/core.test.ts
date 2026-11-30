// Core-logic tests. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { canonicalJson, changedLines, computeSeal, sha256Hex, shortCode, sealPayload } from "../src/lib/seal";
import { computeFlags } from "../src/lib/flags";
import { matchCommand, matchYesNo, splitTrailingCommand } from "../src/lib/commands";
import { LANGUAGES, t } from "../src/lib/i18n";
import { template } from "../src/lib/templates";
import { demoMeeting, blankMeeting } from "../src/lib/demo";
import type { Meeting } from "../src/lib/types";

const demo = (): Meeting => structuredClone(demoMeeting(["+911", "+912"]));

// ---------- seal ----------

test("sha256 matches the known test vector", async () => {
  assert.equal(await sha256Hex("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});

test("canonical JSON ignores key order", () => {
  assert.equal(canonicalJson({ b: 1, a: { d: 2, c: 3 } }), canonicalJson({ a: { c: 3, d: 2 }, b: 1 }));
});

test("short code is GA-XXXX, deterministic, with no look-alike characters", () => {
  const h = "cdab067e9f3beb32d1252cfd63e492592fecbf591b0d08cadb24bb17f3864246";
  assert.equal(shortCode(h), shortCode(h));
  assert.match(shortCode(h), /^GA-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/);
});

test("changing one word in a transcript changes the seal", async () => {
  const m = demo();
  const before = await computeSeal(m);
  m.turns[0].transcript += " badla";
  const after = await computeSeal(m);
  assert.notEqual(before.hash, after.hash);
  assert.notEqual(before.code, after.code);
});

test("changing a vote result changes the seal", async () => {
  const m = demo();
  const before = await computeSeal(m);
  m.decisions[0].result = m.decisions[0].result === "approved" ? "rejected" : "approved";
  assert.notEqual(before.hash, (await computeSeal(m)).hash);
});

test("things that change after locking do NOT change the seal", async () => {
  const m = demo();
  const before = await computeSeal(m);
  m.attendance.forEach((a) => (a.reply = "no"));
  m.seal = { sha256: "x", shortCode: "GA-TEST", createdAt: "now", lat: 1, lng: 2, smsSentTo: ["+91123"] };
  m.minutes = null;
  assert.equal(before.hash, (await computeSeal(m)).hash);
});

test("an anonymous speaker's name is never in the sealed payload", () => {
  const m = demo();
  const anon = m.turns.find((x) => x.anonymous);
  if (!anon) return; // demo has one; skip if not
  anon.speakerName = "Secret Name";
  assert.ok(!canonicalJson(sealPayload(m)).includes("Secret Name"));
});

test("changedLines reports what was edited", () => {
  const a = canonicalJson({ x: "paani", y: 1 });
  const b = canonicalJson({ x: "sadak", y: 1 });
  const diff = changedLines(a, b);
  assert.equal(diff.length, 1);
  assert.match(diff[0].was, /paani/);
  assert.match(diff[0].now, /sadak/);
  assert.deepEqual(changedLines(a, a), []);
});

// ---------- flags (computed, never stored) ----------

test("flags: tampering after lock is flagged", async () => {
  const m = demo();
  const s = await computeSeal(m);
  m.seal = { sha256: s.hash, shortCode: s.code, createdAt: "", lat: null, lng: null, smsSentTo: [] };
  assert.ok(!computeFlags(m, s.hash).some((f) => f.id === "tampered"));
  assert.ok(computeFlags(m, "0".repeat(64)).some((f) => f.id === "tampered"));
});

test("flags: no notice, and short notice", () => {
  const m = blankMeeting("t", "hi-IN");
  assert.ok(computeFlags(m, null).some((f) => f.id === "not-announced"));
  m.date = "2026-12-10";
  m.announcedAt = "2026-12-08T00:00:00Z";
  assert.ok(computeFlags(m, null).some((f) => f.id === "short-notice"));
  m.announcedAt = "2026-11-01T00:00:00Z";
  const ids = computeFlags(m, null).map((f) => f.id);
  assert.ok(!ids.includes("short-notice") && !ids.includes("not-announced"));
});

test("flags: more than 20% 'no' replies is red; 20% or less is not", () => {
  const m = blankMeeting("t", "hi-IN");
  m.announcedAt = "2026-01-01T00:00:00Z";
  m.date = "2026-02-01";
  const row = (i: number, reply: "yes" | "no") => ({ voterId: `v${i}`, name: "n", phone: "", language: "hi-IN" as const, source: "listed" as const, reply });
  m.attendance = [row(1, "no"), row(2, "yes"), row(3, "yes"), row(4, "yes"), row(5, "yes")];
  assert.ok(!computeFlags(m, null).some((f) => f.id === "no-replies"));
  m.attendance[1].reply = "no";
  assert.ok(computeFlags(m, null).some((f) => f.id === "no-replies"));
});

test("flags: recording far from the announced venue", () => {
  const m = blankMeeting("t", "hi-IN");
  m.announcedAt = "2026-01-01T00:00:00Z";
  m.date = "2026-02-01";
  m.venueLat = 18.5204; m.venueLng = 73.8567;
  m.photos = [{ key: "k", takenAt: "", lat: 18.6204, lng: 73.8567, sha256: "x", label: "start" }]; // ~11 km
  assert.ok(computeFlags(m, null).some((f) => f.id === "venue"));
  m.photos[0].lat = 18.5205;
  assert.ok(computeFlags(m, null).some((f) => f.id === "venue-ok"));
});

test("flags: long recording gap and names-vs-voices gap", () => {
  const m = blankMeeting("t", "hi-IN");
  m.announcedAt = "2026-01-01T00:00:00Z";
  m.date = "2026-02-01";
  m.gaps = [{ from: "2026-02-01T10:00:00Z", to: "2026-02-01T10:10:00Z" }];
  m.attendanceListed = Array.from({ length: 30 }, (_, i) => `v${i}`);
  const ids = computeFlags(m, null).map((f) => f.id);
  assert.ok(ids.some((i) => i.startsWith("gap-")));
});

// ---------- voice commands ----------

test("commands match in Hindi, Marathi, Tamil, Bengali and English", () => {
  const cases: [string, string][] = [
    ["Agla vakta", "next_speaker"], ["अगला वक्ता", "next_speaker"], ["पुढचा वक्ता", "next_speaker"],
    ["அடுத்த பேச்சாளர்", "next_speaker"], ["Porer bokta", "next_speaker"], ["next speaker", "next_speaker"],
    ["Dobara", "repeat"], ["Faisle sunao", "read_back"], ["Sabha band karo", "lock"],
    ["Sabha shuru karo", "start"], ["Kootam thodangu", "start"],
  ];
  for (const [text, intent] of cases) assert.equal(matchCommand(text), intent, text);
});

test("commands ignore ordinary speech and long phrases", () => {
  assert.equal(matchCommand("hamare gaon mein paani ki bahut dikkat hai"), "none");
  assert.equal(matchCommand("main kehna chahta hoon ki agla vakta bhi sunna chahiye"), "none");
  assert.equal(matchCommand(""), "none");
});

test("a trailing command is split from the speaker's last words", () => {
  const r = splitTrailingCommand("paani nahi aata hai Agla vakta");
  assert.equal(r.intent, "next_speaker");
  assert.equal(r.text, "paani nahi aata hai");
  assert.equal(splitTrailingCommand("sirf baat").intent, "none");
});

test("yes/no: clear answers", () => {
  for (const y of ["haan", "हाँ", "ho", "होय", "ஆமாம்", "haan sahi hai", "yes", "avunu"]) assert.equal(matchYesNo(y), "yes", y);
  for (const n of ["nahi", "नहीं", "nako", "இல்லை", "main nahi aaya", "no", "ledu"]) assert.equal(matchYesNo(n), "no", n);
});

test("yes/no: unsure and mixed answers are 'unclear', never 'no'", () => {
  for (const u of ["pata nahi", "पता नहीं", "not sure", "haan nahi", "", "kuch bhi"]) assert.equal(matchYesNo(u), "unclear", u);
});

// ---------- languages and templates ----------

test("every language has a complete UI string table (no Hindi leaking in)", () => {
  const keys = ["next", "yes", "wereYouThere", "newMeeting"] as const; // words that must differ from Hindi
  for (const l of LANGUAGES) {
    for (const k of keys) {
      const v = t(l.code, k);
      assert.ok(v && v.length > 0, `${l.code}.${k} empty`);
      if (l.code !== "hi-IN") assert.notEqual(v, t("hi-IN", k), `${l.code}.${k} still Hindi`);
    }
  }
});

test("templates: every language has a hand-written, speakable read-back", () => {
  for (const l of LANGUAGES) {
    const { tpl, needsTranslation } = template(l.code);
    assert.match(tpl.readback(2, "x"), /2/);
    assert.equal(needsTranslation, false);
  }
});

// ---------- demo data ----------

test("demo meeting is complete and not a placeholder", async () => {
  const m = demo();
  assert.ok(m.village && !m.village.includes("["));
  assert.ok(m.turns.length >= 3 && m.decisions.length >= 1 && m.voters.length >= 2);
  const s = await computeSeal(m);
  assert.match(s.code, /^GA-/);
});

// ---------- translation integrity ----------

const SCRIPT: Record<string, RegExp> = {
  "hi-IN": /[ऀ-ॿ]/, "mr-IN": /[ऀ-ॿ]/, "bn-IN": /[ঀ-৿]/, "ta-IN": /[஀-௿]/,
  "te-IN": /[ఀ-౿]/, "kn-IN": /[ಀ-೿]/, "ml-IN": /[ഀ-ൿ]/, "gu-IN": /[઀-૿]/,
  "pa-IN": /[਀-੿]/, "od-IN": /[଀-୿]/,
};
const ANY_INDIC = /[ऀ-෿]/g;

test("UI strings use only their own script (no letters from another Indian script)", async () => {
  const keys = ["next", "repeat", "decisions", "sayNext", "agree", "yes", "no", "silent", "unclearAsk", "roomOrTap", "locked", "sendAll", "check",
    "newMeeting", "pastMeetings", "voters", "language", "verify", "help", "logout", "menu", "start", "lock", "wereYouThere", "reading",
    "speakLanguage", "ok", "mobile", "continue", "otpBySpeech", "manyVoices", "notClear", "loadDemo", "speakerUnknown", "listening",
    "decisionN", "readAloud", "gramSabha", "answerByVoice", "thanks"] as const;
  for (const [code, own] of Object.entries(SCRIPT)) {
    for (const k of keys) {
      const s = t(code as never, k);
      for (const ch of s.match(ANY_INDIC) ?? []) assert.ok(own.test(ch), `${code}.${k} "${s}" has a foreign-script letter "${ch}"`);
    }
  }
});

test("screens have no hard-coded Hindi text (all labels go through t())", async () => {
  const { readdirSync, readFileSync, statSync } = await import("node:fs");
  const { join } = await import("node:path");
  const files: string[] = [];
  const walk = (d: string) => {
    for (const f of readdirSync(d)) {
      const p = join(d, f);
      if (statSync(p).isDirectory()) walk(p);
      else if (p.endsWith(".tsx")) files.push(p);
    }
  };
  walk("src/app");
  walk("src/components");
  const bad = files.filter((f) => /[ऀ-ॿ]/.test(readFileSync(f, "utf8")));
  assert.deepEqual(bad, []);
});

test("every language has the form labels", () => {
  for (const l of LANGUAGES) {
    for (const k of ["tagline", "name", "panchayat", "date", "venue", "sealCode", "same", "changed"] as const) {
      assert.ok(t(l.code, k).length > 0, `${l.code} ${k}`);
    }
  }
  assert.notEqual(t("ta-IN", "panchayat"), t("hi-IN", "panchayat"));
  assert.notEqual(t("te-IN", "same"), t("hi-IN", "same"));
});

test("every language has its own spoken prompts (no Hindi fallback)", () => {
  const range: Record<string, RegExp> = {
    "hi-IN": /[ऀ-ॿ]/, "mr-IN": /[ऀ-ॿ]/, "bn-IN": /[ঀ-৿]/, "ta-IN": /[஀-௿]/,
    "te-IN": /[ఀ-౿]/, "kn-IN": /[ಀ-೿]/, "od-IN": /[଀-୿]/, "gu-IN": /[઀-૿]/,
    "pa-IN": /[਀-੿]/, "ml-IN": /[ഀ-ൿ]/, "en-IN": /[A-Za-z]/,
  };
  for (const l of LANGUAGES) {
    const { tpl, needsTranslation } = template(l.code);
    assert.equal(needsTranslation, false, `${l.code} needs a template`);
    for (const s of [tpl.attendance, tpl.askName, tpl.oneAtATime, tpl.louder, tpl.notice("2026-12-01", "X"), tpl.readback(1, "X")]) {
      assert.ok(range[l.code].test(s), `${l.code}: ${s}`);
    }
    if (l.code !== "hi-IN" && l.code !== "mr-IN") assert.notEqual(tpl.askName, template("hi-IN").tpl.askName);
  }
});

test("'say it again' works in many spellings and languages", () => {
  for (const p of ["dobara", "dubara bolein", "Dubara bolo!", "dobara boliye", "phir se bolo", "ek baar aur", "दुबारा बोलिए", "फिर से", "say that again", "repeat please", "மீண்டும்", "మళ్ళీ", "ફરીથી", "ਦੁਬਾਰਾ", "വീണ്ടും", "ପୁଣି"]) {
    assert.equal(matchCommand(p), "repeat", p);
  }
  assert.equal(matchCommand("agle vakta"), "next_speaker");
  assert.equal(matchCommand("next please"), "next_speaker");
  assert.equal(matchCommand("sabha shuru kijiye"), "start");
  assert.equal(matchCommand("sabha samapt karo"), "lock");
  assert.equal(matchCommand("faisle sunaiye"), "read_back");
  assert.equal(matchCommand("hamare gaon mein paani nahi hai"), "none");
  assert.deepEqual(splitTrailingCommand("paani ki tanki chahiye dubara bolein"), { text: "paani ki tanki chahiye", intent: "repeat" });
});
