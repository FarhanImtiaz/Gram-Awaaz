import type { LangCode } from "./types";
import { GENERATED } from "./i18n-strings";

export const LANGUAGES: { code: LangCode; native: string; english: string }[] = [
  { code: "hi-IN", native: "हिन्दी", english: "Hindi" },
  { code: "mr-IN", native: "मराठी", english: "Marathi" },
  { code: "bn-IN", native: "বাংলা", english: "Bengali" },
  { code: "ta-IN", native: "தமிழ்", english: "Tamil" },
  { code: "te-IN", native: "తెలుగు", english: "Telugu" },
  { code: "kn-IN", native: "ಕನ್ನಡ", english: "Kannada" },
  { code: "od-IN", native: "ଓଡ଼ିଆ", english: "Odia" },
  { code: "gu-IN", native: "ગુજરાતી", english: "Gujarati" },
  { code: "pa-IN", native: "ਪੰਜਾਬੀ", english: "Punjabi" },
  { code: "ml-IN", native: "മലയാളം", english: "Malayalam" },
  { code: "en-IN", native: "English", english: "English" },
];

export function langName(code: string | null | undefined): string {
  return LANGUAGES.find((l) => l.code === code)?.native ?? (code ?? "");
}

type Key =
  | "next" | "repeat" | "decisions" | "sayNext" | "agree" | "yes" | "no"
  | "silent" | "unclearAsk" | "roomOrTap" | "locked" | "sendAll" | "check"
  | "newMeeting" | "pastMeetings" | "voters" | "language" | "verify" | "help"
  | "logout" | "menu" | "start" | "lock" | "wereYouThere" | "reading"
  | "speakLanguage" | "ok" | "mobile" | "continue" | "otpBySpeech" | "manyVoices"
  | "notClear" | "loadDemo" | "speakerUnknown" | "listening" | "decisionN" | "readAloud"
  | "gramSabha" | "answerByVoice" | "thanks"
  | "tagline" | "name" | "panchayat" | "date" | "venue" | "agenda" | "meetingLanguage"
  | "sendNotice" | "saveNoNotice" | "useLocation" | "locationSaved" | "sealCode" | "verifyBtn"
  | "same" | "changed" | "openMeeting" | "minutes" | "backToMeeting" | "voiceCommands" | "copyMinutes"
  | "scheduled" | "recording" | "readbackStatus" | "demoBanner"
  | "speakers" | "photos" | "gaps" | "notVoted" | "photoStart" | "photoMiddle" | "photoEnd" | "resume" | "skip" | "anonymous" | "objection" | "proposal" | "noDecisions" | "notLockedYet" | "everyone" | "onlySpeakers" | "offlineSaved" | "cardRetry" | "addHint";

const hi: Record<Key, string> = {
  next: "अगला वक्ता", repeat: "दोबारा", decisions: "फ़ैसले",
  sayNext: 'बोलिए: "अगला वक्ता"', agree: "सहमत हैं?", yes: "हाँ", no: "ना",
  silent: "चुप", unclearAsk: "साफ़ नहीं · फिर पूछें", roomOrTap: "कमरा बोले, या दबाएँ",
  locked: "सभा बंद", sendAll: "सबको सुनाएँ", check: "जाँच ज़रूरी",
  newMeeting: "नई सभा", pastMeetings: "पिछली सभाएँ", voters: "मतदाता सूची",
  language: "भाषा", verify: "सील जाँचें", help: "मदद", logout: "लॉग आउट",
  menu: "मेनू", start: "सभा शुरू करें", lock: "सभा बंद करें",
  wereYouThere: "क्या आप आए थे?", reading: "सुना रहे हैं…",
  speakLanguage: "अपनी भाषा का नाम बोलें", ok: "ठीक है", mobile: "मोबाइल नंबर",
  continue: "आगे", otpBySpeech: "OTP बोलकर भी भर सकते हैं", manyVoices: "कई आवाज़ें",
  notClear: "साफ़ नहीं", loadDemo: "डेमो सभा खोलें", speakerUnknown: "नाम बताइए",
  listening: "सुन रहे हैं", decisionN: "फ़ैसला", readAloud: "सुनाएँ",
  gramSabha: "ग्राम सभा", answerByVoice: "या बोलकर जवाब दें", thanks: "धन्यवाद",
  tagline: "हर ग्राम सभा की आवाज़", name: "नाम", panchayat: "ग्राम पंचायत", date: "तारीख", venue: "जगह",
  agenda: "विषय (कॉमा से अलग)", meetingLanguage: "सभा की भाषा", sendNotice: "नोटिस भेजें",
  saveNoNotice: "बिना नोटिस सहेजें", useLocation: "मेरी लोकेशन को जगह बनाएँ", locationSaved: "लोकेशन सहेजी ✓",
  sealCode: "सील कोड", verifyBtn: "जाँचें", same: "सही है", changed: "बदला गया", openMeeting: "सभा खोलें",
  minutes: "कार्यवृत्त", backToMeeting: "सभा पर लौटें", voiceCommands: "बोलकर आदेश",
  copyMinutes: "कार्यवृत्त की प्रति (कोई शब्द बदलकर देखें)",
  scheduled: "तय", recording: "रिकॉर्डिंग", readbackStatus: "फ़ैसले सुनाना", demoBanner: "डेमो मोड",
  speakers: "वक्ता", photos: "फ़ोटो", gaps: "रिकॉर्डिंग में अंतराल", notVoted: "पर वोट बाकी", photoStart: "फ़ोटो 1 · शुरू", photoMiddle: "फ़ोटो 2 · बीच", photoEnd: "फ़ोटो 3 · अंत", resume: "जारी रखें", skip: "छोड़ें", anonymous: "अनाम", objection: "आपत्ति", proposal: "प्रस्ताव", noDecisions: "अभी कोई फ़ैसला नहीं।", notLockedYet: "सभा अभी बंद नहीं हुई।", everyone: "सूची में सभी", onlySpeakers: "सिर्फ़ बोलने वाले", offlineSaved: "ऑफ़लाइन: आवाज़ सहेजी, लिखित बाद में", cardRetry: "कार्ड तैयार नहीं, ऑनलाइन होने पर फिर कोशिश होगी",
  addHint: 'अध्यक्ष "प्रस्ताव: …" बोलें तो फ़ैसला जुड़ेगा',
};

const mr: Partial<Record<Key, string>> = {
  next: "पुढचा वक्ता", repeat: "पुन्हा", decisions: "निर्णय",
  sayNext: 'बोला: "पुढचा वक्ता"', agree: "सहमत आहात?", yes: "हो", no: "नाही",
  locked: "सभा बंद", sendAll: "सर्वांना ऐकवा", wereYouThere: "तुम्ही आला होता का?",
  reading: "ऐकवत आहोत…", listening: "ऐकत आहोत", decisionN: "निर्णय", readAloud: "ऐकवा",
};

const ta: Partial<Record<Key, string>> = {
  next: "அடுத்த பேச்சாளர்", repeat: "மீண்டும்", decisions: "முடிவுகள்",
  agree: "ஒப்புக்கொள்கிறீர்களா?", yes: "ஆமாம்", no: "இல்லை",
  wereYouThere: "நீங்கள் வந்தீர்களா?", listening: "கேட்கிறோம்",
};

const bn: Partial<Record<Key, string>> = {
  next: "পরের বক্তা", repeat: "আবার", decisions: "সিদ্ধান্ত",
  agree: "রাজি?", yes: "হ্যাঁ", no: "না", wereYouThere: "আপনি কি এসেছিলেন?",
};

const en: Partial<Record<Key, string>> = {
  next: "Next speaker", repeat: "Repeat", decisions: "Decisions",
  sayNext: 'Say: "Next speaker"', agree: "Agree?", yes: "Yes", no: "No",
  silent: "No reply", unclearAsk: "Not clear · ask again", roomOrTap: "Room speaks, or tap",
  locked: "Meeting locked", sendAll: "Send to everyone", check: "Needs checking",
  newMeeting: "New meeting", pastMeetings: "Past meetings", voters: "Voter list",
  language: "Language", verify: "Check a seal", help: "Help", logout: "Log out",
  menu: "Menu", start: "Start meeting", lock: "Lock meeting", wereYouThere: "Were you there?",
  reading: "Reading aloud…", speakLanguage: "Say your language", ok: "OK",
  mobile: "Mobile number", continue: "Continue", otpBySpeech: "You can also speak the OTP",
  manyVoices: "Many voices", notClear: "Not clear", loadDemo: "Open demo meeting",
  speakerUnknown: "Say your name", listening: "Listening", decisionN: "Decision", readAloud: "Read aloud",
  gramSabha: "Gram Sabha", answerByVoice: "Or answer by voice", thanks: "Thank you",
  tagline: "Every Gram Sabha's voice", name: "Name", panchayat: "Gram Panchayat", date: "Date", venue: "Venue",
  agenda: "Agenda (comma separated)", meetingLanguage: "Meeting language", sendNotice: "Send notice",
  saveNoNotice: "Save without notice", useLocation: "Use my location as venue", locationSaved: "Location saved ✓",
  sealCode: "Seal code", verifyBtn: "Check", same: "Same", changed: "Changed", openMeeting: "Open meeting",
  minutes: "Minutes", backToMeeting: "Back to the meeting", voiceCommands: "Voice commands",
  copyMinutes: "Copy of the minutes (try changing a word)",
  scheduled: "Scheduled", recording: "Recording", readbackStatus: "Read back", demoBanner: "Demo mode",
  speakers: "speakers", photos: "photos", gaps: "recording gaps", notVoted: "not voted yet", photoStart: "Photo 1 · start", photoMiddle: "Photo 2 · middle", photoEnd: "Photo 3 · end", resume: "Resume", skip: "Skip", anonymous: "Anonymous", objection: "Objection", proposal: "Proposal", noDecisions: "No decisions yet.", notLockedYet: "Not locked yet.", everyone: "Everyone on the list", onlySpeakers: "Only those who spoke", offlineSaved: "Offline: audio saved, transcript later.", cardRetry: "Card not ready. It will retry when online.",
  addHint: 'The chair says "Prastav: …" to add one.',
};

const TABLES: Partial<Record<LangCode, Partial<Record<Key, string>>>> = {
  "hi-IN": hi, "mr-IN": mr, "ta-IN": ta, "bn-IN": bn, "en-IN": en,
};

/** UI string in the given language, falling back to the generated table, then Hindi. */
export function t(lang: LangCode, key: Key): string {
  return TABLES[lang]?.[key] ?? GENERATED[lang]?.[key] ?? hi[key];
}
