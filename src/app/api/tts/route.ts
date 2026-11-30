import { textToSpeech, translate } from "@/lib/server/sarvam";

// Text -> spoken audio in a language. If translateFrom is given, the text is
// translated into the target language first (for languages without a template).
export async function POST(request: Request) {
  try {
    const { text, language, translateFrom } = (await request.json()) as {
      text: string; language: string; translateFrom?: string;
    };
    const spoken = translateFrom && translateFrom !== language ? await translate(text, language, translateFrom) : text;
    const audio = await textToSpeech(spoken, language);
    return Response.json({ text: spoken, audio });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502 });
  }
}
