// Fast keyword matching for operator commands and yes/no votes, in many
// languages. The LLM is only asked when these fail (server/llm.ts).

export type Intent = "start" | "next_speaker" | "repeat" | "read_back" | "lock" | "none";
export type YesNo = "yes" | "no" | "unclear";

function norm(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFC")
    .replace(/[.,!?।"'“”‘’()\-:;]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const COMMANDS: Record<Exclude<Intent, "none">, string[]> = {
  start: [
    "sabha shuru karo", "sabha shuru kijiye", "sabha shuru", "shuru karo", "सभा शुरू करो", "सभा शुरू कीजिए", "सभा शुरू", "सभा सुरू करा",
    "kootam thodangu", "கூட்டம் தொடங்கு", "start meeting", "start the meeting", "begin meeting",
  ],
  next_speaker: [
    "agla vakta", "agla wakta", "agle vakta", "agla bolne wala", "अगला वक्ता", "अगले वक्ता", "अगला", "पुढचा वक्ता", "पुढचा", "pudhcha vakta", "pudhcha",
    "porer bokta", "পরের বক্তা", "adutha pechalar", "அடுத்த பேச்சாளர்", "tarvata vakta", "తదుపరి వక్త", "munde bhashanakara", "ಮುಂದಿನ ಭಾಷಣಕಾರ",
    "aagla vakta", "આગળના વક્તા", "agla bolara", "ਅਗਲਾ ਬੁਲਾਰਾ", "aduttha prabhashakan", "അടുത്ത പ്രഭാഷകൻ", "parabarti bakta", "ପରବର୍ତ୍ତୀ ବକ୍ତା",
    "next speaker", "next please",
  ],
  repeat: [
    // "dobara" in its many spellings, with or without "bolein / boliye / bolo"
    "dobara", "dubara", "dobaara", "dubaara", "doobara", "dobara bolein", "dobara boliye", "dobara bolo", "dubara bolein", "dubara boliye", "dubara bolo",
    "phir se", "fir se", "phir se bolo", "phir se boliye", "ek baar aur", "ek bar aur", "ek baar phir",
    "दोबारा", "दुबारा", "दोबारा बोलें", "दोबारा बोलिए", "दुबारा बोलें", "दुबारा बोलिए", "फिर से", "फिर से बोलिए", "एक बार और",
    "पुन्हा", "punha", "punha bola", "மீண்டும்", "meendum", "meendum sollunga", "আবার", "abar", "abar bolun", "আবার বলুন",
    "malli", "మళ్ళీ", "matte", "ಮತ್ತೆ", "pharithi", "ફરીથી", "ਦੁਬਾਰਾ", "veendum", "വീണ്ടും", "puni", "ପୁଣି",
    "repeat", "repeat please", "again", "say again", "say that again", "once more",
  ],
  read_back: [
    "faisle sunao", "faisle sunaiye", "faisle padho", "फ़ैसले सुनाओ", "फैसले सुनाओ", "फ़ैसले सुनाइए", "फैसले सुनाइए", "फ़ैसले", "फैसले",
    "निर्णय ऐकवा", "निर्णय", "read back", "read the decisions", "decisions",
  ],
  lock: [
    "sabha band karo", "sabha band kijiye", "sabha samapt karo", "सभा बंद करो", "सभा बंद कीजिए", "सभा समाप्त करो", "सभा बंद करा", "सभा बंद",
    "lock meeting", "lock the meeting", "close meeting", "kootam mudi",
  ],
};

/** Match a short phrase to a command. Only phrases of <= 5 words count. */
export function matchCommand(text: string): Intent {
  const n = norm(text);
  if (!n || n.split(" ").length > 5) return "none";
  for (const [intent, phrases] of Object.entries(COMMANDS) as [Exclude<Intent, "none">, string[]][]) {
    if (phrases.some((p) => n === norm(p) || n.endsWith(" " + norm(p)) || n.startsWith(norm(p) + " "))) {
      return intent;
    }
  }
  return "none";
}

const YES = ["haan", "han", "ha", "हाँ", "हां", "हा", "ho", "हो", "होय", "aamaa", "aama", "ஆமாம்", "ஆம்", "hya", "হ্যাঁ", "অ্যা", "avunu", "అవును", "haudu", "ಹೌದು", "yes", "ji", "जी", "sahmat", "सहमत"];
const NO = ["nahi", "nahin", "नहीं", "नही", "ना", "na", "nako", "नाही", "illai", "இல்லை", "না", "ledu", "లేదు", "illa", "ಇಲ್ಲ", "no", "asahmat", "असहमत"];

// "I don't know" contains a no-word but is not a no.
const UNSURE = ["pata nahi", "pata nahin", "maloom nahi", "पता नहीं", "पता नही", "पता नाही", "माहीत नाही", "theriyadu", "தெரியாது", "don't know", "dont know", "not sure"];

/** Classify a spoken yes/no answer. "nahi aaya" -> no, "pata nahi" -> unclear. */
export function matchYesNo(text: string): YesNo {
  const n = norm(text);
  if (UNSURE.some((u) => n.includes(norm(u)))) return "unclear";
  const words = n.split(" ");
  const hasNo = words.some((w) => NO.includes(w));
  const hasYes = words.some((w) => YES.includes(w));
  if (hasNo && !hasYes) return "no";
  if (hasYes && !hasNo) return "yes";
  return "unclear";
}

/** "…paani nasta. Agla vakta" -> { text: "…paani nasta.", intent: "next_speaker" }.
 *  Lets an operator end a turn by voice even when the command shares a chunk
 *  with the speaker's last words. */
export function splitTrailingCommand(text: string): { text: string; intent: Intent } {
  const whole = matchCommand(text);
  if (whole !== "none") return { text: "", intent: whole };
  const words = text.trim().split(/\s+/);
  // Shortest tail first, so only the command is cut and none of the speaker's words are lost.
  for (let k = 1; k <= Math.min(4, words.length - 1); k++) {
    const tail = words.slice(-k).join(" ");
    const intent = matchCommand(tail);
    if (intent !== "none") return { text: words.slice(0, -k).join(" "), intent };
  }
  return { text, intent: "none" };
}
