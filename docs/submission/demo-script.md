# Gram Awaaz: demo video script (target 2:42, hard limit 3:00)

> **Voice-over (current):** the words to say are in `scripts/demo-narration.json`, one short paragraph per scene (nine in all). They are written to be said, not read out: say them in your own words if that feels more natural, as long as each scene's idea is covered. `docs/submission/demo-video/gram-awaaz-practice.mp4` is a silent read-along cut with the same captions on screen. Record each scene as `s1` to `s9` (`.wav`), then run `DEMO_AUDIO_DIR=<folder> npm run record-demo`: each scene stretches to fit your clip, and the new MP4 and `scene-starts.json` (for YouTube chapters) appear in `docs/submission/demo-video/`. The scene-by-scene tables below are the original, longer plan, kept for reference.

Organiser limit: at most 3 minutes. This script runs **2:42 (162 s)**, which leaves 18 s of safety for a slow tap. Do not pad it. If a take runs over 2:55, cut scene 3 first.

Read the **Honesty notes** before recording. The live app and `docker compose up` both run in **demo mode** (no keys): speech-to-text, AI and WhatsApp are scripted mocks, and the yellow strip on screen says so. The script is written so that nothing in the voice-over claims more than that mode really does.

---

## 0. What the demo path really does (checked in the code)

| Fact | Where | What it means for the video |
| --- | --- | --- |
| The demo meeting (Ramgaon, Hindi, 6 turns, 2 decisions, 182 listed voters) opens in status "recording" | `src/lib/demo.ts` | Home button leads to the live screen; the main button there says **Resume** (not "Start meeting") because turns already exist. |
| With no Sarvam key, every 8-second audio chunk returns the next of 5 scripted lines (Sunita in Marathi, Murugan in Tamil, then proposals and an objection), whatever you say | `src/lib/server/sarvam.ts` | The microphone must still be allowed (the recorder runs), but the words you speak are **not** transcribed. Spoken commands are **not** recognised in demo mode. Say "Agla vakta" out loud and tap **Next speaker** at the same moment. |
| In demo mode the spoken vote is forced to "haan, haan, sahi hai", so it always counts as **Yes** | `src/app/api/vote/route.ts` | A spoken **No** cannot be shown in demo mode. Show the spoken Yes once, then tap the buttons. |
| Read-back speaks through the browser's own voice (no Sarvam voice) | `src/lib/client.ts` | Quality depends on the voices installed in your browser. Test Hindi and Marathi before filming. |
| The seeded demo data already has 61 yes / 104 no / 17 no reply, a 4-minute recording gap, and 182 names listed against 4 voices | `src/lib/demo.ts`, `src/lib/flags.ts` | The red "Needs checking" box appears the moment the meeting is locked. The villager's live "No" adds one to a number that was already high. The voice-over says so. |
| "Were you there?" in demo mode creates reply links for the first 2 voters (Sunita Patil, Marathi; Murugan, Tamil) and shows "Sent to 2. Test link: ..." as plain text. No WhatsApp is sent | `src/app/meeting/[id]/page.tsx` | You open the test link yourself in a second tab. |
| The live site reports `store: memory` | `https://gram-awaaz.vercel.app/api/status` (checked) | On Vercel the reply link and the seal are held in one server's memory. If the second tab lands on another instance, the link says "Link expired". See fallbacks for scene 7. Recording on `http://localhost:3000` from Docker (one process) avoids this. |

---

## 1. Shot list and voice-over

Language to set **before** recording: **UI language = English** (Menu, then Language, then **English**, then **OK**). The home page and the verify page then show English labels. The meeting screens use the **meeting language**, which is **Hindi** for the demo meeting, so you will see the Hindi label in brackets below. English glosses are given so you know which button is meant. Meeting screens switch to Marathi in scene 4.

Mic key: **MIC** = needs the real microphone and its permission. **SCRIPTED** = works with no microphone, the result is canned.

### Scene 1. The problem (0:00 to 0:16, 16 s)

| On-screen action | Voice-over |
| --- | --- |
| Open on the Home screen (logged in, "Gram Awaaz", yellow demo strip visible). Optional: a plain text title card for the first 2 s: "68 came. The register said 183." Do not click anything yet. | "In one Himachal village, 68 people came to the Gram Sabha. The register said 183. The record is written later, by hand. That is the part that gets faked. Gram Awaaz fixes it." |

Check before using the Himachal line: it comes from `docs/PLAN.md` (source listed there: Himachalscape). Re-read the source once so you can answer a judge.

### Scene 2. Open the demo meeting (0:16 to 0:24, 8 s)

| On-screen action | Voice-over |
| --- | --- |
| Tap **Open demo meeting** (हिन्दी UI: डेमो सभा खोलें). The live screen opens: village "Ramgaon", big mic circle, the yellow strip "Demo mode · Speech, AI, WhatsApp". | "One phone, one speaker at a time. The yellow strip is honest: demo mode, no keys." |

SCRIPTED. No mic needed yet.

### Scene 3. Record speakers, "Agla vakta", "Dobara bolein" (0:24 to 0:50, 26 s)

| On-screen action | Voice-over |
| --- | --- |
| 1. Tap **Resume** (जारी रखें). The mic ring and a red timer appear. (MIC: allow the permission beforehand so no pop-up shows.) | "Tap Resume. Each person says their name and ward first." |
| 2. Speak one short line, for example: "Main Sunita Patil, ward teen." Say **"Agla vakta"** out loud and tap **Next speaker** (अगला वक्ता) at the same moment. The card shows "Sunita Patil", "Ward 3", "मराठी", and a yellow summary line. (MIC for the recording; the card text is SCRIPTED.) | "Sunita speaks Marathi. 'Agla vakta', next speaker. The phone writes down her name, ward and language." |
| 3. Speak one more short line, tap **Next speaker** again. A second card shows "Murugan", "Ward 2", Tamil. | "Murugan speaks Tamil. Same step." |
| 4. Say **"Dobara bolein"** and tap **Repeat** (दोबारा). A red "Many voices" chip appears and the phone says it in Hindi: please speak again, one at a time. | "Two people talk at once? 'Dobara bolein'. It is marked red, and the phone asks for one voice at a time." |

Voice commands are real in the code (`src/lib/commands.ts`) but in demo mode the audio is not transcribed, so the tap is what does the work. Say the phrase for the viewer, and do not claim the phone "heard" it unless you are running with real keys.

### Scene 4. Switch the meeting language (0:50 to 0:57, 7 s)

| On-screen action | Voice-over |
| --- | --- |
| Tap the language drop-down at the top right of the live screen (shows "हिन्दी") and choose **मराठी**. All big buttons change to Marathi (पुढचा वक्ता, पुन्हा, निर्णय). SCRIPTED. | "Change the meeting language any time. Marathi now. The buttons change, and so will the voice." |

Why here: the drop-down exists only on the live screen. After locking there is no way back to it. If the Marathi voice sounds wrong in your browser, see the fallback.

### Scene 5. Read-back and spoken vote (0:57 to 1:23, 26 s)

| On-screen action | Voice-over |
| --- | --- |
| 1. Tap the blue **Decisions (n)** button (निर्णय) under the mic. The screen shows "Decision 1 / 2" (in Marathi: निर्णय 1 / 2) and the text "Ward 3: Paani ki tanki". | "Every decision is read back before the meeting ends, so nobody can say they never agreed." |
| 2. Tap **Read aloud** (ऐकवा). The status line says "Reading aloud...", the phone speaks the decision in Marathi, then "Listening...". Say "Ho, ho" into the mic. (MIC for the 5-second clip. The answer is SCRIPTED: demo mode always returns Yes.) After about 1 s the badge turns green: "Yes ✓" (हो ✓), and the screen moves to Decision 2. | "The phone reads it aloud in the village's language. The room answers out loud: 'Ho'. That counts as Yes, and it is stored with the decision." |
| 3. For Decision 2 tap the big green **Yes** (हो) button instead of speaking. After a moment the main button changes to **Lock meeting** (सभा बंद करा). | "Or just tap. Voice first, buttons as backup." |

Edge case: if a third decision appears (the scripted lines can add a duplicate "Ward 3" proposal), tap the green button for it too. It costs 2 s.

### Scene 6. Lock and seal (1:23 to 1:33, 10 s)

| On-screen action | Voice-over |
| --- | --- |
| Tap **Lock meeting**. On the lock screen (shows "2 speakers · 2 decisions") tap **Lock meeting** again. The locked meeting page opens: a black bar with the seal code "GA-XXXX" and a lock icon. Hold on the code for 2 s. SCRIPTED. | "Lock. The minutes are sealed with a SHA-256 hash. This short code is the seal." |

The page now also shows the red box "Needs checking" with the seeded flags. Do not point at it yet.

### Scene 7. "Were you there?" and the villager's "No" (1:33 to 2:07, 34 s)

| On-screen action | Voice-over |
| --- | --- |
| 1. Tap the blue **"Were you there?" →** button (क्या आप आए थे? in Hindi; तुम्ही आला होता का? in Marathi). A line appears: "Sent to 2. Test link: https://.../r/xxxxxxxx". | "Now the check that catches a fake meeting. Every person on the attendance list gets one question, in their own language: 'Were you there?'" |
| 2. Copy the link (triple-click it, Ctrl+C), open a **new browser tab**, paste and press Enter. The villager page opens (dark screen, big speaker icon, "Sunita Patil", question in Marathi). | "In real use this goes to WhatsApp. Here I open the link by hand." |
| 3. Tap the big speaker so the question is read aloud, then tap the red **No** (नाही) button. The page shows "No · Thank you" (नाही · धन्यवाद). | "Sunita says: 'Nahi'. She was not there." |
| 4. Switch back to the meeting tab. Within 5 s the red **No** counter goes up by one and the **Needs checking** box (जाँच ज़रूरी) shows lines such as "105 of 182 listed people said they were not there" and "182 names listed, 4 voices heard". Hold 3 s on the red box. | "The meeting is flagged red at once. In this demo data, 104 people had already said no, so hers is one more. The flag is computed on every open, so nobody can switch it off." |

### Scene 8. Verify page and one-word tamper (2:07 to 2:30, 23 s)

| On-screen action | Voice-over |
| --- | --- |
| 1. Scroll to the bottom of the meeting page and tap **Check a seal** (the underlined link; in Marathi it shows in the meeting language). The verify page opens with the code filled in and a green box: "Same". | "Anyone can check a seal. Same code, same minutes: green. No trust needed, just maths." |
| 2. Click into the big text box ("Copy of the minutes (try changing a word)"), press **Ctrl+End** so the end of the text is visible, and double-click the word **Ramgaon** (the `village` line is the last one in the sealed record). Type **Rampur**. | "Now I change one word. Ramgaon becomes Rampur." |
| 3. The result box turns red: "Changed" (बदला गया), with the old line struck through and the new one highlighted. Hold 3 s. | "Red. One word, and the seal catches it." |

SCRIPTED (no mic). The verify page fetches the sealed record from the server by code and falls back to this browser's own copy if the server does not have it, so the tamper step works either way. The exact last-line wording of the text box has not been viewed in a browser by the author of this script: confirm in your rehearsal. If "Ramgaon" is not visible, change any visible word or digit; any edit turns the box red.

### Scene 9. Close (2:30 to 2:42, 12 s)

| On-screen action | Voice-over |
| --- | --- |
| Optionally tap the text box and undo (Ctrl+Z) so the box goes green again, then cut to an end card (plain text over the Home screen): "gram-awaaz.vercel.app" and "github.com/FarhanImtiaz/Gram-Awaaz" for the last 6 s. | "We cannot stop a sarpanch faking a meeting. We make sure the people he faked find out the same day. Gram Awaaz: gram-awaaz.vercel.app. Code on GitHub." |

Add the repo line only after the repo is public.

**Total: 16 + 8 + 26 + 7 + 26 + 10 + 34 + 23 + 12 = 162 s = 2:42.**

---

## 2. Which parts need the microphone, and the fallback for each

| Moment | Real mic needed? | If it fails on camera |
| --- | --- | --- |
| Resume (scene 3) | Yes. The browser needs mic permission, even in demo mode. The words you say are not transcribed. | If the permission is denied or the mic is missing, the screen shows "Mic: ..." in red. Skip recording: from the live screen tap **Decisions** directly (it works without a mic) and start from scene 5. Say the scene 3 voice-over over the pre-loaded turns, open the "6 speakers · 2 decisions" line to show them, and cut the scene to 8 s. |
| Spoken commands "Agla vakta" and "Dobara bolein" | Not recognised in demo mode (scripted STT). Real only with a Sarvam key, and the BUILD_PLAN says the mic on a real phone was not tested. | Always tap the button. Do not edit the video to suggest the phone obeyed your voice. |
| Read aloud and the spoken "Ho" (scene 5) | Yes, a 5-second clip. The answer is forced to Yes in demo mode. | If it stalls on "...": tap the green **Yes** button (or **No**, then Yes again for a clean run), and keep the voice-over "or just tap". If no voice speaks, check the browser's voices (see checklist) or use Hindi: change the drop-down back to हिन्दी. |
| Marathi/Tamil voice (scene 4 and 5) | No mic, but the browser needs a Marathi voice. | If the browser has no Marathi voice, the phone speaks nothing or in another language. Keep the drop-down change for the label switch, then switch back to Hindi before Read aloud, and change the voice-over to "The buttons change language too." |
| Villager's answer (scene 7) | No (button tap). The "answer by voice" link on that page needs the mic and is not used. | If the second tab says "Link expired", the reply page landed on another server instance. Retry once. If it fails again, record on `http://localhost:3000` from Docker. Last resort: cut to the seeded numbers on the meeting page (104 No) and say "in this demo the replies are pre-filled". Do not fake a reply. |
| Verify and tamper (scene 8) | No. | If "Seal not found" shows, the seal was sealed on a different instance and this browser has no copy: lock a fresh meeting in the same session and try again. |
| Whole flow | No | Keep a **good 2:40 take of each scene** as separate clips (see tips). If one scene fails, only redo that clip. |

---

## 3. Pre-recording checklist

Setup (the night before is better than the last hour):

- [ ] **Decide the recording address.** Option A: `https://gram-awaaz.vercel.app` (shows the live link). Option B: `http://localhost:3000` from `docker compose up --build` (single process, so the reply link and seal always match; also proves Docker works). Record on one, then re-test the other quickly.
- [ ] **Browser: Chrome (desktop or Android).** Close other tabs and extensions. Turn off notifications (Do Not Disturb on). Use a new Chrome profile or an Incognito window so there is no autofill or bookmarks bar.
- [ ] **Phone vs laptop.** Recommended: laptop Chrome with the window made narrow, about 420 px wide by 800 px tall (or DevTools device toolbar set to a phone). It matches the phone-first design, and the mouse pointer makes the taps easy to follow. A real Android phone with the built-in screen recorder looks more authentic, but the "second tab for the villager" step is awkward (you must retype the link). If you use a phone, open the test link on a second phone or in a second Chrome tab.
- [ ] **Clear site data** for the app address (DevTools, Application, Storage, **Clear site data**) so there are no old meetings and no old seal. Then log in again: any name and any 10-digit number (for example "Priya" and "9876543210"). The panchayat name is optional.
- [ ] **Set the language first:** Menu (☰) → **Language** → **English** → **OK**. Confirm Home shows "Open demo meeting".
- [ ] **Allow the microphone** for the site (the lock icon in the address bar, Microphone, Allow) so no permission pop-up appears on camera. Confirm the correct mic is chosen in Chrome settings.
- [ ] **Browser voices.** Open any page, run `speechSynthesis.getVoices().map(v=>v.lang)` in the console, and confirm `hi-IN` and `mr-IN` are listed. If `mr-IN` is missing, plan the scene 4 fallback.
- [ ] **Volume.** Set the speakers loud enough that the recorder (or a close microphone) hears the phone read the decision, but keep the voice-over mic away from them. Better: record system audio and the voice-over as separate tracks (OBS).
- [ ] **Rehearse the full flow twice** with a stopwatch. The first run may have a different scripted line order (the mock counter lives on the server). Record only after a clean second run.
- [ ] **Reset between takes:** click Home, then **Open demo meeting** again (this overwrites the demo meeting with fresh data). For a full reset clear site data again.
- [ ] Charge the laptop or phone, plug in power, close chat apps, hide the desktop clutter.
- [ ] **Make the repo public** before you read out the GitHub link (see the submission checklist).

## 4. Screen-recording tips

- **OBS Studio (laptop):** Scene with a **Window Capture** of the Chrome window only (not the whole desktop). Canvas 1920x1080, output 30 fps, MP4 or MKV (remux to MP4). Record the voice-over in a **separate pass** over the video if you stumble, or record live and trim. Mic filters: Noise Suppression and Gain.
- **Android phone:** the built-in Screen recorder (Quick Settings), with the mic on for voice-over. Turn on "Show touches" in Developer options so taps are visible. Use a headset mic if the room is noisy.
- **Edit.** Any free editor works (DaVinci Resolve, CapCut, Clipchamp, or YouTube Studio's trimmer). Cut dead time such as page loads, speed up the 2-second waits slightly, keep captions or a lower-third for the scene names ("Record", "Read back", "Seal", "Were you there?", "Verify").
- **Captions.** The voice-over mixes English with Hindi and Marathi words. Add captions (on-screen text or YouTube auto-captions, then fix them).
- **Framing.** Zoom or crop to the app screen so the buttons are large. Highlight the red box and the "Changed" box with a short zoom.
- **Length check.** Final export must read **2:45 or less**. Watch the exported file, not the timeline. Hard limit is 3:00.
- **Do not show:** your `.env`, API keys, phone numbers of real people, or the browser's password prompts.

## 5. YouTube upload

**Visibility:** Unlisted (or Public). Not Private. Open the link in a signed-out window to confirm it plays. **Audience:** "No, it's not made for kids". Do not upload until the video is final.

**Title (at most 100 characters):**

```
Gram Awaaz: voice-first Gram Sabha minutes that villagers can check | India Runs on Voice
```

**Description:**

```
Gram Awaaz (ग्राम आवाज़) records a village Gram Sabha by voice, one speaker at a time, in the language people actually speak. It reads every decision back for a spoken yes/no vote, seals the minutes with a SHA-256 hash, then asks every person on the attendance list "Were you there?" (Kya aap aaye the?) in their own language. A public verify page catches any changed word.

The problem: in one Himachal village 68 people came to the Gram Sabha and the register said 183.

Built for the Scaler x Wispr Flow "India Runs on Voice" hackathon, Round 2 (prototype, not a full product).

Try it (demo mode, no keys needed): https://gram-awaaz.vercel.app
Code: https://github.com/FarhanImtiaz/Gram-Awaaz
Run it yourself: docker compose up --build, then open http://localhost:3000

Note: this demo runs in demo mode. Speech-to-text, AI and WhatsApp are scripted mocks, as the yellow strip on screen says. With Sarvam, Gemini, Supabase and Twilio keys the same app uses the real services.

Chapters:
0:00 The problem
0:16 Open the demo meeting
0:24 Record speakers, "Agla vakta", "Dobara bolein"
0:50 Switch the meeting language
0:57 Read-back and spoken vote
1:23 Lock and seal
1:33 "Were you there?" and a villager's No
2:07 Verify page: one word changed
2:30 Close
```

Adjust the chapter times to your final edit. YouTube needs the first chapter at 0:00 and at least three chapters of 10 s or more.

**Tags:** `Gram Sabha, gram panchayat, India Runs on Voice, Scaler, Wispr Flow, voice first, civic tech, multilingual, Hindi, Marathi, Sarvam AI, Gemini, Next.js, hackathon, SHA-256, transparency, India, village governance`

---

## 6. Honesty notes (read before recording)

1. The yellow strip says "Demo mode · Speech, AI, WhatsApp". Leave it in view in scenes 2 and 3. Do not crop it out.
2. Do not say "the phone understood my command" or "the phone heard my yes". In demo mode the commands and the vote are scripted. Say "say it, or tap".
3. The red flag in scene 7 is mostly seeded demo data (104 no, 182 listed, 4 voices, a 4-minute gap). The villager's reply is real but adds one. The voice-over says this.
4. No WhatsApp message is sent in demo mode. The voice-over says "in real use this goes to WhatsApp".
5. Only the seal and the attendance check are run against a server. The BUILD_PLAN says the mic and real voices on a phone were **not** tested. Do not claim it.
