import { findOpenCheckByPhone, setReply } from "@/lib/server/store";
import { classifyYesNo } from "@/lib/server/llm";
import { speechToText } from "@/lib/server/sarvam";
import { fetchMedia } from "@/lib/server/twilio";

// Twilio calls this when a villager replies on WhatsApp (text or voice note).
// Set it as the sandbox's "When a message comes in" URL: <app>/api/attendance/webhook
export async function POST(request: Request) {
  const form = await request.formData();
  const from = ((form.get("From") as string | null) ?? "").replace("whatsapp:", "");
  let text = (form.get("Body") as string | null) ?? "";
  const numMedia = Number(form.get("NumMedia") ?? 0);
  let reply = "Dhanyavaad.";
  try {
    if (!text && numMedia > 0) {
      const audio = await fetchMedia(form.get("MediaUrl0") as string);
      text = (await speechToText(audio, "voice.ogg")).transcript;
    }
    const row = await findOpenCheckByPhone(from);
    if (row) {
      const yn = await classifyYesNo(text);
      if (yn !== "unclear") await setReply(row.token, yn, text);
      else reply = "Haan ya nahi boliye.";
    }
  } catch (e) {
    console.error(e);
  }
  const twiml = `<?xml version="1.0" encoding="UTF-8"?><Response><Message>${reply}</Message></Response>`;
  return new Response(twiml, { headers: { "Content-Type": "text/xml" } });
}
