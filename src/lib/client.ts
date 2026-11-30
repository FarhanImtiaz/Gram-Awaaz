"use client";

import type { Intent, YesNo } from "./commands";
import type { LangCode } from "./types";

// Thin wrappers around the API routes, used by the screens.

async function json<T>(res: Response): Promise<T> {
  const body = await res.json();
  if (!res.ok) throw new Error(body?.error ?? `HTTP ${res.status}`);
  return body as T;
}

export async function stt(chunk: Blob, language = "unknown") {
  const form = new FormData();
  form.append("file", chunk, "chunk.webm");
  form.append("language", language);
  return json<{ transcript: string; languageCode: string | null; intent: Intent; mock: boolean }>(
    await fetch("/api/stt", { method: "POST", body: form }),
  );
}

export async function card(transcript: string, language: string | null, meetingLanguage: LangCode) {
  return json<{
    card: { speaker_name: string | null; ward: string | null; is_objection: boolean; anonymous: boolean; is_proposal: boolean; proposal_text: string | null; summary: string | null };
    translation: string;
    english: string;
  }>(await fetch("/api/card", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ transcript, language, meetingLanguage }) }));
}

export async function vote(audio: Blob | null, text?: string) {
  const form = new FormData();
  if (audio) form.append("file", audio, "vote.webm");
  if (text) form.append("text", text);
  return json<{ transcript: string; answer: YesNo }>(await fetch("/api/vote", { method: "POST", body: form }));
}

export async function minutes(input: unknown, meetingLanguage: LangCode) {
  return json<{ summary_60s: string; demands: { by: string; ward: string | null; text: string }[]; objections: { by: string; text: string }[]; unclear: { at: string; note: string }[] }>(
    await fetch("/api/minutes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ input, meetingLanguage }) }),
  );
}

export async function storeSeal(payload: string, meetingId: string) {
  return json<{ code: string; hash: string }>(
    await fetch("/api/seal", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ payload, meetingId }) }),
  );
}

export async function lookupSeal(code: string) {
  return json<{ code: string; hash: string; payload: string; meeting_id: string; created_at: string }>(
    await fetch(`/api/seal?code=${encodeURIComponent(code)}`),
  );
}

export async function status() {
  return json<{ sarvam: string; llm: string; twilio: string; store: string }>(await fetch("/api/status"));
}

let current: HTMLAudioElement | null = null;

/** Speak text aloud in a language. Uses Sarvam voice when live, else the
 *  browser's own speech synthesis. Resolves when speaking ends. */
export async function speak(text: string, language: LangCode, translateFrom?: LangCode): Promise<string> {
  current?.pause();
  let spokenText = text;
  try {
    const r = await json<{ text: string; audio: string | null }>(
      await fetch("/api/tts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, language, translateFrom }) }),
    );
    spokenText = r.text;
    if (r.audio) {
      const audio = new Audio(`data:audio/wav;base64,${r.audio}`);
      current = audio;
      await new Promise<void>((resolve) => {
        audio.onended = () => resolve();
        audio.onerror = () => resolve();
        audio.play().catch(() => resolve());
      });
      return spokenText;
    }
  } catch {
    // fall through to browser speech
  }
  await browserSpeak(spokenText, language);
  return spokenText;
}

function browserSpeak(text: string, language: LangCode): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return resolve();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = language;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
    setTimeout(resolve, Math.min(15000, 1500 + text.length * 80));
  });
}

export function stopSpeaking() {
  current?.pause();
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}
