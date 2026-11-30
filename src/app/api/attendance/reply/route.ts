import { getCheck, setReply } from "@/lib/server/store";
import { classifyYesNo } from "@/lib/server/llm";
import { speechToText } from "@/lib/server/sarvam";

// GET: the question for the one-tap answer page. POST: the villager's answer,
// as a tap ("yes"/"no") or a spoken answer (audio file).
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  const row = await getCheck(token);
  if (!row) return Response.json({ error: "not found" }, { status: 404 });
  return Response.json({ name: row.name, language: row.language, reply: row.reply });
}

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const token = (form.get("token") as string | null) ?? "";
    const row = await getCheck(token);
    if (!row) return Response.json({ error: "not found" }, { status: 404 });
    let answer = form.get("answer") as "yes" | "no" | null;
    let text: string | null = answer;
    const file = form.get("file");
    if (!answer && file instanceof Blob) {
      const stt = await speechToText(file, "reply.webm");
      text = stt.mock ? "nahi, main nahi aaya" : stt.transcript;
      const yn = await classifyYesNo(text);
      answer = yn === "unclear" ? null : yn;
    }
    if (!answer) return Response.json({ answer: "unclear", text });
    await setReply(token, answer, text);
    return Response.json({ answer, text });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 502 });
  }
}
