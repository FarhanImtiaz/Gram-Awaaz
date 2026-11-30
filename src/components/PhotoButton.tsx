"use client";

import { useRef, useState } from "react";
import { Camera, Check } from "./icons";
import { newId, putBlob } from "@/lib/db";
import { sha256Hex } from "@/lib/seal";
import type { Photo } from "@/lib/types";

function position(): Promise<{ lat: number | null; lng: number | null }> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) return resolve({ lat: null, lng: null });
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => resolve({ lat: null, lng: null }),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  });
}

/** Takes one crowd photo with the phone camera, stamps time + GPS and hashes
 *  it so it can be sealed with the minutes. */
export function PhotoButton({ label, done, onPhoto, text }: { label: Photo["label"]; done: boolean; onPhoto: (p: Photo) => void; text: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <input
        ref={input}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          setBusy(true);
          const key = newId("photo-");
          const [sha256, pos] = await Promise.all([sha256Hex(await file.arrayBuffer()), position()]);
          await putBlob(key, file);
          onPhoto({ key, label, takenAt: new Date().toISOString(), sha256, ...pos });
          setBusy(false);
        }}
      />
      <button className={done ? "btn-line border-yes text-yes" : "btn-line"} disabled={busy} onClick={() => input.current?.click()}>
        {done ? <Check size={24} /> : <Camera size={24} />} {text}
      </button>
    </>
  );
}
