import type { LangCode } from "./types";

// Fixed wording for everything the phone says, so read-back is predictable.
// Every supported language has a hand-written template, so the phone never
// falls back to Hindi. (Any future language without one is translated from Hindi.)

type Tpl = { readback: (n: number, text: string) => string; attendance: string; notice: (date: string, venue: string) => string; askName: string; oneAtATime: string; louder: string };

export const TEMPLATES: Partial<Record<LangCode, Tpl>> = {
  "hi-IN": {
    readback: (n, text) => `प्रस्ताव ${n}: ${text}. सहमत हैं तो हाँ बोलिए.`,
    attendance: "आपका नाम आज की ग्राम सभा की हाज़िरी में है. क्या आप आए थे? हाँ या ना बोलिए.",
    notice: (d, v) => `ग्राम सभा ${d} को ${v} में है. ज़रूर आइए.`,
    askName: "आपका नाम और वार्ड क्या है?",
    oneAtATime: "कृपया दोबारा बोलिए, एक एक करके.",
    louder: "आवाज़ साफ़ नहीं. फ़ोन पास लाइए.",
  },
  "mr-IN": {
    readback: (n, text) => `प्रस्ताव ${n}: ${text}. सहमत असाल तर हो म्हणा.`,
    attendance: "आजच्या ग्रामसभेच्या हजेरीत तुमचे नाव आहे. तुम्ही आला होता का? हो किंवा नाही म्हणा.",
    notice: (d, v) => `ग्रामसभा ${d} रोजी ${v} येथे आहे. नक्की या.`,
    askName: "तुमचे नाव आणि वार्ड काय आहे?",
    oneAtATime: "कृपया पुन्हा बोला, एकेक करून.",
    louder: "आवाज स्पष्ट नाही. फोन जवळ आणा.",
  },
  "ta-IN": {
    readback: (n, text) => `தீர்மானம் ${n}: ${text}. ஒப்புக்கொண்டால் ஆமாம் என்று சொல்லுங்கள்.`,
    attendance: "இன்றைய கிராம சபை வருகைப் பட்டியலில் உங்கள் பெயர் உள்ளது. நீங்கள் வந்தீர்களா? ஆமாம் அல்லது இல்லை என்று சொல்லுங்கள்.",
    notice: (d, v) => `கிராம சபை ${d} அன்று ${v} இல் நடைபெறும்.`,
    askName: "உங்கள் பெயர் மற்றும் வார்டு என்ன?",
    oneAtATime: "தயவுசெய்து மீண்டும் சொல்லுங்கள், ஒருவர் ஒருவராக.",
    louder: "குரல் தெளிவாக இல்லை. போனை அருகில் கொண்டு வாருங்கள்.",
  },
  "bn-IN": {
    readback: (n, text) => `প্রস্তাব ${n}: ${text}। সম্মত হলে হ্যাঁ বলুন।`,
    attendance: "আজকের গ্রামসভার হাজিরা তালিকায় আপনার নাম আছে। আপনি কি এসেছিলেন? হ্যাঁ বা না বলুন।",
    notice: (d, v) => `গ্রামসভা ${d} তারিখে ${v}-এ হবে। অবশ্যই আসুন।`,
    askName: "আপনার নাম ও ওয়ার্ড কী?",
    oneAtATime: "অনুগ্রহ করে আবার বলুন, একজন একজন করে।",
    louder: "আওয়াজ স্পষ্ট নয়। ফোন কাছে আনুন।",
  },
  "te-IN": {
    readback: (n, text) => `ప్రతిపాదన ${n}: ${text}. అంగీకరిస్తే అవును అనండి.`,
    attendance: "ఈ రోజు గ్రామ సభ హాజరు జాబితాలో మీ పేరు ఉంది. మీరు వచ్చారా? అవును లేదా కాదు అని చెప్పండి.",
    notice: (d, v) => `గ్రామ సభ ${d} న ${v} లో జరుగుతుంది. తప్పకుండా రండి.`,
    askName: "మీ పేరు మరియు వార్డు ఏమిటి?",
    oneAtATime: "దయచేసి మళ్ళీ చెప్పండి, ఒకరి తర్వాత ఒకరు.",
    louder: "స్వరం స్పష్టంగా లేదు. ఫోన్‌ను దగ్గరకు తీసుకురండి.",
  },
  "kn-IN": {
    readback: (n, text) => `ಪ್ರಸ್ತಾಪ ${n}: ${text}. ಒಪ್ಪಿದರೆ ಹೌದು ಎನ್ನಿ.`,
    attendance: "ಇಂದಿನ ಗ್ರಾಮ ಸಭೆಯ ಹಾಜರಾತಿ ಪಟ್ಟಿಯಲ್ಲಿ ನಿಮ್ಮ ಹೆಸರಿದೆ. ನೀವು ಬಂದಿದ್ದೀರಾ? ಹೌದು ಅಥವಾ ಇಲ್ಲ ಎನ್ನಿ.",
    notice: (d, v) => `ಗ್ರಾಮ ಸಭೆ ${d} ರಂದು ${v} ನಲ್ಲಿ ನಡೆಯಲಿದೆ. ದಯವಿಟ್ಟು ಬನ್ನಿ.`,
    askName: "ನಿಮ್ಮ ಹೆಸರು ಮತ್ತು ವಾರ್ಡ್ ಯಾವುದು?",
    oneAtATime: "ದಯವಿಟ್ಟು ಮತ್ತೆ ಹೇಳಿ, ಒಬ್ಬೊಬ್ಬರಾಗಿ.",
    louder: "ಧ್ವನಿ ಸ್ಪಷ್ಟವಿಲ್ಲ. ಫೋನ್ ಹತ್ತಿರ ತನ್ನಿ.",
  },
  "gu-IN": {
    readback: (n, text) => `દરખાસ્ત ${n}: ${text}. સહમત હો તો હા કહો.`,
    attendance: "આજની ગ્રામસભાની હાજરી યાદીમાં તમારું નામ છે. શું તમે આવ્યા હતા? હા કે ના કહો.",
    notice: (d, v) => `ગ્રામસભા ${d} ના રોજ ${v} માં છે. જરૂર આવજો.`,
    askName: "તમારું નામ અને વોર્ડ શું છે?",
    oneAtATime: "કૃપા કરીને ફરીથી બોલો, એક એક કરીને.",
    louder: "અવાજ સ્પષ્ટ નથી. ફોન નજીક લાવો.",
  },
  "pa-IN": {
    readback: (n, text) => `ਪ੍ਰਸਤਾਵ ${n}: ${text}। ਸਹਿਮਤ ਹੋ ਤਾਂ ਹਾਂ ਕਹੋ।`,
    attendance: "ਅੱਜ ਦੀ ਗ੍ਰਾਮ ਸਭਾ ਦੀ ਹਾਜ਼ਰੀ ਸੂਚੀ ਵਿੱਚ ਤੁਹਾਡਾ ਨਾਮ ਹੈ। ਕੀ ਤੁਸੀਂ ਆਏ ਸੀ? ਹਾਂ ਜਾਂ ਨਾ ਕਹੋ।",
    notice: (d, v) => `ਗ੍ਰਾਮ ਸਭਾ ${d} ਨੂੰ ${v} ਵਿੱਚ ਹੈ। ਜ਼ਰੂਰ ਆਓ।`,
    askName: "ਤੁਹਾਡਾ ਨਾਮ ਅਤੇ ਵਾਰਡ ਕੀ ਹੈ?",
    oneAtATime: "ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਬੋਲੋ, ਇੱਕ-ਇੱਕ ਕਰਕੇ।",
    louder: "ਆਵਾਜ਼ ਸਾਫ਼ ਨਹੀਂ। ਫ਼ੋਨ ਨੇੜੇ ਲਿਆਓ।",
  },
  "ml-IN": {
    readback: (n, text) => `നിർദ്ദേശം ${n}: ${text}. സമ്മതമാണെങ്കിൽ അതെ എന്ന് പറയുക.`,
    attendance: "ഇന്നത്തെ ഗ്രാമസഭയുടെ ഹാജർ പട്ടികയിൽ നിങ്ങളുടെ പേരുണ്ട്. നിങ്ങൾ വന്നിരുന്നോ? അതെ അല്ലെങ്കിൽ അല്ല എന്ന് പറയുക.",
    notice: (d, v) => `ഗ്രാമസഭ ${d} ന് ${v} ൽ നടക്കും. തീർച്ചയായും വരിക.`,
    askName: "നിങ്ങളുടെ പേരും വാർഡും എന്താണ്?",
    oneAtATime: "ദയവായി വീണ്ടും പറയൂ, ഓരോരുത്തരായി.",
    louder: "ശബ്ദം വ്യക്തമല്ല. ഫോൺ അടുത്തേക്ക് കൊണ്ടുവരൂ.",
  },
  "od-IN": {
    readback: (n, text) => `ପ୍ରସ୍ତାବ ${n}: ${text}। ସହମତ ହେଲେ ହଁ କୁହନ୍ତୁ।`,
    attendance: "ଆଜିର ଗ୍ରାମ ସଭାର ହାଜିରା ତାଲିକାରେ ଆପଣଙ୍କ ନାମ ଅଛି। ଆପଣ ଆସିଥିଲେ କି? ହଁ ବା ନା କୁହନ୍ତୁ।",
    notice: (d, v) => `ଗ୍ରାମ ସଭା ${d} ରେ ${v} ରେ ହେବ। ନିଶ୍ଚୟ ଆସନ୍ତୁ।`,
    askName: "ଆପଣଙ୍କ ନାମ ଓ ୱାର୍ଡ କ'ଣ?",
    oneAtATime: "ଦୟାକରି ପୁଣି କୁହନ୍ତୁ, ଜଣେ ଜଣେ କରି।",
    louder: "ସ୍ୱର ସ୍ପଷ୍ଟ ନୁହେଁ। ଫୋନ୍ ପାଖକୁ ଆଣନ୍ତୁ।",
  },
  "en-IN": {
    readback: (n, text) => `Proposal ${n}: ${text}. If you agree, say yes.`,
    attendance: "Your name is on today's Gram Sabha attendance list. Were you there? Say yes or no.",
    notice: (d, v) => `The Gram Sabha is on ${d} at ${v}. Please come.`,
    askName: "What is your name and ward?",
    oneAtATime: "Please say that again, one at a time.",
    louder: "The voice is not clear. Bring the phone closer.",
  },
};

export function template(lang: LangCode): { tpl: Tpl; needsTranslation: boolean } {
  const tpl = TEMPLATES[lang];
  if (tpl) return { tpl, needsTranslation: false };
  return { tpl: TEMPLATES["hi-IN"]!, needsTranslation: true };
}
