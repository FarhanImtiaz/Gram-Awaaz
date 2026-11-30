import { turnToCard } from "@/lib/server/llm";
import { translate } from "@/lib/server/sarvam";

// A finished speaker turn -> structured card + translations.
export async function POST(request: Request) {
  try {
    const { transcript, language, meetingLanguage } = (await request.json()) as {
      transcript: string; language: string | null; meetingLanguage: string;
    };
    const [card, toMeeting, toEnglish] = await Promise.all([
      turnToCard(transcript, language, meetingLanguage),
      language === meetingLanguage ? Promise.resolve(transcript) : translate(transcript, meetingLanguage).catch(() => transcript),
      language === "en-IN" ? Promise.resolve(transcript) : translate(transcript, "en-IN").catch(() => transcript),
    ]);
    return Response.json({ card, translation: toMeeting, english: toEnglish });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502 });
  }
}
