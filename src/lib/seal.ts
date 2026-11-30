import type { Meeting } from "./types";

// The seal is a SHA-256 over a canonical JSON of everything that ends up in
// the minutes. Any later change to a word, a vote or a photo changes the hash.

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value as Record<string, unknown>)
        .sort()
        .map((k) => [k, sortKeys((value as Record<string, unknown>)[k])]),
    );
  }
  return value;
}

/** What gets sealed. Excludes things that legitimately change after locking
 *  (attendance replies, the seal itself, SMS recipients). */
export function sealPayload(m: Meeting) {
  return {
    id: m.id,
    village: m.village,
    date: m.date,
    venue: m.venue,
    meetingLanguage: m.meetingLanguage,
    attendanceListed: m.attendanceListed,
    turns: m.turns.map((t) => ({
      order: t.order,
      speakerName: t.anonymous ? null : t.speakerName,
      ward: t.ward,
      language: t.languageDetected,
      transcript: t.transcript,
      isObjection: t.isObjection,
      isCrosstalk: t.isCrosstalk,
      startedAt: t.startedAt,
    })),
    decisions: m.decisions.map((d) => ({ text: d.text, proposer: d.proposerName, result: d.result })),
    gaps: m.gaps,
    photos: m.photos.map((p) => ({ label: p.label, takenAt: p.takenAt, lat: p.lat, lng: p.lng, sha256: p.sha256 })),
    recordingStartedAt: m.recordingStartedAt,
    recordingEndedAt: m.recordingEndedAt,
  };
}

export function canonicalJson(value: unknown): string {
  return JSON.stringify(sortKeys(value));
}

export async function sha256Hex(data: string | ArrayBuffer): Promise<string> {
  const bytes = typeof data === "string" ? new TextEncoder().encode(data) : new Uint8Array(data);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"; // no 0/O, 1/I/L

/** Short, speakable code derived from the hash: GA-XXXX. */
export function shortCode(hash: string): string {
  let n = BigInt("0x" + hash.slice(0, 16));
  let out = "";
  for (let i = 0; i < 4; i++) {
    out += ALPHABET[Number(n % BigInt(ALPHABET.length))];
    n /= BigInt(ALPHABET.length);
  }
  return `GA-${out}`;
}

export async function computeSeal(m: Meeting): Promise<{ hash: string; code: string; payload: string }> {
  const payload = canonicalJson(sealPayload(m));
  const hash = await sha256Hex(payload);
  return { hash, code: shortCode(hash), payload };
}

/** Line-by-line diff of two canonical payloads (pretty-printed), for /verify. */
export function changedLines(original: string, candidate: string): { line: number; was: string; now: string }[] {
  const a = JSON.stringify(JSON.parse(original), null, 1).split("\n");
  const b = JSON.stringify(JSON.parse(candidate), null, 1).split("\n");
  const out: { line: number; was: string; now: string }[] = [];
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    if (a[i] !== b[i]) out.push({ line: i + 1, was: (a[i] ?? "").trim(), now: (b[i] ?? "").trim() });
    if (out.length >= 10) break;
  }
  return out;
}
