import { listChecks } from "@/lib/server/store";

export async function GET(request: Request) {
  const meetingId = new URL(request.url).searchParams.get("meetingId");
  if (!meetingId) return Response.json({ error: "meetingId missing" }, { status: 400 });
  const rows = await listChecks(meetingId);
  return Response.json({ rows: rows.map((r) => ({ voterId: r.voter_id, token: r.token, reply: r.reply })) });
}
