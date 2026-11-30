# Gram Awaaz — Build plan

Status as of 30 Nov 2026. Build due 30 Nov 11:59 pm (Round 2), finale 13 Dec.

**Round 2 submission (from the dashboard):** public GitHub repo that starts with `docker compose up` and no keys · YouTube demo ≤ 3 min · pitch deck PDF (text, not pictures: problem and solution, users, dependencies, launch plan) · live link optional. It is a working prototype, not a full product. Submit once.

**Tested (30 Nov):** `npm test` (22 core tests), live Sarvam + Gemini (`gemini-3.5-flash-lite`, about 1 s) for cards, yes/no and minutes, and the full browser flow: login → demo meeting → read-back (haan/nahi) → lock → attendance check → villager reply → seal verify, including tamper detection. Docker starts with no `.env`. Not tested: the microphone and real voices on a phone.

**Where things stood on 27 Nov:** milestones M0–M9 are built. The whole flow runs end to end in **demo mode** (no API keys), tested in a headless phone-size browser: login → demo meeting → recording → read-back vote → lock → attendance check → villager reply → seal check, with no browser errors. What's left is plugging in real keys, testing on a real Android phone with real voices, and rehearsing.

## 1. Run it

```bash
npm install
cp .env.example .env.local   # optional: leave keys empty for demo mode
npm run dev                  # http://localhost:3000
```

On your phone (same Wi-Fi): `npm run dev -- -H 0.0.0.0`, then open `http://<laptop-ip>:3000`. The microphone needs HTTPS on a phone, so for real phone tests deploy to Vercel (section 4) or use a tunnel (`npx localtunnel --port 3000`).

Every service with no key runs as a mock, and a yellow "Demo mode" strip says which:

| Service | Without a key | With a key |
| --- | --- | --- |
| Sarvam (speech, translate, voice) | Cycles 5 scripted demo turns; browser speech for read-back | Real transcription of Hindi, Marathi, Tamil and 8 more |
| LLM (cards, commands, yes/no, minutes) | Rule-based: names, wards, "prastav", "virodh", haan/nahi | Gemini reads any phrasing in any language |
| Supabase | In-memory store (dev only, resets on restart) | Seals and attendance replies shared across phones |
| Twilio | Messages logged to the terminal | Real WhatsApp messages to sandbox phones |

## 2. Milestones

| # | Milestone | Status | Where |
| --- | --- | --- | --- |
| M0 | Scaffold, Design D, schema, env | Done | `src/app/layout.tsx`, `globals.css`, `supabase/migrations` |
| M1 | Record per speaker turn, speech-to-text | Done | `src/lib/recorder.ts`, `api/stt` |
| M2 | Speaker cards (name, ward, language, translation) | Done | `api/card`, `lib/server/llm.ts` |
| M3 | Decisions, read-back, haan/nahi vote | Done | `meeting/[id]/readback`, `api/vote`, `api/tts` |
| M4 | Seal, QR, public verify page | Done | `lib/seal.ts`, `api/seal`, `verify` |
| M5 | "Kya aap aaye the?" check + summary | Done | `api/attendance/*`, `api/summary`, `r/[token]` |
| M6 | Meeting page with computed red flags | Done | `meeting/[id]`, `lib/flags.ts` |
| M7 | Voice commands with backup buttons | Done | `lib/commands.ts`, live screen |
| M8 | Offline-first storage, error states | Done | `lib/db.ts` (IndexedDB), `useMeeting.ts` |
| M9 | Demo data, login, language, menu | Done | `lib/demo.ts`, `login`, `language`, `menu` |

## 3. Day-by-day from here

**27 Nov (today)**
- [ ] Read the Round 2 problem. If it isn't civic, follow `docs/PLAN.md` → "Round 2 playbook": keep the core (named turns → transcript → structured record → read-back → seal) and swap the record type.
- [ ] Get keys: Sarvam, Gemini, Supabase (run `supabase/migrations/0001_init.sql`), Twilio (join the WhatsApp Sandbox from 2–3 phones).
- [ ] Fill `.env.local`, restart, check the yellow strip is gone.

**28 Nov: real voices**
- [ ] Deploy to Vercel; open on a cheap Android phone in Chrome.
- [ ] Record 3 real people (Hindi, Marathi, Tamil). Check names, wards and translations on the cards.
- [ ] Say "Agla vakta", "Dobara", "Faisle sunao", "Sabha band karo" and check each works. Add any phrasing that fails to `src/lib/commands.ts`.
- [ ] Read-back: check the room's "haan"/"ho" is classified correctly from 2 m away.

**29 Nov: the village loop**
- [ ] Set the Twilio sandbox webhook (section 4). Lock a meeting, send the check, reply "nahi" by text and by voice note.
- [ ] Open `/verify`, change one word, confirm it turns red.
- [ ] Submit Round 1 Activity 3 if not done (closes 29 Nov).

**30 Nov: polish and submit**
- [ ] Put the team's phones in `NEXT_PUBLIC_DEMO_PHONES`.
- [ ] Record the demo video (script below) and submit the build.

**If behind, cut in this order:** voice commands (buttons stay) → crowd photos → voice summary → offline sync. Never cut read-back, the seal or the attendance check.

## 4. Deploy

1. Push to GitHub, import into Vercel, add the same env vars.
2. Twilio console → Messaging → Try it out → WhatsApp Sandbox → "When a message comes in": `https://<your-app>.vercel.app/api/attendance/webhook` (POST).
3. Supabase: SQL editor → paste `supabase/migrations/0001_init.sql` → Run.

## 5. Demo script (3 minutes)

1. Problem: "68 people came. The register said 183."
2. Home → **डेमो सभा खोलें** → Resume. Three speakers (Marathi, Tamil, Hindi); say **"Agla vakta"** between them.
3. **फ़ैसले** → each decision is read aloud; the room says "haan".
4. **सभा बंद करें** → seal code appears.
5. Tap **"क्या आप आए थे?"** → a judge's phone gets the question → they tap **ना** → the meeting shows **जाँच ज़रूरी**.
6. **सील जाँचें** → change one word → **Changed · बदला गया**.
7. Close: "We can't stop a sarpanch from faking a meeting. We make sure the 170 people he faked find out the same day."

## 6. Known limits (say these honestly if asked)

- Login saves the operator on the phone; real OTP needs an SMS provider.
- The in-memory store is for local dev only; use Supabase for anything shared.
- Speaker identity comes from people saying their name, not voice biometrics.
- Tribal dialects (Bhili, Gondi) are not recognised; the audio is kept and marked.
- The seal proves the minutes weren't changed after locking; it does not prove the meeting happened. Attendance calls, photos and GPS cover that.
- WhatsApp Sandbox only reaches phones that joined it; a real rollout needs approved templates.

## 7. After the hackathon

Real OTP login · upload audio to Supabase storage · per-voter attendance from the paper register (photo + count) · IVR calls for basic phones · Bhashini for more languages · panchayat-level dashboard for NGOs.
