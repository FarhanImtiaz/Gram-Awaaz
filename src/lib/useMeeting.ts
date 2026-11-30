"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getMeeting, saveMeeting } from "./db";
import type { Meeting } from "./types";

/** Loads a meeting from the phone and saves every change straight back, so
 *  nothing is lost if the page closes or the battery dies. Also backs it up to
 *  the server (text only) when online. */
export function useMeeting(id: string) {
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [missing, setMissing] = useState(false);
  const ref = useRef<Meeting | null>(null);

  useEffect(() => {
    let alive = true;
    getMeeting(id).then((m) => {
      if (!alive) return;
      if (m) { ref.current = m; setMeeting(m); } else setMissing(true);
    });
    return () => { alive = false; };
  }, [id]);

  const update = useCallback(async (fn: (m: Meeting) => Meeting) => {
    if (!ref.current) return;
    const next = fn(structuredClone(ref.current));
    ref.current = next;
    setMeeting(next);
    await saveMeeting(next);
    if (typeof navigator !== "undefined" && navigator.onLine) {
      fetch("/api/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ meeting: next }) }).catch(() => {});
    }
    return next;
  }, []);

  /** Latest value without waiting for a re-render (for async callbacks). */
  const latest = useCallback(() => ref.current, []);

  return { meeting, missing, update, latest };
}
