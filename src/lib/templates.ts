import type { LangCode } from "./types";

// Fixed wording for everything the phone says, so read-back is predictable.
// Languages without a hand-written template are machine-translated from Hindi
// once (server/sarvam.ts translate) and then spoken.

type Tpl = { readback: (n: number, text: string) => string; attendance: string; notice: (date: string, venue: string) => string; askName: string; oneAtATime: string; louder: string };

export const TEMPLATES: Partial<Record<LangCode, Tpl>> = {
  "hi-IN": {
    readback: (n, text) => `प्रस्ताव ${n}: ${text}. सहमत हैं तो हाँ बोलिए.`,
    attendance: "आपका नाम आज की ग्राम सभा की हाज़िरी में है. क्या आप आए थे? हाँ या ना बोलिए.",
    notice: (d, v) => `ग्राम सभा ${d} को ${v} में है. ज़रूर आइए.`,
    askName: "आपका नाम और वार्ड क्या है?",
    oneAtATime: "एक एक करके बोलिए.",
    louder: "आवाज़ साफ़ नहीं. फ़ोन पास लाइए.",
  },
  "mr-IN": {
    readback: (n, text) => `प्रस्ताव ${n}: ${text}. सहमत असाल तर हो म्हणा.`,
    attendance: "आजच्या ग्रामसभेच्या हजेरीत तुमचे नाव आहे. तुम्ही आला होता का? हो किंवा नाही म्हणा.",
    notice: (d, v) => `ग्रामसभा ${d} रोजी ${v} येथे आहे. नक्की या.`,
    askName: "तुमचे नाव आणि वार्ड काय आहे?",
    oneAtATime: "एकेक करून बोला.",
    louder: "आवाज स्पष्ट नाही. फोन जवळ आणा.",
  },
  "ta-IN": {
    readback: (n, text) => `தீர்மானம் ${n}: ${text}. ஒப்புக்கொண்டால் ஆமாம் என்று சொல்லுங்கள்.`,
    attendance: "இன்றைய கிராம சபை வருகைப் பட்டியலில் உங்கள் பெயர் உள்ளது. நீங்கள் வந்தீர்களா? ஆமாம் அல்லது இல்லை என்று சொல்லுங்கள்.",
    notice: (d, v) => `கிராம சபை ${d} அன்று ${v} இல் நடைபெறும்.`,
    askName: "உங்கள் பெயர் மற்றும் வார்டு என்ன?",
    oneAtATime: "ஒருவர் ஒருவராக பேசுங்கள்.",
    louder: "குரல் தெளிவாக இல்லை. போனை அருகில் கொண்டு வாருங்கள்.",
  },
  "en-IN": {
    readback: (n, text) => `Proposal ${n}: ${text}. If you agree, say yes.`,
    attendance: "Your name is on today's Gram Sabha attendance list. Were you there? Say yes or no.",
    notice: (d, v) => `The Gram Sabha is on ${d} at ${v}. Please come.`,
    askName: "What is your name and ward?",
    oneAtATime: "Please speak one at a time.",
    louder: "The voice is not clear. Bring the phone closer.",
  },
};

export function template(lang: LangCode): { tpl: Tpl; needsTranslation: boolean } {
  const tpl = TEMPLATES[lang];
  if (tpl) return { tpl, needsTranslation: false };
  return { tpl: TEMPLATES["hi-IN"]!, needsTranslation: true };
}
