import "server-only";

// Twilio WhatsApp Sandbox via the REST API (no SDK).
// The sandbox only reaches phones that sent the join code to the sandbox number.
// With no TWILIO_* env set, sends are logged and skipped (demo mode).

const sid = () => process.env.TWILIO_SID ?? "";
const token = () => process.env.TWILIO_TOKEN ?? "";
const from = () => process.env.TWILIO_WHATSAPP_FROM ?? ""; // e.g. whatsapp:+14155238886
export const twilioMock = () => !sid() || !token() || !from();

export async function sendWhatsApp(toE164: string, body: string, mediaUrl?: string): Promise<{ ok: boolean; mock: boolean; error?: string }> {
  if (twilioMock()) {
    console.log(`[twilio mock] -> ${toE164}: ${body}`);
    return { ok: true, mock: true };
  }
  const params = new URLSearchParams({ From: from(), To: `whatsapp:${toE164}`, Body: body });
  if (mediaUrl) params.append("MediaUrl", mediaUrl);
  let res: Response;
  try {
    res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid()}/Messages.json`, {
    method: "POST",
    signal: AbortSignal.timeout(15_000),
    headers: {
      Authorization: "Basic " + Buffer.from(`${sid()}:${token()}`).toString("base64"),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params,
    });
  } catch (e) {
    return { ok: false, mock: false, error: (e as Error).message };
  }
  if (!res.ok) return { ok: false, mock: false, error: (await res.text()).slice(0, 300) };
  return { ok: true, mock: false };
}

/** Download a voice note a villager sent back (Twilio media needs basic auth). */
export async function fetchMedia(url: string): Promise<Blob> {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(20_000),
    headers: { Authorization: "Basic " + Buffer.from(`${sid()}:${token()}`).toString("base64") },
  });
  if (!res.ok) throw new Error(`Twilio media ${res.status}`);
  return res.blob();
}
