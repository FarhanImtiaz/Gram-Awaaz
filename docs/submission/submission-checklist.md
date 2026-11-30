# Gram Awaaz: Round 2 submission checklist

Deadline: **30 Nov, 11:59 pm** (today). Submit **once**, and only you click the final submit button.

Status words: **DONE** = checked by a read-only command or by reading the file (the evidence column says which). **USER MUST DO** = only you can do it. **UNVERIFIED** = not checked, or claimed elsewhere but not re-checked here. Updated after the final test run on 30 Nov: rows marked VERIFIED were run, not just read.

## A. Organiser requirements

| # | Requirement | Status | Evidence / one-line reason |
| --- | --- | --- | --- |
| 1 | Public GitHub repo | **USER MUST DO** | Remote is `https://github.com/FarhanImtiaz/Gram-Awaaz` (`.git/config`) and is currently PRIVATE. GitHub, Settings, Danger Zone, **Change visibility, Make public**. Then open the link in a signed-out window to confirm. |
| 2 | Repo runs with `docker compose up`, no secret keys | **VERIFIED** | Fresh `git clone` into an empty folder, no `.env`: `docker compose up --build` built, started on port 3000, and `/`, `/login`, `/language`, `/menu`, `/help`, `/verify`, `/meeting/new` and `/api/status` all returned 200. `/api/status` showed every service as `mock`. |
| 3 | Pushed code is the final code | **USER MUST DO** | The final work is committed locally (6 commits). It is only on GitHub after you run `git push` (this machine cannot push). Check the GitHub page shows the newest commit, and that `docs/submission/` is there. |
| 4 | `.env.example` present | **DONE** | `/home/techiester83/Desktop/gram-awaaz/.env.example` exists: `SARVAM_API_KEY`, `GEMINI_API_KEY`, `SUPABASE_*`, `TWILIO_*` all empty; `NEXT_PUBLIC_DEMO_PHONES` holds two placeholder numbers (`+91987654321x`), no real key. Header says empty means demo mode. |
| 5 | No real keys committed | **VERIFIED** | All 6 commits scanned for Sarvam, Gemini, Google and Twilio key patterns: 0 hits. `.env.local` was never tracked (`git log --all --name-only`). `.gitignore` ignores `.env*` except `.env.example`. `.env.local` on disk still holds your two real keys: rotate them after the event. |
| 6 | About 300+ lines of own code | **DONE** | Hand-written `src/**/*.ts(x)`: 3,362 lines (`wc -l`), plus `tests/core.test.ts`, the SQL migration and CSS (4,495 lines in total with those). Excluded: `src/lib/i18n-strings.ts` (771 lines, machine-translated UI strings). Comfortably above 300. |
| 7 | Pitch deck PDF (text, key points) | **DONE, USER MUST REVIEW** | `docs/submission/pitch-deck.pdf`, 10 slides, selectable text (checked with `pdftotext`). Covers problem, solution, who it is for and how many, dependencies and what happens if each fails or gets costly, and the launch plan. Figures come from `docs/PLAN.md` and are labelled as not re-verified: skim them once. Rebuild from `pitch-deck.html` if you edit. |
| 8 | YouTube demo video, at most 3 minutes, public or unlisted | **WAITING FOR YOUR VOICE, then USER MUST UPLOAD** | Everything is ready except the voice. Read-along cut: `demo-video/gram-awaaz-practice.mp4`. Record scenes `s1` to `s9`, then `DEMO_AUDIO_DIR=<folder> npm run record-demo` builds the final MP4. Checked with stand-in audio: the build works and runs about 2:17 at normal speaking pace. `gram-awaaz-demo-sarvam-voice.mp4` is the older 1:43 cut with a machine voice, as a fallback. Upload as Public or Unlisted, then open the link signed out. |
| 9 | Live link (optional, small bonus) | **DONE** | `https://gram-awaaz.vercel.app/` returned HTTP 200 and `/api/status` returned `{"sarvam":"mock","llm":"mock","twilio":"mock","store":"memory"}` when I fetched them. Caveat: `store: memory` means seals and attendance replies live in one server instance; the second-tab reply and the verify lookup can occasionally miss on Vercel (the verify page falls back to the browser's own copy). Say "demo" to judges. |
| 10 | Submit only ONCE; user clicks final submit | **USER MUST DO** | Do not submit until rows 1, 7 and 8 are done and you have the final links. Have these ready to paste: repo link, YouTube link, deck PDF, live link. |

## B. What the pitch deck must cover (for your review of row 7)

| Topic the organiser asks for | Where the facts are in the repo (re-check before you quote) |
| --- | --- |
| Problem and solution | `docs/PLAN.md`: Himachal example (68 came, register said 183, line 52; source Himachalscape), and the flow named, recorded, read back, sealed, attendance-checked. |
| Who it is for and how many | `docs/PLAN.md` line 464: more than 2.5 lakh gram panchayats, about 83 crore rural people (2011 Census), 2 to 4 Gram Sabhas a year. These come from the plan: confirm the sources once. |
| What it depends on, and what happens if it fails or gets costly | `docs/PLAN.md` (cost table about lines 128 to 135) and `docs/BUILD_PLAN.md` section 1 and 6: Sarvam (speech-to-text ₹30/hour, ₹45 with diarization, per the plan), Gemini, Supabase, Twilio WhatsApp Sandbox (sandbox only reaches phones that joined; real rollout needs approved templates). Every service falls back to a mock with no key, and the LLM falls back to rules (`src/lib/server/llm.ts`), so the meeting never stalls. Known limits in `docs/BUILD_PLAN.md` section 6 (no voice biometrics, tribal dialects not recognised, the seal proves "not changed" but not "happened"). |
| Launch plan | `docs/BUILD_PLAN.md` section 7 and `docs/PLAN.md` (register numbers through self-help groups and ASHA workers, line 490). Make sure the deck gives a first pilot (one panchayat or an NGO doing social audits) and dates. |

## C. Final checks for you (suggested order)

1. [x] **Secrets pass (done).** History is clean. Rotate the Sarvam and Gemini keys after the event anyway.
2. [x] **Clean Docker run (done).** In a fresh folder or after `git clone`, with no `.env`: `docker compose up --build`, wait for the server to start, open `http://localhost:3000`, log in, **Open demo meeting**. Confirm the yellow "Demo mode" strip shows. This is what the judges do.
3. [x] **Checks (run).** `tsc` and lint clean; `npm test` 26/26, `npm run test:api` 52/52, `npm run test:e2e` 29/29 (107 tests).
4. [ ] **Make the repo public** and open it signed out. README shows the Docker quick start at the top.
5. [ ] **Upload the video** (`demo-video/gram-awaaz-demo.mp4`; title, description and chapters in `demo-script.md`, chapters match the recording: see `demo-video/scene-starts.json`).
6. [ ] **Review the deck PDF** (row 7).
7. [ ] **Collect the four items** (repo URL, YouTube URL, deck PDF, live URL) and submit **once** on the dashboard before 11:59 pm.

## D. Things to decide or watch

- **Time zone of the deadline.** The dashboard says 30 Nov, 11:59 pm; check which time zone it uses and leave at least an hour of margin.
- **Where to record the video:** Vercel (shows the live link, but `store: memory` can break the villager reply in scene 7) or `localhost:3000` from Docker (one process, more reliable). See `demo-script.md`.
- **Himachal numbers.** The story (68 vs 183) comes from a news link in `docs/PLAN.md`. Re-read it once before saying it on video and in the deck.
- **Demo mode wording.** The video and the deck must not suggest that voice commands or the spoken vote are recognised in demo mode: the speech is scripted without keys (`src/lib/server/sarvam.ts`, `src/app/api/vote/route.ts`). `docs/BUILD_PLAN.md` also says the microphone on a real phone was not tested.
- **Wispr Flow.** The hackathon asks for voice-first tools built with Wispr Flow. If you have a clip of building by voice, a few seconds of it in the video or deck would help, but it is not in the script (the 3-minute limit is tight).
- **Phone numbers in `NEXT_PUBLIC_DEMO_PHONES`.** The example file has placeholder numbers; do not replace them with real people's numbers in anything you commit.
