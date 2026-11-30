import { speechToText } from "@/lib/server/sarvam";
import { classifyYesNo } from "@/lib/server/llm";

// The room's spoken answer during read-back -> yes / no / unclear.
export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const file = form.get("file");
    const text = form.get("text") as string | null;
    let transcript = text ?? "";
    if (!text) {
      if (!(file instanceof Blob)) return Response.json({ error: "file or text missing" }, { status: 400 });
      const stt = await speechToText(file, "vote.webm");
      transcript = stt.mock ? "haan, haan, sahi hai" : stt.transcript;
    }
    const answer = await classifyYesNo(transcript);
    return Response.json({ transcript, answer });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502 });
  }
}
