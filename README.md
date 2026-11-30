# Gram Awaaz

**Voice-recorded, sealed, multilingual Gram Sabha minutes.** One phone records the village meeting one speaker at a time, writes the minutes, reads every decision back in the village's language for a spoken yes/no, seals the record, and asks everyone on the attendance list "Kya aap aaye the?" so a faked meeting is caught the same day.

Built for India Runs on Voice (Scaler × Wispr Flow), civic services track.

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

## Tests

```bash
npm test           # seal, red flags, voice commands, translations (22 tests)
```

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
