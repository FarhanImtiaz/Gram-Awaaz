"use client";

import { useSyncExternalStore } from "react";
import type { LangCode } from "./types";

// Small per-phone settings kept in localStorage: who is operating the phone
// and which language the app speaks.

export interface Operator {
  name: string;
  phone: string;
  role: string;
  panchayat: string;
}

export interface Settings {
  uiLang: LangCode;
  operator: Operator | null;
}

const KEY = "gram-awaaz-settings";
const DEFAULTS: Settings = { uiLang: "hi-IN", operator: null };

export function readSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

export function writeSettings(patch: Partial<Settings>): Settings {
  const next = { ...readSettings(), ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // storage unavailable: settings last for this page only
  }
  window.dispatchEvent(new Event("ga-settings"));
  return next;
}

let cachedRaw: string | null | undefined;
let cached: Settings = DEFAULTS;
function snapshot(): Settings {
  let raw: string | null = null;
  try { raw = localStorage.getItem(KEY); } catch { /* unavailable */ }
  if (raw !== cachedRaw) { cachedRaw = raw; cached = readSettings(); }
  return cached;
}
function subscribe(cb: () => void) {
  window.addEventListener("ga-settings", cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener("ga-settings", cb); window.removeEventListener("storage", cb); };
}
const noop = () => () => {};

/** [settings, save, ready]. `ready` is false during server render. */
export function useSettings(): [Settings, (p: Partial<Settings>) => void, boolean] {
  const s = useSyncExternalStore(subscribe, snapshot, () => DEFAULTS);
  const ready = useSyncExternalStore(noop, () => true, () => false);
  return [s, (p) => { writeSettings(p); }, ready];
}
