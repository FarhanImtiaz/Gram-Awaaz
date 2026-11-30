import { speechToText } from "@/lib/server/sarvam";
import { classifyCommand } from "@/lib/server/llm";

// One audio chunk (<= 30 s) -> transcript + detected language + command intent.
export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof Blob)) return Response.json({ error: "file missing" }, { status: 400 });
    const language = (form.get("language") as string | null) ?? "unknown";
    const name = file instanceof File ? file.name : "chunk.webm";
    const stt = await speechToText(file, name, language);
    const intent = stt.transcript ? await classifyCommand(stt.transcript) : "none";
    return Response.json({ ...stt, intent });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502 });
  }
}
