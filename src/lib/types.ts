// Core data model. Mirrors supabase/migrations/0001_init.sql.

export type LangCode =
  | "hi-IN" | "mr-IN" | "bn-IN" | "ta-IN" | "te-IN" | "kn-IN"
  | "ml-IN" | "gu-IN" | "pa-IN" | "od-IN" | "en-IN";

export type MeetingStatus = "scheduled" | "recording" | "readback" | "locked";

export interface Voter {
  id: string;
  name: string;
  ward: string;
  phone: string; // E.164, e.g. +919876543210
  language: LangCode;
}

export interface Turn {
  id: string;
  order: number;
  speakerName: string | null;
  ward: string | null;
  languageDetected: string | null;
  transcript: string;
  translation: string | null;
  summary: string | null;
  confidence: number | null;
  isCrosstalk: boolean;
  isObjection: boolean;
  anonymous: boolean;
  isProposal: boolean;
  proposalText: string | null;
  audioKeys: string[]; // IndexedDB blob keys, one per chunk
  startedAt: string;
  endedAt: string | null;
}

export type ReadbackResult = "approved" | "rejected" | "unclear" | "pending";

export interface Decision {
  id: string;
  text: string;
  proposerTurnId: string | null;
  proposerName: string | null;
  result: ReadbackResult;
  voteTranscript: string | null;
}

export interface Gap {
  from: string;
  to: string;
}

export interface Photo {
  key: string; // IndexedDB blob key
  takenAt: string;
  lat: number | null;
  lng: number | null;
  sha256: string;
  label: "start" | "middle" | "end";
}

export type ConfirmReply = "yes" | "no" | "none";

export interface AttendanceRow {
  voterId: string;
  name: string;
  phone: string;
  language: LangCode;
  source: "spoke" | "listed";
  reply: ConfirmReply;
}

export interface Seal {
  sha256: string;
  shortCode: string;
  createdAt: string;
  lat: number | null;
  lng: number | null;
  smsSentTo: string[];
}

export interface Minutes {
  summary60s: string;
  demands: { by: string; ward: string | null; text: string }[];
  decisions: { text: string; proposer: string | null; result: ReadbackResult }[];
  objections: { by: string; text: string }[];
  unclear: { at: string; note: string }[];
}

export interface Meeting {
  id: string;
  village: string;
  date: string; // ISO date
  venue: string;
  venueLat: number | null;
  venueLng: number | null;
  agenda: string[];
  meetingLanguage: LangCode;
  announcedAt: string | null;
  status: MeetingStatus;
  voters: Voter[];
  attendanceListed: string[]; // voter ids claimed present (register)
  turns: Turn[];
  decisions: Decision[];
  gaps: Gap[];
  photos: Photo[];
  minutes: Minutes | null;
  seal: Seal | null;
  attendance: AttendanceRow[];
  recordingStartedAt: string | null;
  recordingEndedAt: string | null;
  isDemo: boolean;
}

export interface Flag {
  id: string;
  severity: "red" | "ok";
  text: string; // plain words, shown in the meeting language where possible
}
