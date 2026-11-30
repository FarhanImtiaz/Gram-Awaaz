import type { Flag, Meeting } from "./types";

// Flags are computed on every load, never stored, so nobody can switch one off.

const DAY = 24 * 60 * 60 * 1000;

function distanceM(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function distinctSpeakers(m: Meeting): number {
  const names = new Set(
    m.turns.filter((t) => !t.isCrosstalk).map((t) => (t.speakerName ?? `anon-${t.id}`).toLowerCase()),
  );
  return names.size;
}

export function computeFlags(m: Meeting, currentHash: string | null): Flag[] {
  const flags: Flag[] = [];
  const listed = m.attendanceListed.length;

  const replies = m.attendance.filter((a) => a.source === "listed");
  const noCount = replies.filter((a) => a.reply === "no").length;
  if (replies.length > 0 && noCount / replies.length > 0.2) {
    flags.push({ id: "no-replies", severity: "red", text: `${noCount} of ${replies.length} listed people said they were not there` });
  }

  if (!m.announcedAt) {
    flags.push({ id: "not-announced", severity: "red", text: "Meeting was not announced in advance" });
  } else if (new Date(m.date).getTime() - new Date(m.announcedAt).getTime() < 7 * DAY) {
    flags.push({ id: "short-notice", severity: "red", text: "Announced less than 7 days before" });
  }

  const startPhoto = m.photos.find((p) => p.label === "start") ?? m.photos[0];
  if (m.venueLat != null && m.venueLng != null && startPhoto?.lat != null && startPhoto.lng != null) {
    const d = distanceM(m.venueLat, m.venueLng, startPhoto.lat, startPhoto.lng);
    if (d > 500) flags.push({ id: "venue", severity: "red", text: `Recorded ${Math.round(d)} m from the announced venue` });
    else flags.push({ id: "venue-ok", severity: "ok", text: "Venue location matches" });
  }

  const speakers = distinctSpeakers(m);
  if (listed > 0 && speakers > 0 && listed > speakers * 3) {
    flags.push({ id: "attendance-gap", severity: "red", text: `${listed} names listed, ${speakers} voices heard` });
  }

  for (const g of m.gaps) {
    const mins = (new Date(g.to).getTime() - new Date(g.from).getTime()) / 60000;
    if (mins > 2) flags.push({ id: `gap-${g.from}`, severity: "red", text: `Recording paused ${Math.round(mins)} minutes` });
  }

  if (m.seal && currentHash && currentHash !== m.seal.sha256) {
    flags.push({ id: "tampered", severity: "red", text: "Changed after locking" });
  }

  return flags;
}
