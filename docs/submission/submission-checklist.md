# Gram Awaaz: Round 2 submission checklist

Deadline: **30 Nov, 11:59 pm** (today). Submit **once**, and only you click the final submit button.

Status words: **DONE** = checked by a read-only command or by reading the file (the evidence column says which). **USER MUST DO** = only you can do it. **UNVERIFIED** = not checked, or claimed elsewhere but not re-checked here. Nothing below was run (no build, no Docker, no tests, no git), so build and test claims are UNVERIFIED unless the evidence says otherwise.

## A. Organiser requirements

| # | Requirement | Status | Evidence / one-line reason |
| --- | --- | --- | --- |
| 1 | Public GitHub repo | **USER MUST DO** | Remote is `https://github.com/FarhanImtiaz/Gram-Awaaz` (`.git/config`) and is currently PRIVATE. GitHub, Settings, Danger Zone, **Change visibility, Make public**. Then open the link in a signed-out window to confirm. |
| 2 | Repo runs with `docker compose up`, no secret keys | **UNVERIFIED** | Files are right: `docker-compose.yml` has `env_file: .env` with `required: false`, the `Dockerfile` builds with `npm ci` and `npm run build` and serves on port 3000, and the `.dockerignore` excludes `.env*` (keeps `.env.example`). `docs/BUILD_PLAN.md` says "Docker starts with no `.env`" was tested on 30 Nov, but I did not run it. Do one clean run (see section C). |
| 3 | Pushed code is the final code | **UNVERIFIED** | I did not run git. Before making the repo public, confirm everything is committed and pushed, including `docs/submission/`, and that `.env.local` is not in the commit (it is not in the git index, see row 10). |
| 4 | `.env.example` present | **DONE** | `/home/techiester83/Desktop/gram-awaaz/.env.example` exists: `SARVAM_API_KEY`, `GEMINI_API_KEY`, `SUPABASE_*`, `TWILIO_*` all empty; `NEXT_PUBLIC_DEMO_PHONES` holds two placeholder numbers (`+91987654321x`), no real key. Header says empty means demo mode. |
| 5 | No real keys committed | **DONE for the working tree; history UNVERIFIED** | Searched the working tree (excluding `node_modules`, `.next`, `.git`) for `sk_...`, `AQ....`, `AIza...`, Twilio `AC<32 hex>` and JWT (`eyJ...`) patterns: no key found (the only hit is a `sha512` integrity line in `package-lock.json`, not a key). `.gitignore` ignores `.env*` except `.env.example`, and the git index does not list `.env.local`. **But** `.env.local` on disk holds `SARVAM_API_KEY` and `GEMINI_API_KEY` values, and I could not read git history. Before going public run `git log --all -p -S"api-subscription" ; git log --all --stat -- .env.local` or any secret scanner (for example `gitleaks detect`), and if either key ever appeared in a commit, **rotate it**. |
| 6 | About 300+ lines of own code | **DONE** | Hand-written `src/**/*.ts(x)`: 3,362 lines (`wc -l`), plus `tests/core.test.ts`, the SQL migration and CSS (4,495 lines in total with those). Excluded: `src/lib/i18n-strings.ts` (771 lines, machine-translated UI strings). Comfortably above 300. |
| 7 | Pitch deck PDF (text, key points) | **USER MUST DO (review)** | `docs/submission/pitch-deck.pdf` exists (116 KB, written by another agent; `pitch-deck.html` is its source). I did not read it. Check it against the four required topics in section B, make sure it is text and not only pictures, and fix any number you cannot defend. |
| 8 | YouTube demo video, at most 3 minutes, public or unlisted | **USER MUST DO** | Not recorded yet. Script and upload text in `docs/submission/demo-script.md` (2:42 timed). After upload, open the link in a signed-out window, check duration is under 3:00, and that visibility is Public or Unlisted (not Private). |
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

1. [ ] **Secrets pass before going public.** Run a scanner on full git history (see row 5). Rotate the Sarvam and Gemini keys in `.env.local` if there is any doubt.
2. [ ] **Clean Docker run.** In a fresh folder or after `git clone`, with no `.env`: `docker compose up --build`, wait for the server to start, open `http://localhost:3000`, log in, **Open demo meeting**. Confirm the yellow "Demo mode" strip shows. This is what the judges do.
3. [ ] **Checks.** `npx tsc --noEmit`, `npm run lint`, `npm test` (the project rules say all three must pass; the README says 22 tests). I did not run them.
4. [ ] **Make the repo public** and open it signed out. README shows the Docker quick start at the top.
5. [ ] **Record and upload the video** (script and checklist in `demo-script.md`). Fix the chapters and description to your final edit.
6. [ ] **Review the deck PDF** (row 7).
7. [ ] **Collect the four items** (repo URL, YouTube URL, deck PDF, live URL) and submit **once** on the dashboard before 11:59 pm.

## D. Things to decide or watch

- **Time zone of the deadline.** The dashboard says 30 Nov, 11:59 pm; check which time zone it uses and leave at least an hour of margin.
- **Where to record the video:** Vercel (shows the live link, but `store: memory` can break the villager reply in scene 7) or `localhost:3000` from Docker (one process, more reliable). See `demo-script.md`.
- **Himachal numbers.** The story (68 vs 183) comes from a news link in `docs/PLAN.md`. Re-read it once before saying it on video and in the deck.
- **Demo mode wording.** The video and the deck must not suggest that voice commands or the spoken vote are recognised in demo mode: the speech is scripted without keys (`src/lib/server/sarvam.ts`, `src/app/api/vote/route.ts`). `docs/BUILD_PLAN.md` also says the microphone on a real phone was not tested.
- **Wispr Flow.** The hackathon asks for voice-first tools built with Wispr Flow. If you have a clip of building by voice, a few seconds of it in the video or deck would help, but it is not in the script (the 3-minute limit is tight).
- **Phone numbers in `NEXT_PUBLIC_DEMO_PHONES`.** The example file has placeholder numbers; do not replace them with real people's numbers in anything you commit.
