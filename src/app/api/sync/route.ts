import { backupMeeting } from "@/lib/server/store";

// Backs up a meeting (text only, no audio) when the phone is online.
export async function POST(request: Request) {
  try {
    const { meeting } = (await request.json()) as { meeting: { id: string } };
    await backupMeeting(meeting.id, meeting);
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}
