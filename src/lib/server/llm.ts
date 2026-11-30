import "server-only";
import { matchCommand, matchYesNo, type Intent, type YesNo } from "../commands";

// LLM calls via the Google Gemini API (generateContent, JSON mode). Each prompt
// returns JSON only and must never add facts that were not said. With no
// GEMINI_API_KEY (or LLM_API_KEY) set, simple rule-based fallbacks are used so
// the app still runs in demo mode.

const key = () => process.env.GEMINI_API_KEY ?? process.env.LLM_API_KEY ?? "";
// Flash-lite is fast (about 1 s) and reliable; the big models were overloaded or slow in testing.
const model = () => process.env.LLM_MODEL ?? "gemini-3.5-flash-lite";
const FALLBACK_MODEL = "gemini-3.1-flash-lite";
export const llmMock = () => !key();

async function askJson<T>(system: string, user: string): Promise<T> {
  // Gemini sometimes answers 503 "high demand": retry once, then try the fallback model.
  let lastError: unknown = new Error("LLM unavailable");
  for (const m of [model(), FALLBACK_MODEL]) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await callGemini(m, system, user);
        if (res.status === 503 || res.status === 429) {
          lastError = new Error(`LLM ${res.status}`);
          await new Promise((r) => setTimeout(r, 500));
          continue;
        }
        return await parseGemini<T>(res);
      } catch (e) {
        lastError = e;
        break; // timeout or hard error: go to the next model
      }
    }
  }
  throw lastError;
}

function callGemini(modelName: string, system: string, user: string) {
  return fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`, {
    method: "POST",
    signal: AbortSignal.timeout(10_000),
    headers: { "x-goog-api-key": key(), "content-type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system + "\nReply with one JSON object only. No prose, no code fences." }] },
      contents: [{ role: "user", parts: [{ text: user }] }],
      generationConfig: { responseMimeType: "application/json", maxOutputTokens: 1500, temperature: 0.2 },
    }),
  });
}

async function parseGemini<T>(res: Response): Promise<T> {
  if (!res.ok) throw new Error(`LLM ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const j = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  const text = (j.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join("");
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  return JSON.parse(text.slice(start, end + 1)) as T;
}

// ---------- 1. Speaker turn -> card ----------

export interface Card {
  speaker_name: string | null;
  ward: string | null;
  is_objection: boolean;
  anonymous: boolean;
  is_proposal: boolean;
  proposal_text: string | null;
  summary: string | null;
}

const CARD_PROMPT = `You receive one speaker turn from an Indian village Gram Sabha: the transcript in the language spoken, the detected language, and the meeting language.
Return JSON: {"speaker_name", "ward", "is_objection", "anonymous", "is_proposal", "proposal_text", "summary"}.
Rules:
- Take the name and ward only from what the speaker said about themselves. If missing, set null.
- is_objection is true only if the speaker clearly opposes something ("virodh", "nahi chahiye", or the same in any language).
- anonymous is true if they asked not to be named ("naam mat likhiye" or equivalent).
- is_proposal is true only if the chair says "prastav" or clearly puts a motion; proposal_text is the motion in under 10 words, in the meeting language (own script).
- summary: the speaker's point in under 8 words. Write it in the meeting language ("meeting_language" is a language code such as hi-IN for Hindi), in that language's own script, even if the speaker used another language.
- Never add facts, numbers or names that are not in the transcript.`;

const INDIC_DIGITS = "०१२३४५६७८९০১২৩৪৫৬৭৮৯௦௧௨௩௪௫௬௭௮௯౦౧౨౩౪౫౬౭౮౯೦೧೨೩೪೫೬೭೮೯૦૧૨૩૪૫૬૭૮૯੦੧੨੩੪੫੬੭੮੯൦൧൨൩൪൫൬൭൮൯୦୧୨୩୪୫୬୭୮୯";
const asciiDigits = (s: string | null) => (s ? s.replace(/[०-९০-৯௦-௯౦-౯೦-೯૦-૯੦-੯൦-൯୦-୯]/g, (c) => String(INDIC_DIGITS.indexOf(c) % 10)) : s);

export async function turnToCard(transcript: string, language: string | null, meetingLanguage: string): Promise<Card> {
  if (llmMock()) return ruleCard(transcript);
  try {
    const c = await askJson<Card>(CARD_PROMPT, JSON.stringify({ transcript, detected_language: language, meeting_language: meetingLanguage }));
    return { ...c, ward: asciiDigits(c.ward) };
  } catch {
    return ruleCard(transcript); // LLM down: the meeting must keep going
  }
}

function ruleCard(transcript: string): Card {
  const name = transcript.match(/(?:main|mai|naan|i am|मैं|मी)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/i)?.[1] ?? null;
  const ward = transcript.match(/ward\s*(\d+)/i)?.[1] ?? null;
  const objection = /virodh|विरोध|nahi chahiye|object/i.test(transcript);
  const proposal = objection ? null : transcript.match(/(?:^|[.।!?]\s*)(?:prastav|प्रस्ताव)\s*[:\-]\s*(.+?)[.।]?\s*$/i)?.[1] ?? null;
  const anonymous = /naam mat|नाम मत|don't write my name/i.test(transcript);
  return {
    speaker_name: anonymous ? null : name ?? (proposal ? "Chair" : null),
    ward,
    is_objection: objection,
    anonymous,
    is_proposal: !!proposal,
    proposal_text: proposal,
    summary: null,
  };
}

// ---------- 2. Voice command matcher ----------

const COMMAND_PROMPT = `The operator of a meeting-recording app said a short phrase in any Indian language.
Return JSON: {"intent": one of "start" | "next_speaker" | "repeat" | "read_back" | "lock" | "none", "confidence": 0-1}.
Examples: "Sabha shuru karo" -> start; "Kootam thodangu" -> start; "Agla vakta" / "Porer bokta" -> next_speaker; "Dobara" -> repeat; "Faisle sunao" -> read_back; "Sabha band karo" -> lock.
If unsure, return none.`;

export async function classifyCommand(text: string): Promise<Intent> {
  const quick = matchCommand(text);
  if (quick !== "none" || llmMock() || text.split(/\s+/).length > 5) return quick;
  try {
    const r = await askJson<{ intent: Intent; confidence: number }>(COMMAND_PROMPT, text);
    return r.confidence >= 0.7 ? r.intent : "none";
  } catch {
    return quick; // LLM down: keep the rule-based answer so the app never stalls
  }
}

// ---------- Yes / no ----------

const YESNO_PROMPT = `Someone answered a yes/no question in any Indian language (possibly mixed with English).
Return JSON: {"answer": "yes" | "no" | "unclear"}. "Nahi aaya" or "main nahi tha" means no. Mixed or inaudible answers are unclear.`;

export async function classifyYesNo(text: string): Promise<YesNo> {
  const quick = matchYesNo(text);
  if (quick !== "unclear" || llmMock() || !text.trim()) return quick;
  try {
    const r = await askJson<{ answer: YesNo }>(YESNO_PROMPT, text);
    return r.answer;
  } catch {
    return quick; // LLM down: unclear makes the read-back ask again
  }
}

// ---------- 3. Full minutes ----------

export interface MinutesJson {
  summary_60s: string;
  demands: { by: string; ward: string | null; text: string }[];
  objections: { by: string; text: string }[];
  unclear: { at: string; note: string }[];
}

const MINUTES_PROMPT = `You receive all speaker cards, decisions with read-back results, objections and recording gaps for one Gram Sabha.
Return JSON: {"summary_60s": "text to be read aloud in the meeting language, under 120 words", "demands": [{"by", "ward", "text"}], "objections": [{"by", "text"}], "unclear": [{"at", "note"}]}.
Rules: use only what is in the input; write "Anonymous" for anonymous speakers; a decision not approved in read-back must not be described as approved.`;

export async function buildMinutes(input: unknown, meetingLanguage: string): Promise<MinutesJson> {
  if (llmMock()) {
    const i = input as { turns: { speaker: string | null; ward: string | null; text: string; objection: boolean; anonymous: boolean; proposal: boolean; crosstalk: boolean; at: string }[]; decisions: { text: string; result: string }[] };
    return {
      summary_60s: `Gram Sabha: ${i.decisions.map((d, n) => `prastav ${n + 1}, ${d.text}, ${d.result === "approved" ? "sweekrit" : d.result === "rejected" ? "asweekrit" : "spasht nahi"}`).join("; ")}.`,
      demands: i.turns.filter((t) => !t.proposal && !t.objection && !t.crosstalk).map((t) => ({ by: t.anonymous ? "Anonymous" : t.speaker ?? "Unknown", ward: t.ward, text: t.text })),
      objections: i.turns.filter((t) => t.objection).map((t) => ({ by: t.anonymous ? "Anonymous" : t.speaker ?? "Unknown", text: t.text })),
      unclear: i.turns.filter((t) => t.crosstalk).map((t) => ({ at: t.at, note: "Many voices" })),
    };
  }
  return askJson<MinutesJson>(MINUTES_PROMPT, JSON.stringify({ meeting_language: meetingLanguage, ...(input as object) }));
}
