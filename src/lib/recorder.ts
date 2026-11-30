"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Records the microphone in short, self-contained chunks (each one a complete
// webm file that Sarvam can decode on its own). Restarting MediaRecorder per
// chunk keeps every chunk under the 30-second speech-to-text limit and lets
// short phrases ("Agla vakta") be recognised as commands within seconds.

export interface ChunkInfo {
  blob: Blob;
  startedAt: string;
  endedAt: string;
  peakLevel: number; // 0..1, loudest moment in the chunk
}

export function useChunkRecorder(onChunk: (c: ChunkInfo) => void, chunkMs = 8000) {
  const [recording, setRecording] = useState(false);
  const [level, setLevel] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeRef = useRef(false);
  const peakRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const onChunkRef = useRef(onChunk);
  useEffect(() => { onChunkRef.current = onChunk; }, [onChunk]);
  const startChunkRef = useRef<() => void>(() => {});

  const startChunk = useCallback(() => {
    const stream = streamRef.current;
    if (!stream || !activeRef.current) return;
    const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "";
    const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    const parts: Blob[] = [];
    const startedAt = new Date().toISOString();
    peakRef.current = 0;
    rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
    rec.onstop = () => {
      const blob = new Blob(parts, { type: rec.mimeType || "audio/webm" });
      if (blob.size > 0) onChunkRef.current({ blob, startedAt, endedAt: new Date().toISOString(), peakLevel: peakRef.current });
      if (activeRef.current) startChunkRef.current();
    };
    rec.start();
    recRef.current = rec;
    timerRef.current = setTimeout(() => rec.state === "recording" && rec.stop(), chunkMs);
  }, [chunkMs]);
  useEffect(() => { startChunkRef.current = startChunk; }, [startChunk]);

  const start = useCallback(async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      streamRef.current = stream;
      // Level meter for "too quiet" warnings.
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const buf = new Uint8Array(analyser.fftSize);
      let lastLevelAt = 0;
      let lastLevel = -1;
      const tick = () => {
        analyser.getByteTimeDomainData(buf);
        let max = 0;
        for (const v of buf) max = Math.max(max, Math.abs(v - 128) / 128);
        peakRef.current = Math.max(peakRef.current, max);
        // Update the UI at ~12 Hz in coarse steps; 60 Hz re-renders made the screen flicker.
        const now = performance.now();
        const q = Math.round(max * 10) / 10;
        if (now - lastLevelAt >= 80 && q !== lastLevel) { lastLevelAt = now; lastLevel = q; setLevel(q); }
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
      activeRef.current = true;
      setRecording(true);
      startChunk();
    } catch (e) {
      setError((e as Error).message || "Microphone not available");
    }
  }, [startChunk]);

  /** Ends the current chunk now (e.g. on "Next speaker") and keeps recording. */
  const cut = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (recRef.current?.state === "recording") recRef.current.stop();
  }, []);

  const stop = useCallback(() => {
    activeRef.current = false;
    if (timerRef.current) clearTimeout(timerRef.current);
    if (recRef.current?.state === "recording") recRef.current.stop();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setRecording(false);
    setLevel(0);
  }, []);

  useEffect(() => () => stop(), [stop]);

  return { recording, level, error, start, stop, cut };
}

/** Records one fixed-length clip, e.g. the room's yes/no answer. */
export async function recordClip(ms: number): Promise<Blob> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const rec = new MediaRecorder(stream);
  const parts: Blob[] = [];
  rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
  const done = new Promise<Blob>((resolve) => {
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      resolve(new Blob(parts, { type: rec.mimeType || "audio/webm" }));
    };
  });
  rec.start();
  setTimeout(() => rec.state === "recording" && rec.stop(), ms);
  return done;
}
