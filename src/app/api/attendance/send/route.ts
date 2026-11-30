import { putChecks, type CheckRow } from "@/lib/server/store";
import { sendWhatsApp } from "@/lib/server/twilio";
import { translate } from "@/lib/server/sarvam";
import { template } from "@/lib/templates";
import type { LangCode } from "@/lib/types";

// After locking: ask every person on the attendance list "Kya aap aaye the?"
// in their own language. Each gets a link to a one-tap answer page, and can
// also reply by text or voice note on WhatsApp (handled by ../webhook).
export async function POST(request: Request) {
  try {
    const { meetingId, rows, baseUrl } = (await request.json()) as {
      meetingId: string;
      rows: { voterId: string; name: string; phone: string; language: LangCode }[];
      baseUrl: string;
    };
    const now = new Date().toISOString();
    const checks: CheckRow[] = rows.map((r) => ({
      token: crypto.randomUUID().replace(/-/g, "").slice(0, 16),
      meeting_id: meetingId,
      voter_id: r.voterId,
      name: r.name,
      phone: r.phone,
      language: r.language,
      reply: "none",
      reply_text: null,
      updated_at: now,
    }));
    await putChecks(checks);

    const results = [];
    for (const c of checks) {
      const { tpl, needsTranslation } = template(c.language as LangCode);
      const question = needsTranslation ? await translate(tpl.attendance, c.language, "hi-IN") : tpl.attendance;
      const body = `Gram Awaaz\n\n${question}\n\n${baseUrl}/r/${c.token}`;
      results.push({ voterId: c.voter_id, token: c.token, ...(await sendWhatsApp(c.phone, body)) });
    }
    return Response.json({ results });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502 });
  }
}
