"use client";

import { openDB, type IDBPDatabase } from "idb";
import type { Meeting } from "./types";

// Local-first storage on the phone. Meetings and audio live here first, so a
// meeting never depends on signal. Sync to the server happens separately.

interface Schema {
  meetings: { key: string; value: Meeting };
  blobs: { key: string; value: Blob };
  settings: { key: string; value: unknown };
}

let dbPromise: Promise<IDBPDatabase<Schema>> | null = null;

function db() {
  if (!dbPromise) {
    dbPromise = openDB<Schema>("gram-awaaz", 1, {
      upgrade(d) {
        d.createObjectStore("meetings");
        d.createObjectStore("blobs");
        d.createObjectStore("settings");
      },
    });
  }
  return dbPromise;
}

export async function saveMeeting(m: Meeting): Promise<void> {
  await (await db()).put("meetings", m, m.id);
}

export async function getMeeting(id: string): Promise<Meeting | undefined> {
  return (await db()).get("meetings", id);
}

export async function listMeetings(): Promise<Meeting[]> {
  const all = await (await db()).getAll("meetings");
  return all.sort((a, b) => b.date.localeCompare(a.date));
}

export async function deleteMeeting(id: string): Promise<void> {
  await (await db()).delete("meetings", id);
}

export async function putBlob(key: string, blob: Blob): Promise<void> {
  await (await db()).put("blobs", blob, key);
}

export async function getBlob(key: string): Promise<Blob | undefined> {
  return (await db()).get("blobs", key);
}

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const v = await (await db()).get("settings", key);
  return (v as T | undefined) ?? fallback;
}

export async function setSetting(key: string, value: unknown): Promise<void> {
  await (await db()).put("settings", value, key);
}

export function newId(prefix = ""): string {
  return prefix + crypto.randomUUID().replace(/-/g, "").slice(0, 12);
}
