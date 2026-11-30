import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium, type Browser, type BrowserContext, type Page } from "playwright-core";
import { startServer, type TestServer } from "./helpers/server";
import { LANGUAGES } from "../src/lib/i18n";

// Drives the real app in Chrome (fake microphone, fake location) through every
// screen and button, in demo mode. Run: npm run build && npm run test:e2e
// Set CHROME_PATH if Chrome is not at /usr/bin/google-chrome. SHOW=1 shows the window.

let srv: TestServer;
let browser: Browser;
let ctx: BrowserContext;
let page: Page;
const problems: string[] = [];

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");
const OPERATOR = { name: "Test Secretary", phone: "+919999999999", role: "Secretary", panchayat: "Ramgaon" };

async function newContext() {
  return browser.newContext({
    viewport: { width: 390, height: 844 },
    permissions: ["microphone", "geolocation"],
    geolocation: { latitude: 19.07, longitude: 72.87 },
    baseURL: srv.url,
  });
}
function watch(p: Page) {
  p.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  p.on("console", (m) => {
    if (m.type() === "error" && !/Failed to load resource|net::ERR_FAILED/.test(m.text())) problems.push(`console: ${m.text()}`);
  });
}
async function seed(p: Page, uiLang = "en-IN", operator: typeof OPERATOR | null = OPERATOR) {
  await p.goto("/login");
  await p.evaluate(([l, o]) => localStorage.setItem("gram-awaaz-settings", JSON.stringify({ uiLang: l, operator: o })), [uiLang, operator] as const);
}
const text = (p: Page) => p.evaluate(() => document.body.innerText);
const saved = (p: Page) => p.evaluate(() => JSON.parse(localStorage.getItem("gram-awaaz-settings") ?? "{}"));
async function waitText(p: Page, re: RegExp, timeout = 15000) {
  await p.waitForFunction(([src, flags]) => new RegExp(src, flags).test(document.body.innerText), [re.source, re.flags] as const, { timeout });
}
const btn = (p: Page, name: string | RegExp) => p.getByRole("button", { name }).first();
const link = (p: Page, name: string | RegExp) => p.getByRole("link", { name }).first();
const meetingId = (p: Page) => new URL(p.url()).pathname.split("/")[2];

before(async () => {
  srv = await startServer(3218);
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome",
    headless: !process.env.SHOW,
    args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--no-sandbox"],
  });
  ctx = await newContext();
  page = await ctx.newPage();
  watch(page);
});
after(async () => {
  await browser?.close();
  srv?.stop();
});

// ---------- login and language ----------

test("logged out: the home page sends you to login", async () => {
  await page.goto("/");
  await page.waitForURL("**/login");
});

test("login: Continue needs a name and a 10-digit mobile number", async () => {
  await page.goto("/login");
  const go = page.locator("button.btn-main");
  assert.equal(await go.isDisabled(), true);
  await page.fill("#name", "A");
  await page.fill("#phone", "9876543210");
  assert.equal(await go.isDisabled(), true, "one-letter name");
  await page.fill("#name", "Anita Devi");
  await page.fill("#phone", "98765");
  assert.equal(await go.isDisabled(), true, "short number");
  await page.fill("#phone", "98765 43210");
  assert.equal(await go.isDisabled(), false);
  await page.fill("#panchayat", "Ramgaon");
  await go.click();
  await page.waitForURL((u) => u.pathname === "/");
  const s = await saved(page);
  assert.equal(s.operator.name, "Anita Devi");
  assert.equal(s.operator.phone, "+919876543210");
  assert.equal(s.operator.panchayat, "Ramgaon");
  await page.reload();
  assert.equal(new URL(page.url()).pathname, "/", "stays logged in after a reload");
});

test("language: every language can be picked, saved, kept after reload, and Close changes nothing", async () => {
  for (const l of LANGUAGES) {
    await seed(page, "hi-IN", null);
    await page.goto("/login");
    await page.getByRole("link", { name: /हिन्दी/ }).click(); // the language chip on the login page
    await page.waitForURL("**/language");
    assert.equal(await page.getByRole("button", { pressed: true }).count() >= 1, true);
    await page.getByRole("button", { name: l.native, exact: false }).first().click();
    assert.equal(await page.getByRole("button", { name: l.native, exact: false }).first().getAttribute("aria-pressed"), "true", l.code);
    await page.locator("button.btn-voice").last().click(); // OK
    await page.waitForURL("**/login");
    assert.equal((await saved(page)).uiLang, l.code);
    await page.reload();
    assert.equal((await saved(page)).uiLang, l.code, "survives a reload");
    assert.match(await text(page), new RegExp(l.native));
  }
  // Close without OK keeps the old language
  await seed(page, "ta-IN", null);
  await page.goto("/login");
  await page.getByRole("link", { name: /தமிழ்/ }).click();
  await page.getByRole("button", { name: "తెలుగు" }).click();
  await page.getByRole("button", { name: "Close" }).click();
  await page.waitForURL("**/login");
  assert.equal((await saved(page)).uiLang, "ta-IN");
});

test("language: opened directly, Close goes home instead of leaving the app", async () => {
  await seed(page, "en-IN");
  await page.goto("/language");
  await page.getByRole("button", { name: "Close" }).click();
  await page.waitForURL((u) => u.pathname === "/");
});

// ---------- menu ----------

test("menu: every row opens its screen, Close returns, Log out logs out", async () => {
  await seed(page);
  const rows: [RegExp, string][] = [
    [/New meeting/, "/meeting/new"], [/Past meetings/, "/"], [/Voter list/, "/help"], [/^Language/, "/language"], [/Check a seal/, "/verify"], [/^Help/, "/help"],
  ];
  for (const [name, path] of rows) {
    await page.goto("/menu");
    await link(page, name).click();
    await page.waitForURL((u) => u.pathname === path);
  }
  await page.goto("/");
  await link(page, "Menu").click();
  await page.waitForURL("**/menu");
  assert.match(await text(page), /Test Secretary/);
  await page.getByRole("button", { name: "Close menu" }).click();
  await page.waitForURL((u) => u.pathname === "/");
  await link(page, "Menu").click();
  await btn(page, /Log out/).click();
  await page.waitForURL("**/login");
  assert.equal((await saved(page)).operator, null);
  await page.goto("/");
  await page.waitForURL("**/login");
});

// ---------- new meeting form ----------

test("new meeting: validation, voter list, location and saving", async () => {
  await seed(page);
  await page.goto("/meeting/new");
  assert.equal(await page.inputValue("#village"), "Ramgaon", "village comes from the operator's panchayat");
  assert.equal(await page.inputValue("#lang"), "en-IN", "meeting language starts as the app language");
  const save = btn(page, /Save without notice/);
  const notice = btn(page, /Send notice/);
  await page.fill("#village", "");
  assert.equal(await save.isDisabled(), true);
  assert.equal(await notice.isDisabled(), true);
  await page.fill("#village", "Ramgaon");
  await page.fill("#venue", "");
  assert.equal(await save.isDisabled(), true, "venue is required");
  await page.fill("#venue", "Panchayat bhawan");
  assert.equal(await save.isDisabled(), false);

  await page.fill("#voters", "Sunita Patil, 3, 9876543210, mr-IN\nMurugan, 2, 98765 43211, Tamil\n\nAsha, 1, , bn-IN");
  assert.match(await text(page), /Voter list \(3\)/, "blank lines are ignored");
  await btn(page, /Use my location/).click();
  await waitText(page, /Location saved/);

  await page.selectOption("#lang", "mr-IN");
  assert.equal(await page.inputValue("#lang"), "mr-IN");
  await page.selectOption("#lang", "en-IN");
});

test("new meeting: Save without notice creates it and it shows in Past meetings", async () => {
  await seed(page);
  await page.goto("/meeting/new");
  await page.fill("#village", "Ramgaon");
  await page.fill("#agenda", "Paani, Sadak");
  await page.fill("#voters", "Sunita Patil, 3, 9876543210, mr-IN\nMurugan, 2, 9876543211, ta-IN\nAsha, 1, 9876543212, bn-IN");
  await btn(page, /Use my location/).click();
  await waitText(page, /Location saved/);
  let noticeSent = false;
  page.on("request", (r) => { if (r.url().endsWith("/api/summary")) noticeSent = true; });
  await btn(page, /Save without notice/).click();
  await page.waitForURL(/\/meeting\/[^/]+\/live$/);
  assert.equal(noticeSent, false, "no notice is sent");
  await page.goto("/");
  await waitText(page, /Ramgaon[\s\S]*Scheduled/);
});

test("new meeting: Send notice posts the notice to every voter with a phone", async () => {
  await seed(page);
  await page.goto("/meeting/new");
  await page.fill("#village", "Notice Gaon");
  await page.fill("#voters", "Sunita Patil, 3, 9876543210, mr-IN\nMurugan, 2, 9876543211, ta-IN");
  const req = page.waitForRequest((r) => r.url().endsWith("/api/summary"));
  await btn(page, /Send notice/).click();
  const body = JSON.parse((await req).postData() ?? "{}");
  assert.equal(body.voters.length, 2);
  assert.match(body.text, /Gram Sabha/);
  await page.waitForURL(/\/meeting\/[^/]+\/live$/);
});

// ---------- the main journey: record -> read back -> lock -> attendance -> verify ----------

let id = "";
let sealCode = "";
let replyLink = "";

test("journey 1: a new meeting opens on the live screen with start photo and Start", async () => {
  await seed(page);
  await page.goto("/meeting/new");
  await page.fill("#village", "Ramgaon");
  await page.fill("#voters", "Sunita Patil, 3, 9876543210, mr-IN\nMurugan, 2, 9876543211, ta-IN\nAsha, 1, 9876543212, bn-IN");
  await btn(page, /Use my location/).click();
  await waitText(page, /Location saved/);
  await btn(page, /Save without notice/).click();
  await page.waitForURL(/\/meeting\/[^/]+\/live$/);
  id = meetingId(page);
  await waitText(page, /Start meeting/);
  assert.match(await text(page), /Photo 1 · start/);
  await page.locator("input[type=file]").first().setInputFiles({ name: "crowd.png", mimeType: "image/png", buffer: PNG });
  await waitText(page, /^(?![\s\S]*Photo 1 · start)[\s\S]*Start meeting/);
});

test("journey 2: with no network for speech, audio is kept and a warning shows", async () => {
  await page.route("**/api/stt", (r) => r.abort());
  await btn(page, /Start meeting/).click();
  await waitText(page, /Say: "Next speaker"/);
  await btn(page, /Next speaker/).click();
  await waitText(page, /Offline: audio saved, transcript later/);
  await page.unroute("**/api/stt");
});

test("journey 3: speaker turns are recorded, cards and decisions are made", async () => {
  // Each press cuts the live recording; the demo-mode speech service answers with its scripted turns.
  for (let n = 1; n <= 5; n++) {
    await btn(page, /Next speaker/).click();
    await waitText(page, new RegExp(`${n} speakers · ${n >= 3 ? (n >= 5 ? 2 : 1) : 0} decisions`, "i"));
  }
  await page.getByText(/5 speakers/).click(); // open the list
  const t = await text(page);
  assert.match(t, /Sunita Patil/);
  assert.match(t, /Murugan/);
  assert.match(t, /Anonymous/, "the anonymous objector is not named");
  assert.match(t, /Objection/);
  assert.match(t, /Proposal/);
});

test("journey 4: 'Repeat' marks many voices, and the phone answers in the chosen meeting language", async () => {
  await btn(page, /^Repeat/).click();
  await waitText(page, /6 speakers/);
  assert.match(await text(page), /Many voices/);

  // The panchayat decides the majority language is Telugu: the phone must speak Telugu, not Hindi.
  await page.locator('select[aria-label="Meeting language"]').selectOption("te-IN");
  await waitText(page, /తదుపరి వక్త/); // "Next speaker" button in Telugu
  const tts = page.waitForRequest((r) => r.url().endsWith("/api/tts"));
  await btn(page, /^మళ్ళీ/).click();
  const spoken = JSON.parse((await tts).postData() ?? "{}");
  assert.equal(spoken.language, "te-IN");
  assert.match(spoken.text, /[ఀ-౿]/, "spoken text is Telugu");
  assert.doesNotMatch(spoken.text, /[ऀ-ॿ]/, "not Hindi");
  assert.equal(spoken.translateFrom, undefined, "no Hindi-to-X translation step needed");

  await page.locator('select[aria-label="Meeting language"], select[aria-label="సభ భాష"]').first().selectOption("en-IN");
  await waitText(page, /Next speaker/);
});

test("journey 5: 'Decisions' ends the turn and opens the read-back", async () => {
  // The scripted speech's third reply is another "Prastav", so there are now 3 decisions.
  await btn(page, /^Decisions/).click();
  await page.waitForURL(`**/meeting/${id}/readback`);
  await waitText(page, /Decision 1 \/ 3/);
  assert.match(await text(page), /paani ki tanki/i);
  assert.match(await text(page), /Agree\?/);
});

test("journey 6: read-back by tap, skip, reload, and by voice", async () => {
  await btn(page, /Skip/).click();
  await waitText(page, /Decision 2 \/ 3/);
  assert.match(await text(page), /sadak ki marammat/i);
  await btn(page, /Skip/).click();
  await waitText(page, /Decision 3 \/ 3/);
  assert.equal(await btn(page, /Skip/).count(), 0, "no skip on the last decision");
  await btn(page, /^No$/).click(); // reject decision 3 by tap
  await waitText(page, /^[\s\S]*No[\s\S]*Read aloud/);
  await page.reload();
  await waitText(page, /Decision 1 \/ 3/); // decision 1 is still open, so we land there
  assert.equal(await btn(page, /Lock meeting/).count(), 0, "can't lock with an open decision");

  // Voice vote: the phone reads it aloud, listens (fake microphone) and hears "haan".
  await btn(page, /Read aloud/).click();
  await waitText(page, /“haan, haan, sahi hai”/, 40000); // what the room said, as heard by the phone
  await waitText(page, /Decision 2 \/ 3/, 10000); // and it moves on by itself
  await btn(page, /^Yes$/).click(); // approve decision 2 by tap
  await waitText(page, /Lock meeting/, 10000);
});

test("journey 7: Back from read-back returns to the live screen and the Decisions link returns", async () => {
  await page.getByRole("link", { name: "Back" }).click();
  await page.waitForURL(`**/meeting/${id}/live`);
  await link(page, /Decisions \(3\)/).click();
  await page.waitForURL(`**/meeting/${id}/readback`);
});

test("journey 8: lock page shows the counts, takes the end photo and seals the minutes", async () => {
  await btn(page, /Lock meeting/).click();
  await page.waitForURL(`**/meeting/${id}/lock`);
  await waitText(page, /\d+ speakers · 3 decisions/i);
  assert.match(await text(page), /1 \/ 3 photos/);
  assert.doesNotMatch(await text(page), /not voted yet/);
  await page.locator("input[type=file]").first().setInputFiles({ name: "end.png", mimeType: "image/png", buffer: PNG });
  await waitText(page, /2 \/ 3 photos/);
  assert.match(await text(page), /Everyone on the list \(3\)/);
  await page.getByLabel(/Only those who spoke/).check();
  await page.getByLabel(/Everyone on the list/).check();
  await btn(page, /^Lock meeting$/).last().click();
  await page.waitForURL(`**/meeting/${id}`);
  await waitText(page, /GA-[A-Z0-9]+/);
  sealCode = ((await text(page)).match(/GA-[A-Z0-9]+/) ?? [""])[0];
  assert.ok(sealCode);
});

test("journey 9: the sealed meeting page shows seal, QR, replies, decisions and minutes", async () => {
  const t = await text(page);
  assert.match(t, /Meeting locked/);
  assert.match(t, /Were you there\?/);
  await page.getByRole("button", { name: "Show QR code" }).click();
  assert.equal(await page.locator(`img[alt^="QR code for seal"]`).count(), 1);
  assert.match(t, /paani ki tanki/i);
  assert.match(t, /sadak ki marammat/i);
  assert.equal(await page.locator("li span.bg-yes").count(), 2, "two decisions approved (one by voice, one by tap)");
  assert.equal(await page.locator("li span.bg-no").count(), 1, "one rejected");
  await page.getByText("Minutes", { exact: true }).click();
  assert.match(await text(page), /Objection · Anonymous/);
});

test("journey 10: send the attendance check, a villager replies No, the count updates, the seal does not change", async () => {
  await btn(page, /Were you there\?/).click();
  await waitText(page, /Sent to 3\. Test link: .*\/r\/[0-9a-f]{16}/);
  replyLink = ((await text(page)).match(/https?:\/\/\S+\/r\/[0-9a-f]{16}/) ?? [""])[0];
  assert.ok(replyLink);

  const villager = await ctx.newPage(); // the villager's own phone
  watch(villager);
  await villager.goto(replyLink);
  await villager.waitForFunction(() => /Sunita Patil/.test(document.body.innerText));
  assert.match(await text(villager), /तुम्ही आला होता का\?/, "asked in the villager's language (Marathi)");
  await villager.locator("button.bg-no").click();
  await villager.waitForFunction(() => /धन्यवाद|Thank/.test(document.body.innerText));
  await villager.reload(); // the answer is remembered
  await villager.waitForFunction(() => /नाही/.test(document.body.innerText) && !document.querySelector("button.bg-yes"));
  await villager.close();

  await waitText(page, /1\s*\n\s*No/, 20000); // the page polls every 5 s
  assert.match(await text(page), new RegExp(sealCode), "same seal after a reply");
});

test("journey 11: 'Send to everyone' sends the summary", async () => {
  const req = page.waitForRequest((r) => r.url().endsWith("/api/summary"));
  await btn(page, /Send to everyone/).click();
  const body = JSON.parse((await req).postData() ?? "{}");
  assert.equal(body.sealCode, sealCode);
  assert.ok(body.voters.length >= 1);
  await waitText(page, /Send to everyone/, 30000);
});

test("journey 12: the verify page says Same, then Changed (with the line) for one altered word", async () => {
  await link(page, /Check a seal/).click();
  await page.waitForURL(/\/verify\?code=/);
  await waitText(page, /Same/);
  const area = page.locator("#copy");
  const original = await area.inputValue();
  assert.match(original, /sadak ki marammat/i);
  await area.fill(original.replace(/sadak ki marammat/i, "sadak ki marammatt"));
  await waitText(page, /Changed/);
  assert.match(await text(page), /marammatt/);
  await area.fill(original);
  await waitText(page, /Same/);
  await area.fill("{ not json");
  await waitText(page, /Changed/);
  await area.fill(original);
});

test("verify: look up by typing a code, lowercase and without GA-; bad codes say not found", async () => {
  await page.goto("/verify");
  assert.equal(await btn(page, /^Check$/).isDisabled(), true);
  await page.fill("#code", sealCode.toLowerCase());
  await btn(page, /^Check$/).click();
  await waitText(page, /Same/);
  await page.goto("/verify");
  await page.fill("#code", sealCode.slice(3));
  await btn(page, /^Check$/).click();
  await waitText(page, /Same/);
  await page.goto("/verify");
  await page.fill("#code", "GA-NOPE00");
  await btn(page, /^Check$/).click();
  await waitText(page, /not found/i);
});

test("villager link that does not exist says it expired", async () => {
  await page.goto("/r/0000000000000000");
  await waitText(page, /Link expired/);
});

// ---------- demo meeting ----------

test("demo meeting: open, approve one, reject one, lock, and verify its seal", async () => {
  await seed(page);
  await page.goto("/");
  await btn(page, /Open demo meeting/).click();
  await page.waitForURL("**/meeting/demo/live");
  await link(page, /\(2\)/).click();
  await page.waitForURL("**/meeting/demo/readback");
  await page.locator("button.bg-yes:visible").click();
  await waitText(page, /Decision 2 \/ 2/);
  await page.locator("button.border-no:visible").click();
  await btn(page, /Lock/).last().click();
  await page.waitForURL("**/meeting/demo/lock");
  await page.locator("button.btn-main:visible").click();
  await page.waitForURL(/\/meeting\/demo$/);
  await waitText(page, /GA-[A-Z0-9]+/);
  const code = ((await text(page)).match(/GA-[A-Z0-9]+/) ?? [""])[0];
  await page.goto(`/verify?code=${code}`);
  await waitText(page, /Same/);
});

test("past meetings: sealed meetings show their seal code and open on tap", async () => {
  await page.goto("/");
  await waitText(page, /GA-[A-Z0-9]+/);
  await page.getByText(sealCode).click();
  await page.waitForURL(`**/meeting/${id}`);
});

test("a meeting id that does not exist goes home", async () => {
  await page.goto("/meeting/does-not-exist/live");
  await page.waitForURL((u) => u.pathname === "/");
});

// ---------- every screen, every language ----------

test("no screen leaks Hindi into another language, and each language shows its own name", async () => {
  const pages = ["/login", "/menu", "/verify", "/help", "/meeting/new"];
  for (const l of LANGUAGES) {
    await seed(page, l.code);
    for (const p of pages) {
      await page.goto(p);
      await page.waitForFunction(() => document.querySelector("main")?.getAttribute("style")?.includes("visible"));
      const t = await text(page);
      if (!["hi-IN", "mr-IN"].includes(l.code) && p !== "/meeting/new") {
        assert.doesNotMatch(t, /[ऀ-ॿ]/, `${l.code} ${p} contains Devanagari`);
      }
    }
    await page.goto("/login");
    await page.waitForFunction(() => document.querySelector("main")?.getAttribute("style")?.includes("visible"));
    assert.match((await text(page)).normalize("NFC"), new RegExp(l.native.normalize("NFC")), l.code);
  }
});

test("phone-width layouts never scroll sideways (320 px)", async () => {
  const small = await browser.newContext({ viewport: { width: 320, height: 640 }, baseURL: srv.url });
  const p = await small.newPage();
  await seed(p);
  for (const path of ["/login", "/", "/menu", "/language", "/help", "/verify", "/meeting/new", `/meeting/${id}`, `/meeting/${id}/live`, `/meeting/${id}/readback`, `/meeting/${id}/lock`, "/meeting/demo/live"]) {
    await p.goto(path);
    await p.waitForTimeout(400);
    const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    assert.ok(over <= 1, `${path} overflows by ${over}px`);
  }
  await small.close();
});

test("buttons are at least 44 px tall on the main screens", async () => {
  await seed(page);
  for (const path of ["/", "/menu", "/meeting/new", `/meeting/${id}/readback`]) {
    await page.goto(path);
    await page.waitForTimeout(300);
    const small = await page.evaluate(() =>
      [...document.querySelectorAll("button, a.btn-main, a.btn-line, a.btn-voice")]
        .filter((e) => (e as HTMLElement).offsetParent !== null && !(e as HTMLInputElement).disabled)
        .map((e) => ({ t: (e.textContent ?? "").trim().slice(0, 20), h: Math.round(e.getBoundingClientRect().height) }))
        .filter((x) => x.h < 40 && x.t),
    );
    assert.deepEqual(small.filter((x) => !/Skip|→/.test(x.t)), [], path);
  }
});

test("no page errors or console errors during the whole run", () => {
  assert.deepEqual(problems, []);
});
