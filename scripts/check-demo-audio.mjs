// Runs the simulated Ramgaon meeting audio through the app's real speech and AI
// routes and checks the results against the "expect" fields in script.json.
// Needs a server with Sarvam and Gemini keys (the checks are skipped in demo mode).
//   node scripts/check-demo-audio.mjs [http://localhost:3000]
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const base = process.argv[2] ?? "http://localhost:3000";
const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "tests", "fixtures", "ramgaon-meeting");
const { turns } = JSON.parse(readFileSync(join(dir, "script.json"), "utf8"));
const status = await (await fetch(`${base}/api/status`)).json();
if (status.sarvam !== "live" || status.llm !== "live") { console.log("server is in demo mode, nothing to check:", status); process.exit(2); }

const results = [];
for (const t of turns) {
  const file = `${t.id}-${t.language}.wav`;
  const fd = new FormData();
  fd.append("file", new Blob([readFileSync(join(dir, file))], { type: "audio/wav" }), file);
  fd.append("language", "unknown");
  const stt = await (await fetch(`${base}/api/stt`, { method: "POST", body: fd })).json();
  const row = { id: t.id, file, said: t.text, heard: stt.transcript ?? null, language: stt.languageCode ?? null, intent: stt.intent ?? null, checks: [] };
  const ok = (name, pass) => row.checks.push({ name, pass: !!pass });
  ok("language detected", stt.languageCode === t.language);
  const e = t.expect;
  if (e.command) ok(`command = ${e.command}`, stt.intent === e.command);
  if (e.vote) {
    const v = await (await fetch(`${base}/api/vote`, { method: "POST", body: (() => { const f = new FormData(); f.append("file", new Blob([readFileSync(join(dir, file))], { type: "audio/wav" }), file); f.append("language", t.language); return f; })() })).json();
    row.vote = v;
    ok(`vote = ${e.vote}`, v.answer === e.vote);
  }
  if (e.names || e.proposal || e.objection || e.anonymous) {
    const c = await (await fetch(`${base}/api/card`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ transcript: stt.transcript, language: stt.languageCode, meetingLanguage: "hi-IN" }) })).json();
    row.card = c.card;
    if (e.names) ok(`name = ${e.names[0]}`, e.names.some((n) => (c.card?.speaker_name ?? "").toLowerCase().includes(n.toLowerCase())));
    if (e.wards) ok(`ward = ${e.wards[0]}`, e.wards.includes(String(c.card?.ward ?? "").trim()));
    if (e.proposal) ok("proposal found", c.card?.is_proposal === true);
    if (e.objection) ok("marked objection", c.card?.is_objection === true);
    if (e.anonymous) ok("no name stored", !c.card?.speaker_name || c.card?.anonymous === true);
  }
  results.push(row);
  console.log(row.id.padEnd(4), row.checks.map((c) => (c.pass ? "PASS" : "FAIL") + " " + c.name).join(" | "), "\n     heard:", row.heard);
}
const all = results.flatMap((r) => r.checks);
console.log(`\n${all.filter((c) => c.pass).length}/${all.length} checks passed`);
writeFileSync(join(dir, "results.json"), JSON.stringify({ ranAt: new Date().toISOString(), server: status, results }, null, 2));
