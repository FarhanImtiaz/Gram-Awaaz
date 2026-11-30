import type { LangCode, Meeting, Turn, Voter } from "./types";

// A complete, locked demo meeting for the pitch, plus a blank-meeting factory.
// "Load demo" on Home opens it. Replace the two demo phone numbers with the
// team's own (joined to the Twilio WhatsApp Sandbox) before the live demo.

export function blankMeeting(id: string, meetingLanguage: LangCode): Meeting {
  return {
    id,
    village: "",
    date: new Date().toISOString().slice(0, 10),
    venue: "",
    venueLat: null,
    venueLng: null,
    agenda: [],
    meetingLanguage,
    announcedAt: null,
    status: "scheduled",
    voters: [],
    attendanceListed: [],
    turns: [],
    decisions: [],
    gaps: [],
    photos: [],
    minutes: null,
    seal: null,
    attendance: [],
    recordingStartedAt: null,
    recordingEndedAt: null,
    isDemo: false,
  };
}

const NAMES = ["Asha", "Baban", "Chhaya", "Dattu", "Eknath", "Gauri", "Hari", "Indu", "Jaya", "Kisan", "Lata", "Mohan", "Nanda", "Pandu", "Rekha", "Sakharam", "Tara", "Usha", "Vitthal", "Yamuna"];
const SURNAMES = ["Patil", "Jadhav", "Pawar", "Shinde", "More", "Kale", "Gaikwad", "Bhosale", "Deshmukh"];

function t(order: number, at: string, partial: Partial<Turn>): Turn {
  return {
    id: `demo-t${order}`,
    order,
    speakerName: null,
    ward: null,
    languageDetected: "hi-IN",
    transcript: "",
    translation: null,
    summary: null,
    confidence: 0.9,
    isCrosstalk: false,
    isObjection: false,
    anonymous: false,
    isProposal: false,
    proposalText: null,
    audioKeys: [],
    startedAt: at,
    endedAt: at,
    ...partial,
  };
}

export function demoMeeting(demoPhones: string[] = ["+910000000001", "+910000000002"]): Meeting {
  const day = "2026-10-02";
  const at = (hhmm: string) => `${day}T${hhmm}:00+05:30`;

  const voters: Voter[] = [];
  for (let i = 0; i < 182; i++) {
    voters.push({
      id: `v${i + 1}`,
      name: `${NAMES[i % NAMES.length]} ${SURNAMES[i % SURNAMES.length]}`,
      ward: String((i % 6) + 1),
      phone: `+9198${String(10000000 + i).slice(0, 8)}`,
      language: "mr-IN",
    });
  }
  voters[0] = { id: "v1", name: "Sunita Patil", ward: "3", phone: demoPhones[0], language: "mr-IN" };
  voters[1] = { id: "v2", name: "Murugan", ward: "2", phone: demoPhones[1] ?? demoPhones[0], language: "ta-IN" };

  const turns: Turn[] = [
    t(1, at("11:04"), { speakerName: "Sunita Patil", ward: "3", languageDetected: "mr-IN", transcript: "Main Sunita Patil, ward 3 se. Amchya ward madhe paanyachi taaki pahije, unhalyat paani nasta.", translation: "मैं सुनीता पाटिल, वार्ड 3 से। हमारे वार्ड में पानी की टंकी चाहिए, गर्मी में पानी नहीं रहता।", summary: "पानी की टंकी चाहिए" }),
    t(2, at("11:07"), { speakerName: "Murugan", ward: "2", languageDetected: "ta-IN", transcript: "Naan Murugan, ward 2. Engalukku road vendum, mazhai kaalathil nadakka mudiyala.", translation: "मैं मुरुगन, वार्ड 2। हमें सड़क चाहिए, बारिश में चल नहीं पाते।", summary: "सड़क चाहिए" }),
    t(3, at("11:10"), { isCrosstalk: true, transcript: "[many voices]", languageDetected: null }),
    t(4, at("11:12"), { anonymous: true, isObjection: true, transcript: "Main iska virodh karti hoon, naam mat likhiye. Pehle purani tanki theek karo.", translation: "मैं इसका विरोध करती हूँ। पहले पुरानी टंकी ठीक करो।", summary: "पहले पुरानी टंकी ठीक करो" }),
    t(5, at("11:15"), { speakerName: "Chair", isProposal: true, proposalText: "Ward 3: Paani ki tanki", transcript: "Prastav: ward 3 mein paani ki tanki." }),
    t(6, at("11:22"), { speakerName: "Chair", isProposal: true, proposalText: "Ward 2: Sadak", transcript: "Prastav: ward 2 mein sadak ki marammat." }),
  ];

  const listed = voters.map((v) => v.id);
  // 61 yes, 104 no, 17 no reply: demo data for the flags screen.
  const attendance = voters.map((v, i) => ({
    voterId: v.id,
    name: v.name,
    phone: v.phone,
    language: v.language,
    source: "listed" as const,
    reply: (i < 61 ? "yes" : i < 165 ? "no" : "none") as "yes" | "no" | "none",
  }));
  attendance[0].reply = "none";
  attendance[1].reply = "none";

  return {
    id: "demo",
    village: "Ramgaon",
    date: day,
    venue: "Panchayat bhawan",
    venueLat: 18.5204,
    venueLng: 73.8567,
    agenda: ["Paani", "Sadak"],
    meetingLanguage: "hi-IN",
    announcedAt: "2026-09-24T10:00:00+05:30",
    status: "recording",
    voters,
    attendanceListed: listed,
    turns,
    decisions: [
      { id: "d1", text: "Ward 3: Paani ki tanki", proposerTurnId: "demo-t5", proposerName: "Chair", result: "pending", voteTranscript: null },
      { id: "d2", text: "Ward 2: Sadak", proposerTurnId: "demo-t6", proposerName: "Chair", result: "pending", voteTranscript: null },
    ],
    gaps: [{ from: at("11:16"), to: at("11:20") }],
    photos: [],
    minutes: null,
    seal: null,
    attendance,
    recordingStartedAt: at("11:00"),
    recordingEndedAt: null,
    isDemo: true,
  };
}
