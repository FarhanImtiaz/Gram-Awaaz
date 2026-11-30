@AGENTS.md

# Gram Awaaz — notes for Claude Code

Read `docs/PLAN.md` (the idea, data model, screens, prompts) and `docs/BUILD_PLAN.md` (status and what's next) before changing anything.

## Commands

- `npm run dev` — dev server (demo mode with no keys)
- `npx tsc --noEmit`, `npm run lint`, `npm test`, and (after `npm run build`) `npm run test:api` and `npm run test:e2e` — must all pass before you finish
- `docker compose up --build` — must start with no `.env` (hackathon judges run it this way)
- `npm run build` — production build

## Rules

- **Design D only:** off-white `bg-ground`, ink `text-ink`, voice blue `voice`, yes green `yes`, no red `no`, highlight `mark`. One main action per screen (`btn-main`), secondary `btn-line` / `btn-voice`, buttons at least 64 px tall, as few words as possible, screen text in the meeting language via `t()` in `src/lib/i18n.ts`.
- **Voice first, buttons as backup:** every new action needs a spoken command in `src/lib/commands.ts` and a button.
- **Every phrase the phone speaks** goes in `src/lib/templates.ts`, not inline.
- **Never send API keys to the browser.** Sarvam, LLM, Supabase and Twilio are only called from `src/lib/server/*` through `src/app/api/*`.
- **Every service must keep working with no key** (mock mode), so the demo never breaks.
- **The seal:** anything that appears in the minutes must be in `sealPayload()` in `src/lib/seal.ts`; anything that changes after locking (replies, SMS list) must not be.
- **Flags are computed, never stored** (`src/lib/flags.ts`).
- Next.js 16 with Cache Components: pages that read URL params or the clock need a `<Suspense>` boundary (see `src/app/meeting/[id]/layout.tsx`).
