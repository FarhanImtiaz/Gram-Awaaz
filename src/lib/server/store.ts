import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Server-side storage for things other phones must see: seals (for /verify),
// attendance checks (for "Kya aap aaye the?" replies) and meeting backups.
// Uses Supabase when configured; otherwise an in-memory store that works for
// local development only (it resets on restart and isn't shared between
// serverless instances).

export interface SealRow {
  code: string;
  hash: string;
  payload: string;
  meeting_id: string;
  created_at: string;
}

export interface CheckRow {
  token: string;
  meeting_id: string;
  voter_id: string;
  name: string;
  phone: string;
  language: string;
  reply: "yes" | "no" | "none";
  reply_text: string | null;
  updated_at: string;
}

let client: SupabaseClient | null = null;
function sb(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  if (!client) client = createClient(url, key, { auth: { persistSession: false } });
  return client;
}
export const storeMode = () => (sb() ? "supabase" : "memory");

const g = globalThis as unknown as {
  __ga?: { seals: Map<string, SealRow>; checks: Map<string, CheckRow>; meetings: Map<string, unknown> };
};
const mem = (g.__ga ??= { seals: new Map(), checks: new Map(), meetings: new Map() });

export async function putSeal(row: SealRow): Promise<void> {
  const c = sb();
  if (!c) { if (!mem.seals.has(row.code)) mem.seals.set(row.code, row); return; }
  const { error } = await c.from("seals").insert(row);
  if (error && !error.message.includes("duplicate")) throw new Error(error.message);
}

export async function getSeal(code: string): Promise<SealRow | null> {
  const c = sb();
  if (!c) return mem.seals.get(code) ?? null;
  const { data, error } = await c.from("seals").select("*").eq("code", code).maybeSingle();
  if (error) throw new Error(error.message);
  return (data as SealRow) ?? null;
}

export async function putChecks(rows: CheckRow[]): Promise<void> {
  const c = sb();
  if (!c) { for (const r of rows) mem.checks.set(r.token, r); return; }
  const { error } = await c.from("attendance_checks").upsert(rows, { onConflict: "token" });
  if (error) throw new Error(error.message);
}

export async function getCheck(token: string): Promise<CheckRow | null> {
  const c = sb();
  if (!c) return mem.checks.get(token) ?? null;
  const { data, error } = await c.from("attendance_checks").select("*").eq("token", token).maybeSingle();
  if (error) throw new Error(error.message);
  return (data as CheckRow) ?? null;
}

export async function findOpenCheckByPhone(phone: string): Promise<CheckRow | null> {
  const c = sb();
  if (!c) {
    const rows = [...mem.checks.values()].filter((r) => r.phone === phone).sort((a, b) => b.updated_at.localeCompare(a.updated_at));
    return rows.find((r) => r.reply === "none") ?? rows[0] ?? null;
  }
  const { data, error } = await c.from("attendance_checks").select("*").eq("phone", phone).order("updated_at", { ascending: false }).limit(5);
  if (error) throw new Error(error.message);
  const rows = (data as CheckRow[]) ?? [];
  return rows.find((r) => r.reply === "none") ?? rows[0] ?? null;
}

export async function setReply(token: string, reply: "yes" | "no" | "none", text: string | null): Promise<void> {
  const c = sb();
  const updated_at = new Date().toISOString();
  if (!c) { const r = mem.checks.get(token); if (r) mem.checks.set(token, { ...r, reply, reply_text: text, updated_at }); return; }
  const { error } = await c.from("attendance_checks").update({ reply, reply_text: text, updated_at }).eq("token", token);
  if (error) throw new Error(error.message);
}

export async function listChecks(meetingId: string): Promise<CheckRow[]> {
  const c = sb();
  if (!c) return [...mem.checks.values()].filter((r) => r.meeting_id === meetingId);
  const { data, error } = await c.from("attendance_checks").select("*").eq("meeting_id", meetingId);
  if (error) throw new Error(error.message);
  return (data as CheckRow[]) ?? [];
}

export async function backupMeeting(id: string, data: unknown): Promise<void> {
  const c = sb();
  if (!c) { mem.meetings.set(id, data); return; }
  const { error } = await c.from("meetings").upsert({ id, data, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
}
