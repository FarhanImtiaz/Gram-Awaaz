// Builds the audio for the simulated Ramgaon test meeting from
// tests/fixtures/ramgaon-meeting/script.json using the app's own /api/tts
// (needs a server with a Sarvam key, e.g. `npm start` with .env.local).
//   node scripts/make-demo-audio.mjs [http://localhost:3000]
// Writes one WAV per turn plus meeting.wav (all turns with short gaps).
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const base = process.argv[2] ?? "http://localhost:3000";
const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "tests", "fixtures", "ramgaon-meeting");
const { turns } = JSON.parse(readFileSync(join(dir, "script.json"), "utf8"));
const files = [];
for (const t of turns) {
  const r = await fetch(`${base}/api/tts`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: t.text, language: t.language }) });
  const j = await r.json();
  if (!j.audio) throw new Error(`${t.id}: no audio (is a Sarvam key set on the server?) ${JSON.stringify(j).slice(0, 120)}`);
  const f = join(dir, `${t.id}-${t.language}.wav`);
  writeFileSync(f, Buffer.from(j.audio, "base64"));
  files.push(f);
  console.log("wrote", f);
}
// one continuous recording: 16 kHz mono, 1.2 s of silence between turns
const args = ["-y"];
files.forEach((f) => args.push("-i", f));
args.push("-f", "lavfi", "-t", "1.2", "-i", "anullsrc=r=16000:cl=mono");
const sil = files.length;
const parts = files.map((_, i) => `[${i}:a]aresample=16000,aformat=channel_layouts=mono[a${i}];`).join("");
const seq = files.map((_, i) => `[a${i}][${sil}:a]`).join("");
args.push("-filter_complex", `${parts}${seq}concat=n=${files.length * 2}:v=0:a=1[out]`, "-map", "[out]", join(dir, "meeting.wav"));
execFileSync("ffmpeg", args, { stdio: "ignore" });
console.log("wrote meeting.wav");
