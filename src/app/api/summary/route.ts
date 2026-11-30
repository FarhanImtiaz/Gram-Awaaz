import { sendWhatsApp } from "@/lib/server/twilio";
import { translate } from "@/lib/server/sarvam";

// Sends every voter the meeting summary in their own language.
export async function POST(request: Request) {
  try {
    const { voters, text, sourceLanguage, sealCode } = (await request.json()) as {
      voters: { phone: string; language: string }[]; text: string; sourceLanguage: string; sealCode: string;
    };
    const byLang = new Map<string, string>();
    const results = [];
    for (const v of voters) {
      if (!byLang.has(v.language)) {
        byLang.set(v.language, v.language === sourceLanguage ? text : await translate(text, v.language, sourceLanguage));
      }
      const body = `Gram Awaaz · ${sealCode}\n\n${byLang.get(v.language)}`;
      results.push({ phone: v.phone, ...(await sendWhatsApp(v.phone, body)) });
    }
    return Response.json({ results });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502 });
  }
}
