import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { chromium, type Locator } from "playwright-core";
import { startServer } from "../tests/helpers/server";

// Records the demo video: the real app (demo mode, fake microphone) on a 1080p
// stage with the secretary's phone and a villager's phone side by side.
//
//   npm run build
//   DEMO_AUDIO_DIR=/path/to/narration npm run record-demo
//
// DEMO_AUDIO_DIR holds s1.wav .. s9.wav, one voice-over clip per scene. The words
// shown as captions are in scripts/demo-narration.json (one line per scene).
// Output: docs/submission/demo-video/.
//
// Practice mode (no audio needed): PRACTICE=1 npm run record-demo
// writes gram-awaaz-practice.mp4, a silent cut with the captions paced at a
// relaxed speaking speed, so you can read along while you record your voice.

const PRACTICE = !!process.env.PRACTICE;
const AUDIO = process.env.DEMO_AUDIO_DIR ?? "";
if (!AUDIO && !PRACTICE) throw new Error("set DEMO_AUDIO_DIR to the folder with s1.wav..s9.wav (or PRACTICE=1 for a silent read-along cut)");
const OUT = join(__dirname, "..", "docs", "submission", "demo-video");
mkdirSync(OUT, { recursive: true });

const lines: string[] = JSON.parse(readFileSync(join(__dirname, "demo-narration.json"), "utf8"));
const WORDS_PER_SECOND = 2.2; // relaxed pace for the practice cut
const seconds = (i: number) =>
  PRACTICE
    ? lines[i].split(/\s+/).length / WORDS_PER_SECOND + 0.5
    : Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", join(AUDIO, `s${i + 1}.wav`)]).toString());

const STAGE = `<!doctype html><meta charset="utf-8"><title>stage</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;width:1920px;height:1080px;background:#0b0f16;color:#fff;font-family:Hind,"Noto Sans",system-ui,sans-serif;overflow:hidden;position:relative}
  body:before{content:"";position:absolute;inset:0;background:radial-gradient(900px 700px at 1250px 540px,#16223a,transparent)}
  #tag{position:absolute;left:90px;top:70px;font-size:28px;letter-spacing:.16em;color:#7ea2ff;font-weight:700}
  #head{position:absolute;left:90px;top:120px;width:760px;font-size:68px;line-height:1.1;font-weight:800}
  #sub{position:absolute;left:90px;top:400px;width:740px;font-size:40px;line-height:1.35;color:#e8edf6}
  #speech{position:absolute;left:90px;bottom:70px;width:740px;display:none;background:#1b2330;border-left:8px solid #ffe58a;border-radius:18px;padding:20px 26px}
  #speech small{display:block;color:#ffe58a;font-size:22px;font-weight:700;margin-bottom:6px}
  #speech div{font-size:32px;line-height:1.3}
  .phone{position:absolute;top:50px;width:410px;height:864px;border:10px solid #2a313d;border-radius:46px;overflow:hidden;background:#faf7f0;transform:scale(1.15);transform-origin:top left;box-shadow:0 30px 80px rgba(0,0,0,.55)}
  .phone iframe{width:390px;height:844px;border:0;display:block}
  #op{left:900px} #vl{left:1400px;display:none}
  #tapdot{position:absolute;width:84px;height:84px;margin:-42px 0 0 -42px;border-radius:50%;border:6px solid #ffe58a;background:rgba(255,229,138,.3);opacity:0;pointer-events:none;z-index:9}
  #problem{position:absolute;inset:0;background:#0b0f16;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;z-index:15}
  #problem .nums{display:flex;gap:140px;align-items:flex-end}
  #problem .n{font-size:340px;font-weight:800;line-height:.95;text-align:center}
  #problem .n small{display:block;font-size:40px;font-weight:500;color:#aab6c8;margin-top:6px}
  #problem .a{color:#ff6b6b}
  #problem h1{margin:30px 0 0;font-size:54px;font-weight:700;color:#cfd8e6}
  #problem #psub{position:absolute;left:160px;right:160px;bottom:70px;text-align:center;font-size:40px;line-height:1.35;color:#e8edf6}
  #end{position:absolute;inset:0;background:#0b0f16;display:none;flex-direction:column;align-items:center;justify-content:center;gap:26px;z-index:20}
  #end b{font-size:140px} #end span{font-size:48px;color:#cfd8e6} #end em{font-style:normal;font-size:60px;color:#7ea2ff;font-weight:700}
</style>
<div id="tag"></div><div id="head"></div><div id="sub"></div>
<div id="speech"><small></small><div></div></div>
<div class="phone" id="op"><iframe id="opf" src="/" allow="microphone; geolocation"></iframe></div>
<div class="phone" id="vl"><iframe id="vlf" src="about:blank" allow="microphone"></iframe></div>
<div id="tapdot"></div>
<div id="problem"><div class="nums"><div class="n">68<small>came to the Gram Sabha</small></div><div class="n a">183<small>the register said</small></div></div><h1>Himachal Pradesh. The record is written afterwards, by hand.</h1><div id="psub"></div></div>
<div id="end"><b>Gram Awaaz</b><em>Try it: gram-awaaz.vercel.app</em><span>Code: github.com/FarhanImtiaz/Gram-Awaaz</span><span>Sealed, multilingual Gram Sabha minutes</span></div>
<script>
  const $=(s)=>document.querySelector(s);
  let capTimer=[];
  window.setScene=(tag,head,chunks,ms)=>{
    $('#tag').textContent=tag;$('#head').textContent=head;
    const big=$('#problem').style.display!=='none';const el=big?$('#psub'):$('#sub');
    capTimer.forEach(clearTimeout);capTimer=[];
    const w=chunks.map(c=>c.split(/\\s+/).length),sum=w.reduce((a,b)=>a+b,0);let at=0;
    chunks.forEach((c,i)=>{capTimer.push(setTimeout(()=>{el.textContent=c},at));at+=ms*w[i]/sum});
  };
  window.hideProblem=()=>{$('#problem').style.display='none'};
  window.speech=(label,text)=>{const s=$('#speech');s.style.display='block';s.querySelector('small').textContent=label;s.querySelector('div').textContent=text};
  window.clearSpeech=()=>{$('#speech').style.display='none'};
  window.tapAt=(x,y)=>{const d=$('#tapdot');d.style.left=x+'px';d.style.top=y+'px';d.animate([{opacity:1,transform:'scale(1.5)'},{opacity:0,transform:'scale(.6)'}],{duration:650});};
  window.showVillager=(on,src)=>{const v=$('#vl');v.style.display=on?'block':'none';if(src)$('#vlf').src=src};
  window.endCard=()=>{$('#end').style.display='flex'};
</script>`;

const STAGE_URL = "**/__stage";
const PNG_AUDIO = Buffer.alloc(3000);

async function main() {
  const srv = await startServer(3220);
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome",
    headless: !process.env.SHOW,
    args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--no-sandbox", "--autoplay-policy=no-user-gesture-required"],
  });
  const recDir = join(OUT, "raw");
  mkdirSync(recDir, { recursive: true });
  const ctx = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    permissions: ["microphone", "geolocation"],
    geolocation: { latitude: 19.07, longitude: 72.87 },
    baseURL: srv.url,
    recordVideo: { dir: recDir, size: { width: 1920, height: 1080 } },
  });
  const recStart = Date.now();
  const page = await ctx.newPage();
  await page.route(STAGE_URL, (r) => r.fulfill({ contentType: "text/html; charset=utf-8", body: STAGE }));
  await page.goto("/login");
  await page.evaluate(() =>
    localStorage.setItem("gram-awaaz-settings", JSON.stringify({ uiLang: "en-IN", operator: { name: "Priya Sharma", phone: "+919876543210", role: "Secretary", panchayat: "Ramgaon" } })),
  );
  await page.goto("/__stage");
  const op = page.frameLocator("#opf");
  const vl = page.frameLocator("#vlf");
  await op.getByRole("button", { name: /Open demo meeting/ }).waitFor();
  await page.waitForTimeout(600);
  const trim = (Date.now() - recStart) / 1000;

  // Whatever the phone says aloud is shown on the stage (taken from the app's own speech requests).
  const langNames: Record<string, string> = { "hi-IN": "Hindi", "mr-IN": "Marathi", "te-IN": "Telugu", "en-IN": "English", "ta-IN": "Tamil", "bn-IN": "Bengali" };
  page.on("request", (r) => {
    if (!r.url().endsWith("/api/tts")) return;
    try {
      const b = JSON.parse(r.postData() ?? "{}") as { text: string; language: string };
      void page.evaluate(([l, t]) => (window as unknown as { speech: (a: string, b: string) => void }).speech(l, t), [`The phone says, in ${langNames[b.language] ?? b.language}:`, b.text] as const);
    } catch { /* ignore */ }
  });

  const call = <T extends unknown[]>(fn: string, ...args: T) => page.evaluate(([f, a]) => (window as unknown as Record<string, (...x: unknown[]) => void>)[f](...(a as unknown[])), [fn, args] as const);
  const tap = async (loc: Locator, pause = 700) => {
    await loc.scrollIntoViewIfNeeded();
    const box = await loc.boundingBox();
    if (box) await call("tapAt", box.x + box.width / 2, box.y + box.height / 2);
    await page.waitForTimeout(350);
    await loc.click();
    await page.waitForTimeout(pause);
  };
  const starts: number[] = [];
  const actionEnds: number[] = [];
  const total = lines.length;
  async function scene(i: number, tag: string, head: string, fn: () => Promise<void>) {
    starts.push((Date.now() - recStart) / 1000 - trim);
    await call("clearSpeech");
    const chunks = lines[i].match(/[^.?!]+[.?!]+["”]?\s*/g)?.map((c) => c.trim()) ?? [lines[i]];
    await call("setScene", `${i + 1} / ${total} · ${tag}`, head, chunks, seconds(i) * 1000);
    const t = Date.now();
    await fn();
    actionEnds.push((Date.now() - recStart) / 1000 - trim);
    const remain = seconds(i) * 1000 + 900 - (Date.now() - t);
    if (remain > 0) await page.waitForTimeout(remain);
  }

  // 1. The problem
  await scene(0, "THE PROBLEM", "68 people came. The register said 183.", async () => { await page.waitForTimeout(500); });

  // 2. Set up a new meeting for Ramgaon with its voter list
  await call("hideProblem");
  const names = ["Ramesh Yadav", "Geeta Devi", "Mohan Lal", "Kavita Rao", "Bhola Prasad", "Lakshmi Bai", "Suresh Kumar", "Anita Devi", "Raju Meena", "Savitri Bai", "Dinesh Patel", "Pushpa Devi", "Harish Chand", "Meera Kumari", "Ashok Singh", "Rukmini Bai", "Vijay Thakur", "Shanti Devi", "Kishan Lal", "Rekha Sharma", "Prakash Joshi", "Sunita Verma", "Mahesh Gupta", "Radha Rani", "Bablu Ram", "Champa Devi"];
  const voters = ["Sunita Patil, 3, 9876543210, mr-IN", "Murugan, 2, 9876543211, ta-IN", ...names.map((n, i) => `${n}, ${(i % 6) + 1}, 98765${String(43220 + i)}, hi-IN`)].join("\n");
  await scene(1, "NEW MEETING", "Set up the meeting. Add the voter list.", async () => {
    await tap(op.getByRole("link", { name: /New meeting/ }), 1200);
    await op.locator("#village").fill("Ramgaon");
    await op.locator("#agenda").fill("Water tank, road repair").catch(() => {});
    await op.locator("#voters").fill(voters);
    await page.waitForTimeout(1200);
    await tap(op.getByRole("button", { name: /Use my location/ }), 800);
    await op.getByText(/Location saved/).waitFor({ timeout: 10000 });
    await tap(op.getByRole("button", { name: /Save without notice/ }), 1500);
    await op.getByRole("button", { name: /Start meeting/ }).waitFor({ timeout: 15000 });
  });

  // 3. The whole meeting: start, five speakers, many voices (sped up in the edit)
  await scene(2, "THE MEETING", "A whole Gram Sabha, in a few seconds", async () => {
    await tap(op.getByRole("button", { name: /Start meeting/ }), 2500);
    for (let n = 0; n < 5; n++) await tap(op.getByRole("button", { name: /Next speaker/ }), 3200);
    await tap(op.getByRole("button", { name: /^Repeat/ }), 3000); // "Dobara bolein": many voices
  });

  // 4. Switch the meeting language
  await scene(3, "ANY LANGUAGE", "The village decides the language. Not us.", async () => {
    const select = op.locator("select").first();
    await tap(select, 500);
    await select.selectOption("te-IN");
    await page.waitForTimeout(1800);
    await tap(op.getByRole("button", { name: /^మళ్ళీ/ }), 2500); // "Repeat": the phone asks in Telugu
    await tap(select, 300);
    await select.selectOption("en-IN");
    await page.waitForTimeout(1200);
  });

  // 5. Read-back and spoken vote
  await scene(4, "READ BACK", "Every decision is read back and voted aloud", async () => {
    await tap(op.getByRole("button", { name: /^Decisions/ }), 2500);
    await op.getByText(/Decision 1 \/ \d/).waitFor({ timeout: 20000 });
    await tap(op.getByRole("button", { name: /Read aloud/ }), 500);
    await op.getByText(/“haan, haan, sahi hai”/).waitFor({ timeout: 40000 }); // heard by the phone
    await page.waitForTimeout(2500);
    // the number of decisions depends on how many scripted turns the recording took: tap the rest
    for (let n = 0; n < 6 && !(await op.getByRole("button", { name: /Lock meeting/ }).isVisible()); n++) {
      const no = op.getByRole("button", { name: /^No$/ });
      if (await no.isVisible()) await tap(no, 1500);
      else await page.waitForTimeout(1000);
    }
  });

  // 6. Lock and seal
  await scene(5, "LOCK & SEAL", "SHA-256 seal on the minutes", async () => {
    await tap(op.getByRole("button", { name: /Lock meeting/ }), 1500);
    await tap(op.locator("button.btn-main:visible"), 3000);
    await op.getByText(/GA-[A-Z0-9]+/).first().waitFor({ timeout: 15000 });
  });

  // 7. "Were you there?" and a villager's No
  await scene(6, "WERE YOU THERE?", "Everyone on the list is asked. In their language.", async () => {
    await tap(op.getByRole("button", { name: /Were you there\?/ }), 1200);
    const sent = await op.getByText(/Test link: \S+\/r\/[0-9a-f]{16}/).first().innerText();
    const link = (sent.match(/https?:\/\/\S+\/r\/[0-9a-f]{16}/) ?? [""])[0];
    await call("showVillager", true, link);
    await vl.getByText(/Sunita Patil/).waitFor({ timeout: 15000 });
    await page.waitForTimeout(1500);
    await tap(vl.locator("button.bg-no"), 1500);
    await op.getByText(/Needs checking/).first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(6500); // the secretary's phone checks for replies every 5 seconds
  });

  // 8. Verify and tamper
  await scene(7, "VERIFY", "One changed word turns the seal red", async () => {
    await tap(op.getByRole("link", { name: /Check a seal/ }), 1500);
    await op.getByText(/Same/).first().waitFor({ timeout: 15000 });
    await page.waitForTimeout(1200);
    const area = op.locator("#copy");
    const original = await area.inputValue();
    await tap(area, 400);
    await area.fill(original.replace(/Ramgaon/, "Rampur"));
    await op.getByText(/Changed/).first().waitFor({ timeout: 10000 });
    await page.waitForTimeout(2500);
  });

  // 9. Close
  await scene(8, "TRY IT", "Gram Awaaz", async () => {
    await page.waitForTimeout(1500);
    await call("endCard");
  });
  await page.waitForTimeout(600);

  const videoPath = await page.video()!.path();
  await ctx.close();
  await browser.close();
  srv.stop();

  // Assemble: trim the lead-in, lay each narration clip at its scene start, encode to MP4.
  if (PRACTICE) {
    const practice = join(OUT, "gram-awaaz-practice.mp4");
    execFileSync("ffmpeg", ["-y", "-ss", trim.toFixed(2), "-i", videoPath, "-c:v", "libx264", "-preset", "medium", "-crf", "22", "-pix_fmt", "yuv420p", "-r", "30", "-an", practice], { stdio: "ignore" });
    console.log(`wrote ${practice}`);
    console.log("scene starts (s):", starts.map((x) => x.toFixed(1)).join(" "));
    return;
  }
  // Assemble: trim the lead-in, speed up scenes whose footage is much longer than
  // their voice-over (shown with a "FAST FORWARD" badge), lay each clip at its scene start.
  const rawDur = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", videoPath]).toString()) - trim;
  const segs: { a: number; b: number; f: number }[] = [];
  const newStarts: number[] = [];
  let outT = 0;
  for (let i = 0; i < total; i++) {
    const sStart = starts[i];
    const aEnd = Math.min(actionEnds[i], i + 1 < total ? starts[i + 1] : rawDur);
    const sEnd = i + 1 < total ? starts[i + 1] : rawDur;
    const need = seconds(i) + 0.9;
    const f = i > 0 && aEnd - sStart > need * 1.3 ? Math.min(4, (aEnd - sStart) / need) : 1;
    newStarts.push(outT);
    segs.push({ a: sStart, b: aEnd, f });
    outT += (aEnd - sStart) / f;
    if (sEnd > aEnd + 0.05) { segs.push({ a: aEnd, b: sEnd, f: 1 }); outT += sEnd - aEnd; }
  }
  const inputs: string[] = ["-ss", trim.toFixed(2), "-i", videoPath];
  let filter = "";
  let t0 = 0;
  const badges: string[] = [];
  segs.forEach((g, k) => {
    filter += `[0:v]trim=start=${g.a.toFixed(3)}:end=${g.b.toFixed(3)},setpts=(PTS-STARTPTS)/${g.f.toFixed(3)}[v${k}];`;
    const len = (g.b - g.a) / g.f;
    if (g.f >= 1.8) badges.push(`drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='FAST FORWARD ${Math.round(g.f)}x':x=w-tw-60:y=h-110:fontsize=40:fontcolor=white:box=1:boxcolor=black@0.65:boxborderw=16:enable='between(t,${t0.toFixed(2)},${(t0 + len).toFixed(2)})'`);
    t0 += len;
  });
  filter += segs.map((_, k) => `[v${k}]`).join("") + `concat=n=${segs.length}:v=1:a=0[vcat];`;
  filter += badges.length ? `[vcat]${badges.join(",")}[vout];` : `[vcat]null[vout];`;
  const mix: string[] = [];
  for (let i = 0; i < total; i++) {
    inputs.push("-i", join(AUDIO, `s${i + 1}.wav`));
    const ms = Math.max(0, Math.round((newStarts[i] + 0.3) * 1000));
    filter += `[${i + 1}:a]adelay=${ms}|${ms}[a${i}];`;
    mix.push(`[a${i}]`);
  }
  filter += `${mix.join("")}amix=inputs=${total}:normalize=0[aout]`;
  const mp4 = join(OUT, "gram-awaaz-demo.mp4");
  execFileSync("ffmpeg", ["-y", ...inputs, "-filter_complex", filter, "-map", "[vout]", "-map", "[aout]", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-r", "30", "-c:a", "aac", "-b:a", "160k", "-shortest", mp4], { stdio: "ignore" });
  const dur = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp4]).toString());
  writeFileSync(join(OUT, "scene-starts.json"), JSON.stringify({ trim, starts: newStarts, durationSeconds: dur }, null, 2));
  console.log(`wrote ${mp4} (${dur.toFixed(1)} s)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

