# Gram Awaaz

**Voice-recorded, sealed, multilingual Gram Sabha minutes.** One phone records the village meeting one speaker at a time, writes the minutes, reads every decision back in the village's language for a spoken yes/no, seals the record, and asks everyone on the attendance list "Kya aap aaye the?" so a faked meeting is caught the same day.

Built for India Runs on Voice (Scaler × Wispr Flow), civic services track. Live demo (demo mode, no keys): https://gram-awaaz.vercel.app

## Quick start

**With Docker (no keys needed):**

```bash
docker compose up --build   # then open http://localhost:3000
```

The app starts in **demo mode** with no `.env` file: speech, AI and WhatsApp are scripted mocks, and a yellow strip says which. To use the real services, copy `.env.example` to `.env`, fill in `SARVAM_API_KEY` and `GEMINI_API_KEY` (the others are optional), and run it again.

**Without Docker:**

```bash
npm install
npm run dev        # http://localhost:3000, works with no API keys (demo mode)
```

Then: log in with any name and number → **डेमो सभा खोलें** (open demo meeting).

Add real services by copying `.env.example` to `.env.local`. Full setup, deploy steps, schedule and demo script: **[docs/BUILD_PLAN.md](docs/BUILD_PLAN.md)**. The full idea, threat model and pitch: **[docs/PLAN.md](docs/PLAN.md)**.

## Tech stack and APIs

| Layer | What we use |
| --- | --- |
| App | Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4 |
| On the phone | IndexedDB (`idb`) so a meeting survives no signal; MediaRecorder for audio; the browser's own speech voice as a fallback; `qrcode` for the seal QR; Noto Sans and Hind fonts for 11 scripts |
| Speech and language | **Sarvam AI**: speech-to-text (`saaras:v4`), translate, text-to-speech (`bulbul:v3`) |
| Understanding | **Google Gemini** (`gemini-3.5-flash-lite`, backup `gemini-3.1-flash-lite`) in JSON mode: speaker cards, yes/no answers, minutes. A rule-based parser takes over if Gemini fails |
| Attendance check | **Twilio** WhatsApp API ("Were you there?"), with reply links for each listed voter |
| Storage | **Supabase** (Postgres via `supabase-js`) for seals and replies; in-memory store when no key is set |
| Seal | SHA-256 over the minutes (`src/lib/seal.ts`) |
| Hosting | Docker (`docker compose up`) and Vercel |
| Tests | `node:test` (unit and API) and Playwright with system Chrome (browser tests with a fake microphone) |

Every external service is optional: with no key the app uses a scripted stand-in (demo mode). Keys are read only on the server, never sent to the browser.

The app's own API routes (`src/app/api/*`): `status`, `stt`, `card`, `vote`, `minutes`, `seal`, `tts`, `summary`, `sync`, and `attendance` (send, reply, status, webhook).

## Tests

```bash
npm test            # 26 unit tests: seal, red flags, voice commands in 11 languages, translations, spoken prompts
npm run build
npm run test:api    # 52 test cases (30 test blocks, some run once per input): every API route, good and bad input, demo mode
npm run test:e2e    # 29 tests: drives the real app in Chrome with a fake microphone, every screen and button
npm run test:all    # all three (needs Google Chrome; set CHROME_PATH if it is not at /usr/bin/google-chrome)
```

The API and browser tests start their own server with every key switched off, so they never use API credits.

## Languages

The screens and everything the phone says aloud (read-back, attendance question, notice, "please say that again") are hand-written in Hindi, Marathi, Bengali, Tamil, Telugu, Kannada, Odia, Gujarati, Punjabi, Malayalam and English. The meeting language can be changed at any time from the drop-down on the live screen, in case the panchayat decides its main language is not Hindi. The Telugu, Kannada, Gujarati, Punjabi, Malayalam and Odia wording was written by an AI and should be checked by a native speaker.

Voice commands work in many spellings and languages, for example "Agla vakta", "Dobara" / "Dubara bolein" / "Phir se bolo", "Faisle sunao" and "Sabha band karo".

## Stack

- **App:** Next.js 16 (App Router) as an installable mobile web app (PWA). No app store: judges and villagers open a link.
- **On the phone:** IndexedDB for meetings and audio (works offline), MediaRecorder in 8-second chunks.
- **Voice and language:** Sarvam AI (speech-to-text with auto language detection, translation, Bulbul voice).
- **AI:** Google Gemini for speaker cards, commands, yes/no and minutes.
- **Server:** Next.js route handlers, Supabase (seals, attendance replies), Twilio WhatsApp Sandbox.
- **Design:** Design D · Saaf Awaaz (high contrast, big buttons, few words), Hind + Noto Sans for 10 Indian scripts, self-hosted.

## Layout

```
src/app/                 screens (login, language, menu, meeting/*, verify, r/[token]) and api/*
src/lib/                 types, seal, flags, commands, i18n, templates, recorder, IndexedDB
src/lib/server/          Sarvam, LLM, Supabase/memory store, Twilio (server only)
supabase/migrations/     database setup
docs/                    plan and build plan
```
