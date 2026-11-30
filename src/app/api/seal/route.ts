import { getSeal, putSeal } from "@/lib/server/store";
import { canonicalJson, sha256Hex, shortCode } from "@/lib/seal";

// POST stores a seal once; it can never be updated. GET looks one up by code.
export async function POST(request: Request) {
  try {
    const { payload, meetingId } = (await request.json()) as { payload: string; meetingId: string };
    const canonical = canonicalJson(JSON.parse(payload));
    const hash = await sha256Hex(canonical);
    const code = shortCode(hash);
    const existing = await getSeal(code);
    if (existing && existing.hash !== hash) return Response.json({ error: "code collision" }, { status: 409 });
    if (!existing) await putSeal({ code, hash, payload: canonical, meeting_id: meetingId, created_at: new Date().toISOString() });
    return Response.json({ code, hash });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const code = new URL(request.url).searchParams.get("code")?.trim().toUpperCase();
  if (!code) return Response.json({ error: "code missing" }, { status: 400 });
  const row = await getSeal(code.startsWith("GA-") ? code : `GA-${code}`);
  if (!row) return Response.json({ error: "not found" }, { status: 404 });
  return Response.json(row);
}
