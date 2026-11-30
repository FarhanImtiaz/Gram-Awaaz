import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startServer, type TestServer } from "./helpers/server";
import { canonicalJson, sha256Hex, shortCode } from "../src/lib/seal";

// Every API route, in demo mode, with good and bad input.
// Run: npm run build && npm run test:api

let srv: TestServer;
before(async () => { srv = await startServer(3217); });
after(() => srv?.stop());

const post = (path: string, body: unknown) =>
  fetch(srv.url + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
const audio = () => new Blob([new Uint8Array(2000)], { type: "audio/webm" });
const form = (fields: Record<string, string | Blob>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) {
    if (typeof v === "string") f.append(k, v);
    else f.append(k, v, "x.webm");
  }
  return f;
};

// ---------- status ----------

test("status: all services run as demo mocks with no keys", async () => {
  const s = await (await fetch(srv.url + "/api/status")).json();
  assert.deepEqual(s, { sarvam: "mock", llm: "mock", twilio: "mock", store: "memory" });
});

// ---------- card (speaker turn -> structured card) ----------

test("card: name, ward and a proposal are read from the turn", async () => {
  const r = await post("/api/card", { transcript: "Main Sunita Patil, ward 3 se. Prastav: nayi paani ki tanki.", language: "hi-IN", meetingLanguage: "hi-IN" });
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.card.speaker_name, "Sunita Patil");
  assert.equal(j.card.ward, "3");
  assert.equal(j.card.is_proposal, true);
  assert.match(j.card.proposal_text, /paani ki tanki/i);
});

test("card: an objection is not a proposal", async () => {
  const j = await (await post("/api/card", { transcript: "Main Rekha, ward 2. Is prastav par virodh hai.", language: "hi-IN", meetingLanguage: "hi-IN" })).json();
  assert.equal(j.card.is_proposal, false);
  assert.equal(j.card.is_objection, true);
});

test("card: anonymous speaker is not named", async () => {
  const j = await (await post("/api/card", { transcript: "Main iska virodh karti hoon, naam mat likhiye. Pehle purani tanki theek karo.", language: "hi-IN", meetingLanguage: "hi-IN" })).json();
  assert.equal(j.card.anonymous, true);
  assert.equal(j.card.speaker_name, null);
});

test("card: a turn with no name asks for none and keeps the text", async () => {
  const j = await (await post("/api/card", { transcript: "Paani ki dikkat hai.", language: "hi-IN", meetingLanguage: "hi-IN" })).json();
  assert.equal(j.card.speaker_name, null);
  assert.ok(j.translation.length > 0);
});

test("card: other-language meeting still returns a translation field", async () => {
  const j = await (await post("/api/card", { transcript: "Naan Murugan, ward 2.", language: "ta-IN", meetingLanguage: "hi-IN" })).json();
  assert.equal(typeof j.translation, "string");
  assert.equal(typeof j.english, "string");
});

test("card: bad body fails cleanly", async () => {
  const r = await fetch(srv.url + "/api/card", { method: "POST", body: "not json" });
  assert.equal(r.status, 502);
  assert.ok((await r.json()).error);
});

// ---------- stt ----------

test("stt: audio chunk gives a transcript, language and intent", async () => {
  const r = await fetch(srv.url + "/api/stt", { method: "POST", body: form({ file: audio(), language: "unknown" }) });
  assert.equal(r.status, 200);
  const j = await r.json();
  assert.equal(j.mock, true);
  assert.ok(j.transcript.length > 0);
  assert.ok(["none", "start", "next_speaker", "repeat", "read_back", "lock"].includes(j.intent));
});

test("stt: missing file is a 400", async () => {
  const r = await fetch(srv.url + "/api/stt", { method: "POST", body: form({ language: "hi-IN" }) });
  assert.equal(r.status, 400);
});

// ---------- vote ----------

const VOTES: [string, string][] = [
  ["haan", "yes"], ["haan, sahi hai", "yes"], ["हाँ", "yes"], ["हो", "yes"], ["ஆமாம்", "yes"], ["avunu", "yes"], ["yes", "yes"],
  ["nahi", "no"], ["नहीं", "no"], ["नाही", "no"], ["இல்லை", "no"], ["no", "no"], ["nahi aaya", "no"],
  ["pata nahi", "unclear"], ["", "unclear"], ["shayad", "unclear"], ["haan nahi", "unclear"],
];
for (const [text, want] of VOTES) {
  test(`vote: "${text}" -> ${want}`, async () => {
    const r = await fetch(srv.url + "/api/vote", { method: "POST", body: form({ text: text || " " }) });
    assert.equal(r.status, 200);
    assert.equal((await r.json()).answer, want);
  });
}

test("vote: spoken clip is classified (demo mode hears 'haan')", async () => {
  const j = await (await fetch(srv.url + "/api/vote", { method: "POST", body: form({ file: audio() }) })).json();
  assert.equal(j.answer, "yes");
  assert.match(j.transcript, /haan/);
});

test("vote: nothing sent is a 400", async () => {
  const r = await fetch(srv.url + "/api/vote", { method: "POST", body: new FormData() });
  assert.equal(r.status, 400);
});

// ---------- minutes ----------

test("minutes: summary, demands, objections and unclear parts", async () => {
  const input = {
    turns: [
      { speaker: "Sunita", ward: "3", text: "Need a water tank", objection: false, anonymous: false, proposal: false, crosstalk: false, at: "t1" },
      { speaker: null, ward: null, text: "I object", objection: true, anonymous: true, proposal: false, crosstalk: false, at: "t2" },
      { speaker: null, ward: null, text: "[many voices]", objection: false, anonymous: false, proposal: false, crosstalk: true, at: "t3" },
    ],
    decisions: [{ text: "Build tank", proposer: "Chair", result: "approved" }, { text: "Tar the road", proposer: "Chair", result: "rejected" }],
    gaps: [],
  };
  const j = await (await post("/api/minutes", { input, meetingLanguage: "hi-IN" })).json();
  assert.match(j.summary_60s, /prastav 1/);
  assert.equal(j.demands.length, 1);
  assert.equal(j.demands[0].by, "Sunita");
  assert.equal(j.objections[0].by, "Anonymous");
  assert.equal(j.unclear.length, 1);
});

test("minutes: a meeting with nothing in it still works", async () => {
  const r = await post("/api/minutes", { input: { turns: [], decisions: [], gaps: [] }, meetingLanguage: "en-IN" });
  assert.equal(r.status, 200);
  assert.deepEqual((await r.json()).demands, []);
});

test("minutes: bad body is a 502", async () => {
  assert.equal((await post("/api/minutes", {})).status, 502);
});

// ---------- seal ----------

test("seal: store, look up, same payload is idempotent, changed payload gets a new code", async () => {
  const payload = JSON.stringify({ village: "Ramgaon", decisions: [{ text: "Tank", result: "approved" }] });
  const a = await (await post("/api/seal", { payload, meetingId: "m1" })).json();
  const canonical = canonicalJson(JSON.parse(payload));
  assert.equal(a.hash, await sha256Hex(canonical));
  assert.equal(a.code, shortCode(a.hash));
  assert.match(a.code, /^GA-/);

  const again = await (await post("/api/seal", { payload, meetingId: "m1" })).json();
  assert.deepEqual(again, a);

  const row = await (await fetch(`${srv.url}/api/seal?code=${a.code}`)).json();
  assert.equal(row.hash, a.hash);
  assert.equal(row.payload, canonical);

  const lower = await fetch(`${srv.url}/api/seal?code=${a.code.toLowerCase()}`);
  assert.equal(lower.status, 200);
  const noPrefix = await fetch(`${srv.url}/api/seal?code=${a.code.slice(3)}`);
  assert.equal(noPrefix.status, 200);

  const other = await (await post("/api/seal", { payload: payload.replace("Tank", "Tanks"), meetingId: "m1" })).json();
  assert.notEqual(other.code, a.code);
});

test("seal: key order does not change the code", async () => {
  const a = await (await post("/api/seal", { payload: '{"a":1,"b":2}', meetingId: "m" })).json();
  const b = await (await post("/api/seal", { payload: '{"b":2,"a":1}', meetingId: "m" })).json();
  assert.equal(a.code, b.code);
});

test("seal: unknown code is 404, missing code is 400, bad payload is 500", async () => {
  assert.equal((await fetch(srv.url + "/api/seal?code=GA-ZZZZZZ")).status, 404);
  assert.equal((await fetch(srv.url + "/api/seal")).status, 400);
  assert.equal((await post("/api/seal", { payload: "not json", meetingId: "m" })).status, 500);
});

// ---------- tts / summary / sync ----------

test("tts: demo mode returns the text and no audio (the browser speaks it)", async () => {
  const j = await (await post("/api/tts", { text: "Namaste", language: "hi-IN" })).json();
  assert.equal(j.text, "Namaste");
  assert.equal(j.audio, null);
});

test("tts: translateFrom is accepted", async () => {
  const r = await post("/api/tts", { text: "Namaste", language: "te-IN", translateFrom: "hi-IN" });
  assert.equal(r.status, 200);
});

test("tts: bad body is a 502", async () => {
  const r = await fetch(srv.url + "/api/tts", { method: "POST", body: "nope" });
  assert.equal(r.status, 502);
});

test("summary: one result per voter, in demo mode", async () => {
  const j = await (await post("/api/summary", {
    voters: [{ phone: "+919876543210", language: "mr-IN" }, { phone: "+919876543211", language: "ta-IN" }],
    text: "Tank approved", sourceLanguage: "hi-IN", sealCode: "GA-TEST",
  })).json();
  assert.equal(j.results.length, 2);
  assert.ok(j.results.every((x: { phone: string }) => x.phone.startsWith("+91")));
});

test("summary: no voters is fine, bad body is 502", async () => {
  assert.deepEqual(await (await post("/api/summary", { voters: [], text: "x", sourceLanguage: "hi-IN", sealCode: "S" })).json(), { results: [] });
  assert.equal((await post("/api/summary", {})).status, 502);
});

test("sync: backs up a meeting; a request without one fails", async () => {
  assert.equal((await post("/api/sync", { meeting: { id: "m-sync", village: "X" } })).status, 200);
  assert.equal((await post("/api/sync", {})).status, 500);
});

// ---------- attendance check: send -> reply (tap, voice, WhatsApp) -> status ----------

test("attendance: send, one-tap reply, voice reply, status and errors", async () => {
  const rows = [
    { voterId: "v1", name: "Sunita Patil", phone: "+919876543210", language: "mr-IN" },
    { voterId: "v2", name: "Murugan", phone: "+919876543211", language: "ta-IN" },
    { voterId: "v3", name: "Asha", phone: "+919876543212", language: "bn-IN" },
  ];
  const sent = await (await post("/api/attendance/send", { meetingId: "m-att", rows, baseUrl: "http://x" })).json();
  assert.equal(sent.results.length, 3);
  const [t1, t2, t3] = sent.results.map((r: { token: string }) => r.token);
  assert.ok(t1 && t2 && t3 && new Set([t1, t2, t3]).size === 3);

  // everyone starts silent
  let st = await (await fetch(`${srv.url}/api/attendance/status?meetingId=m-att`)).json();
  assert.equal(st.rows.length, 3);
  assert.ok(st.rows.every((r: { reply: string }) => r.reply === "none"));

  // the one-tap page loads the right person and language
  const info = await (await fetch(`${srv.url}/api/attendance/reply?token=${t1}`)).json();
  assert.equal(info.name, "Sunita Patil");
  assert.equal(info.language, "mr-IN");

  // tap "no"
  const tapped = await (await fetch(srv.url + "/api/attendance/reply", { method: "POST", body: form({ token: t1, answer: "no" }) })).json();
  assert.equal(tapped.answer, "no");
  // spoken reply (demo mode hears "nahi, main nahi aaya")
  const spoken = await (await fetch(srv.url + "/api/attendance/reply", { method: "POST", body: form({ token: t2, file: audio() }) })).json();
  assert.equal(spoken.answer, "no");
  // a tap "yes"
  assert.equal((await (await fetch(srv.url + "/api/attendance/reply", { method: "POST", body: form({ token: t3, answer: "yes" }) })).json()).answer, "yes");
  // neither answer nor audio is "unclear" and records nothing
  const unclear = await (await fetch(srv.url + "/api/attendance/reply", { method: "POST", body: form({ token: t3 }) })).json();
  assert.equal(unclear.answer, "unclear");

  st = await (await fetch(`${srv.url}/api/attendance/status?meetingId=m-att`)).json();
  const by = Object.fromEntries(st.rows.map((r: { voterId: string; reply: string }) => [r.voterId, r.reply]));
  assert.deepEqual(by, { v1: "no", v2: "no", v3: "yes" });

  // errors
  assert.equal((await fetch(`${srv.url}/api/attendance/reply?token=nope`)).status, 404);
  assert.equal((await fetch(srv.url + "/api/attendance/reply", { method: "POST", body: form({ token: "nope", answer: "yes" }) })).status, 404);
  assert.equal((await fetch(`${srv.url}/api/attendance/status`)).status, 400);
  assert.deepEqual((await (await fetch(`${srv.url}/api/attendance/status?meetingId=none-such`)).json()).rows, []);
});

test("attendance: a WhatsApp text reply is matched to the person by phone number", async () => {
  const sent = await (await post("/api/attendance/send", {
    meetingId: "m-wa", baseUrl: "http://x",
    rows: [{ voterId: "w1", name: "Kisan", phone: "+919800000001", language: "hi-IN" }, { voterId: "w2", name: "Lata", phone: "+919800000002", language: "hi-IN" }],
  })).json();
  assert.equal(sent.results.length, 2);

  const hook = (from: string, body: string) =>
    fetch(srv.url + "/api/attendance/webhook", { method: "POST", body: form({ From: `whatsapp:${from}`, Body: body, NumMedia: "0" }) });

  const r1 = await hook("+919800000001", "nahi, main nahi aaya tha");
  assert.equal(r1.headers.get("content-type"), "text/xml");
  assert.match(await r1.text(), /<Message>Dhanyavaad\.<\/Message>/);
  // an unclear reply gets a re-ask and records nothing
  assert.match(await (await hook("+919800000002", "shayad")).text(), /Haan ya nahi boliye/);
  // a stranger is ignored politely
  assert.equal((await hook("+910000000000", "haan")).status, 200);

  const st = await (await fetch(`${srv.url}/api/attendance/status?meetingId=m-wa`)).json();
  const by = Object.fromEntries(st.rows.map((r: { voterId: string; reply: string }) => [r.voterId, r.reply]));
  assert.deepEqual(by, { w1: "no", w2: "none" });
});

test("attendance: a bad send request is a 502", async () => {
  assert.equal((await post("/api/attendance/send", {})).status, 502);
});

// ---------- pages ----------

for (const path of ["/", "/login", "/language", "/menu", "/help", "/verify", "/meeting/new"]) {
  test(`page ${path} loads`, async () => {
    const r = await fetch(srv.url + path);
    assert.equal(r.status, 200);
    assert.match(r.headers.get("content-type") ?? "", /html/);
  });
}

test("unknown page is a 404", async () => {
  assert.equal((await fetch(srv.url + "/no-such-page")).status, 404);
});

test("the server never leaks a secret key name or value to the browser", async () => {
  const html = await (await fetch(srv.url + "/login")).text();
  assert.doesNotMatch(html, /api-subscription-key|SARVAM_API_KEY|GEMINI_API_KEY|SERVICE_ROLE/);
});
