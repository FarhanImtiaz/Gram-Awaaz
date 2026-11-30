import "server-only";

// Sarvam AI: speech-to-text, translation, text-to-speech.
// Docs: https://docs.sarvam.ai  (auth header: api-subscription-key)
// With no SARVAM_API_KEY set, every call returns mock data so the app runs
// end to end in demo mode.

const BASE = "https://api.sarvam.ai";
const key = () => process.env.SARVAM_API_KEY ?? "";
export const sarvamMock = () => !key();

const MOCK_TURNS = [
  { transcript: "Main Sunita Patil, ward 3 se. Amchya ward madhe paanyachi taaki pahije, unhalyat paani nasta.", language: "mr-IN" },
  { transcript: "Naan Murugan, ward 2. Engalukku road vendum, mazhai kaalathil nadakka mudiyala.", language: "ta-IN" },
  { transcript: "Prastav: ward 3 mein paani ki tanki.", language: "hi-IN" },
  { transcript: "Main iska virodh karti hoon, naam mat likhiye. Pehle purani tanki theek karo.", language: "hi-IN" },
  { transcript: "Prastav: ward 2 mein sadak ki marammat.", language: "hi-IN" },
];
let mockIndex = 0;

export async function speechToText(audio: Blob, filename: string, languageCode = "unknown"): Promise<{ transcript: string; languageCode: string | null; mock: boolean }> {
  if (sarvamMock()) {
    const t = MOCK_TURNS[mockIndex++ % MOCK_TURNS.length];
    return { transcript: t.transcript, languageCode: t.language, mock: true };
  }
  const form = new FormData();
  form.append("file", audio, filename);
  form.append("model", process.env.SARVAM_STT_MODEL ?? "saaras:v4");
  form.append("mode", "transcribe");
  form.append("language_code", languageCode);
  const res = await fetch(`${BASE}/speech-to-text`, {
    method: "POST",
    signal: AbortSignal.timeout(30_000),
    headers: { "api-subscription-key": key() },
    body: form,
  });
  if (!res.ok) throw new Error(`Sarvam STT ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const j = (await res.json()) as { transcript?: string; language_code?: string | null };
  return { transcript: (j.transcript ?? "").trim(), languageCode: j.language_code ?? null, mock: false };
}

export async function translate(input: string, target: string, source = "auto"): Promise<string> {
  if (!input.trim()) return "";
  if (sarvamMock()) return mockTranslate(input, target);
  if (source !== "auto" && source === target) return input;
  const res = await fetch(`${BASE}/translate`, {
    method: "POST",
    signal: AbortSignal.timeout(15_000),
    headers: { "api-subscription-key": key(), "Content-Type": "application/json" },
    body: JSON.stringify({ input: input.slice(0, 1000), source_language_code: source, target_language_code: target }),
  });
  if (!res.ok) throw new Error(`Sarvam translate ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const j = (await res.json()) as { translated_text?: string };
  return j.translated_text ?? "";
}

/** Returns base64 WAV, or null in mock mode (the browser then speaks it). */
export async function textToSpeech(text: string, languageCode: string): Promise<string | null> {
  if (sarvamMock()) return null;
  const body = {
    text: text.slice(0, 2500),
    target_language_code: languageCode,
    model: process.env.SARVAM_TTS_MODEL ?? "bulbul:v3",
    speaker: process.env.SARVAM_TTS_SPEAKER ?? "shubh",
  };
  let res = await fetch(`${BASE}/text-to-speech`, {
    method: "POST",
    signal: AbortSignal.timeout(20_000),
    headers: { "api-subscription-key": key(), "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (res.status === 400 || res.status === 422) {
    // Some API versions name the field language_code instead.
    const { target_language_code, ...rest } = body;
    res = await fetch(`${BASE}/text-to-speech`, {
      method: "POST",
      signal: AbortSignal.timeout(20_000),
      headers: { "api-subscription-key": key(), "Content-Type": "application/json" },
      body: JSON.stringify({ ...rest, language_code: target_language_code }),
    });
  }
  if (!res.ok) throw new Error(`Sarvam TTS ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const j = (await res.json()) as { audios?: string[] };
  return (j.audios ?? []).join("") || null;
}

function mockTranslate(input: string, target: string): string {
  const known: Record<string, string> = {
    "Main Sunita Patil, ward 3 se. Amchya ward madhe paanyachi taaki pahije, unhalyat paani nasta.":
      "I am Sunita Patil from ward 3. Our ward needs a water tank; there is no water in summer.",
    "Naan Murugan, ward 2. Engalukku road vendum, mazhai kaalathil nadakka mudiyala.":
      "I am Murugan, ward 2. We need a road; we cannot walk in the rainy season.",
    "Main iska virodh karti hoon, naam mat likhiye. Pehle purani tanki theek karo.":
      "I object to this, don't write my name. Repair the old tank first.",
  };
  if (target === "en-IN" && known[input]) return known[input];
  return input;
}
