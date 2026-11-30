# Gram Awaaz — Hackathon Plan

Nov 27, 2026 · @T83

## The idea in one line

**Gram Awaaz turns a village meeting's spoken words into sealed, multilingual minutes that a sarpanch cannot quietly fake afterwards.**

One phone records the meeting one speaker at a time. The app writes structured minutes, reads them back in the villagers' own language for a voice vote, seals them with a timestamp and hash, and calls every person listed as present to confirm they were really there.

> Pitch line: *"We can't stop a sarpanch from faking a meeting. We make sure the 170 people he faked find out the same day."*

## Start here (27 Nov)

Round 1 is written; the build starts today and is due 30 Nov. Use this doc in this order:

1. [Round 2 playbook](#mvr0n7pjmd8.28700): read the problem and map it onto the core in the first hour.
2. [Setup and stack](#mvr0n7pjmd8.22015): accounts, keys and the 7-step setup.
3. [Build schedule](#mvr0n7pjmd8.11477): what to finish each day, and what to cut if you fall behind.
4. [Claude Code prompt pack](#mvr0n7pjmd8.35918): dictate M0–M9 in order with Wispr Flow.
5. [Pitch and judge questions](#mvr0n7pjmd8.26190): rehearse on 30 Nov.

Everything else (the problem, threats, architecture, data model, screens) is reference: paste it into the repo as `PLAN.md` so Claude Code can read it.

## The hackathon

[India Runs on Voice](https://hackos.scaler.com/wispr/) is a free, three-round national hackathon by Scaler and Wispr Flow with a ₹30 lakh prize pool. Tools must be voice-first and built hands-free with Wispr Flow.

| Round | Dates | What happens |
| --- | --- | --- |
| 1. Warm-up (online) | 5–29 Nov | Idea, Prompt and Impact activities; an AI check scores the idea on whether voice is essential, then how specific the problem is (50–500 words) |
| 2. Build (online) | 27–30 Nov | Everyone gets the same problem statement on 27 Nov; build by voice, solo or team of up to 3; shortlist on 2 Dec |
| 3. Finale (on campus) | 13 Dec | Shortlisted teams build and demo in front of Wispr leadership, AI founders and investors |

- **Tracks:** civic services, healthcare, education, small business, everyday access. This idea sits in **civic services**.
- **Prizes:** 1st ₹7 lakh, 2nd ₹5 lakh, 3rd ₹3 lakh, 4th–15th ₹1.25 lakh each, plus 12 months of Flow Pro per member for the top 3.
- **Open question:** Round 2 gives everyone one shared problem, so this exact idea may not fit it. The reusable core (several speakers, mixed languages, structured output, read-back, seal) is what to carry into Round 2.

## How a Gram Sabha works, and where it breaks

A Gram Sabha is the meeting of every adult voter in a village; the elected panchayat answers to it. Rules are set by each state, so details vary, but the pattern is the same.

- **Chair:** the sarpanch (pradhan/president). **Minutes:** written by the panchayat secretary.
- **Frequency:** at least 2–4 times a year, usually on 26 Jan, 1 May, 15 Aug and 2 Oct, plus special meetings ([Vikaspedia](https://vikaspedia.in/social-welfare/community-power/role-of-gram-sabha/what-is-gram-sabha)).
- **Notice:** about 7 days ahead, with date, venue and agenda ([MP Rules 2001](https://www.latestlaws.com/bare-acts/state-acts-rules/madhya-pradesh-state-laws/m-p-panchayat-raj-avam-gram-swaraj-adhiniyam-1993/m-p-gram-sabha-procedure-of-meeting-rules-2001/)).
- **Quorum:** usually one-tenth of voters; some states require a share of women ([Kerala](https://adatpanchayat.lsgkerala.gov.in/en/node/139)).
- **Minutes language:** often fixed by law, e.g. Hindi in Devanagari in MP, which some attendees cannot read.

| Step | Where fraud happens | Documented case |
| --- | --- | --- |
| Notice | Notice never really given, so few attend | — |
| Attendance | Register padded to fake quorum | Himachal: 68 present, register later showed 183 ([Himachalscape](https://himachalscape.com/?p=27587)) |
| Signatures | Forged signatures and thumbprints | Himachal pradhan suspended; 11 villagers denied signing ([Tribune](https://www.tribuneindia.com/news/himachal/panchayat-pradhan-suspended-for-forging-gram-sabha-records)) |
| Resolutions | Items added after the meeting | Chhattisgarh: mining item added after meetings ended ([Mongabay](https://india.mongabay.com/2024/11/chhattisgarh-tribal-body-says-consent-for-mining-in-hasdeo-arand-was-forged/)) |
| Minutes | Not recorded at all | Goa: residents say panchayat refused to record minutes ([The Goan](https://www.thegoan.net/goa-news/uproar-in-verla–canca-as-secretary-blocks-illegal-construction-debate/144329.html)) |
| Consent | Dead people and minors listed as consenting | Odisha mine consent ([Frontline via blog](https://mahitiadhikar.blogspot.com/2026/01/blog-post_04.html)) |

**The government already wants recordings.** The ministry has advised states to make a full video record of every Gram Sabha, but keeps no database of meetings or videos ([Lok Sabha answer](https://eparlib.nic.in/bitstream/123456789/631631/1/131954.pdf)). Its Panchayat NIRNAY portal schedules meetings, but is run by the same officials ([newkerala](https://www.newkerala.com/news/a/special-gram-sabhas-held-across-india-gandhi-jayanti-471.htm)).

## Why voice and many languages are essential

A Gram Sabha is already a spoken event: people argue, demand and object out loud, in dialect, and many cannot read the minutes they sign. Nobody types during a crowded meeting, and the written record is exactly what gets forged.

- **Voice in:** the spoken words are the only true record of what happened.
- **Voice out:** reading minutes back is the only way villagers who can't read can check them.
- **Several languages:** villagers speak dialect or a Hindi-Marathi mix, while official minutes are fixed in one script (Hindi in Devanagari in MP).

**The "why not just ChatGPT?" test.** An idea survives if it has at least one thing a chatbot can't give. This one has all four:

| Test | How Gram Awaaz passes |
| --- | --- |
| More than one person | Many speakers, and attendance calls to everyone listed |
| Shared, trusted record | Sealed minutes others rely on as evidence |
| Real-world presence | Lives in the meeting, run by one person; villagers install nothing |
| Memory over time | Builds a meeting history; a scheduled meeting with no recording is itself a red flag |

## How the product works

&#91;embedded content: meeting flow · 7 steps, one phone\]

Only the secretary or chair (or any villager) uses the app; villagers install nothing and wear nothing.

1. **Announce:** the meeting date, venue and agenda go to every registered villager by voice call or WhatsApp in their language. Unannounced meetings get flagged.
2. **Record one speaker at a time:** the phone sits on the speaking table or is held near whoever has the floor. Each speaker starts with their name and ward, so the app knows who spoke from what they said, not from voice biometrics. Crosstalk is marked "\[kai log ek saath — dobara boliye\]" and repeated.
3. **Draft minutes:** an LLM turns the mixed-language transcript into attendance, demands, resolutions and objections.
4. **Read back and vote:** each resolution is read aloud in the villagers' language and approved by voice.
5. **Seal:** audio, minutes and three crowd photos (start, middle, end, with time and GPS) are hashed; the short seal code goes by SMS to attendees and an NGO or block office.
6. **Attendance call:** every person listed as present is asked "Kya aap aaye the?" and replies haan or nahi.
7. **Public flags:** "nahi" replies, recording gaps, venue mismatch, or claimed attendance far above distinct voices and photo headcount are shown on the meeting's record.

**Audio, not video.** An hour of audio is about 15 MB, so it works on cheap phones with weak signal, and it exposes villagers who object less than faces on camera. Three sealed photos cover what audio can't prove: how many people were there. Existing videos (some states already require them) can be imported and their audio processed the same way.

## Threats and edge cases

The design assumes the person holding the phone may be the fraudster. The app never says "verified"; it shows what was recorded and makes anything suspicious visible to the whole village.

**The hardest attack: a staged meeting at the sarpanch's house.** Six friends speak, the register claims 180. It gets caught four ways:

1. **Attendance calls:** each of the 180 names gets "Kya aap aaye the?" in their language. 170 "nahi" replies the same day turn the record red.
2. **No notice, wrong venue:** a meeting never announced is labelled "Unannounced"; GPS at the sarpanch's house instead of the announced panchayat bhawan is labelled "Venue mismatch".
3. **Numbers don't add up:** 180 claimed vs 6 distinct voices, a 22-minute recording and photos showing a handful of people. Plain arithmetic, no AI judgment.
4. **Village hears the decisions:** every registered villager gets a same-day voice summary, so an unpopular resolution reaches the people who would object.

| Edge case | Fix |
| --- | --- |
| Secretary doesn't record, or stops before a controversial item | Any villager can record on their own phone and link it to the same meeting; pauses are logged in the minutes |
| Minutes edited later | Hash sealed at the end and sent by SMS to attendees and an NGO or block office |
| Same people say many names | Voice similarity used only to **flag** likely duplicates, never to identify |
| Audio recorded another day and uploaded | Live recordings carry time and GPS from the start; later uploads don't get the "live" badge |
| Crowd talking over each other | One speaker at a time; crosstalk flagged and repeated; the full audio is kept as evidence even where untranscribed |
| No internet | Record and seal offline; seal code goes by SMS; upload later |
| Dialect the speech model doesn't know | Audio is the source of truth; unclear parts marked with timestamps; never present AI text as final |
| AI gets a resolution wrong | Every resolution is read aloud and confirmed by voice before it's sealed |
| Villagers fear retaliation for objecting | Anonymous objections counted without names; full audio stored privately, released only on dispute or RTI |
| Women don't speak in mixed meetings | Spoken submissions recorded before or after (e.g. at a self-help group) and attached |
| Sarpanch refuses recording | Some states already require photos or video of Gram Sabhas (below); a refusal is itself logged |
| Officials won't adopt it | Runs citizen-first through villagers, NGOs and journalists; honest officials gain protection from false claims |
| Courts don't accept it as official minutes | Pitched as independent evidence alongside the official minutes, for Lokpal, RTI and court use |

**What it can't stop:** a sarpanch who never uses the app and forges paper (though a scheduled meeting with no recording becomes a warning sign), villages where no phone numbers are registered, and a village where everyone is complicit.

## Feasibility check

**Verdict: buildable as a working demo in 48 hours, even solo.** Every part is an existing API or a few lines of code. The real risks are scope, the WhatsApp/calling sandbox limits, and Round 2's shared problem statement, not the technology.

| Part | Approach | What we verified | Risk |
| --- | --- | --- | --- |
| Mixed-language speech-to-text | Sarvam API | Saarika v2.5 is deprecated in favour of Saaras v4; real-time REST takes **30 s max per request**, batch takes up to 2 hours ([Sarvam docs](https://docs.sarvam.ai/api/getting-started/models/saarika.md)) | Low: per-speaker turns fit the design; split long turns into 30 s chunks or use batch |
| Splitting speakers | Speaker says own name; diarization as backup | Diarization is **batch API only**, with timestamps | Low: we don't depend on it |
| Languages | Hindi + Marathi for the demo | Saarika lists 11 languages incl. Hindi and Marathi; Saaras claims all 22 scheduled + English ([Sarvam](https://www.sarvam.ai/try/speech-to-text-api)) | Medium for tribal dialects: don't claim them |
| Structured minutes | Any LLM returning JSON | Prompt work only | Low |
| Read-back in local language | Sarvam Bulbul text-to-speech | ₹30 per 10,000 characters for Bulbul v3 ([Sarvam pricing](https://docs.sarvam.ai/api/getting-started/pricing)) | Low |
| Cost | Sarvam | Speech-to-text ₹30/hour, with diarization ₹45/hour; free credits are listed as ₹100 in the docs and ₹1,000 on the pricing page | Low: a full demo costs well under ₹100 |
| Seal | SHA-256 via Web Crypto, shown as short code + QR | Standard browser API | Low |
| WhatsApp summaries and "were you there?" | Twilio WhatsApp Sandbox | Can only message numbers that have joined the sandbox; trial includes 100 WhatsApp messages ([Twilio](https://twilio.com/docs/whatsapp/sandbox)) | Medium: fine for a demo on the team's phones; real rollout needs approved templates |
| Crowd headcount | Vision model on 3 photos | Not verified | Medium: use as a rough flag, never as proof |
| Legal standing of recording | Present as evidence alongside official minutes | Bihar rules require photo or video of Gram Sabha meetings ([Bihar Rules 2012](https://future.indiankanoon.org/doc/92804931/)); Goa says all panchayats already video-record them ([The Goan](https://www.thegoan.net/goa-news/pyats-eye-greater-transparency-as-meetings-to-go-on-camera-/150839.html)); the Centre advised video but chose not to make it law ([Lok Sabha 2012](https://eparlib.nic.in/bitstream/123456789/621169/1/122344.pdf)) | Medium: citizen recording rules vary by state; check before claiming it as a right |

**Hackathon-specific risks**

- **Round 2 problem may not be civic.** Everyone gets the same problem on 27 Nov. Build the core (named turns, mixed-language transcript, structured output, read-back, seal) so it can be pointed at a clinic visit, a police complaint or a shop dispute.
- **Build hands-free.** The hackathon expects you to build by voice with Wispr Flow; dictate prompts into Cursor or Claude and record a short clip of it.
- **Time.** Solo, cut the attendance call to a WhatsApp reply flow on 2–3 phones and skip voice calls.

## Architecture

&#91;embedded content: architecture · phone, server, 4 services\]

The phone records, seals and stores everything locally, so a meeting never depends on signal. When online, it sends audio and text to the app server, which calls Sarvam for speech and voice, the LLM for minutes, Supabase for storage and Twilio for messages to villagers. The public verify page only reads seals; it can't change anything.

## Data model

Seven tables cover the whole app. Every row that ends up in the minutes keeps the audio clip it came from, so any line can be played back as proof.

| Table | Key fields | Notes |
| --- | --- | --- |
| voters | id, name, ward, phone, language, gender | Loaded once per village; language drives every message to that person |
| meetings | id, village, date, venue, venue\_gps, agenda\[\], meeting\_language, announced\_at, status | status: Scheduled → Recording → Read back → Locked → Flagged |
| turns | id, meeting\_id, order, speaker\_name, ward, language\_detected, audio\_url, transcript, translation, confidence, is\_crosstalk, started\_at, ended\_at | One row per speaker turn; low-confidence words stored with offsets for yellow highlighting |
| decisions | id, meeting\_id, text, proposer\_turn\_id, readback\_result (Approved / Rejected / Not clear), vote\_audio\_url | Created when the chair says "Prastav" |
| objections | id, meeting\_id, turn\_id, text, anonymous | anonymous hides the name in shared minutes, keeps it in the private record |
| attendance | id, meeting\_id, voter\_id, source (spoke / listed / door), confirm\_reply (Yes / No / No reply), reply\_audio\_url | Drives the "Kya aap aaye the?" check |
| seals | id, meeting\_id, sha256, short\_code, photos\[\] (url, time, gps, headcount), gaps\[\], created\_at, sms\_sent\_to\[\] | Written once; never edited |

**Flags** are computed, not stored: they are recalculated from these tables every time the meeting page opens, so nobody can switch a flag off.

## Screens

Nine screens. Every action has a voice command first and a big icon button as backup; the operator never has to type.

| # | Screen | What it shows | Voice command (Hindi example) | Backup button |
| --- | --- | --- | --- | --- |
| 1 | Home | Meetings list with status badge and red-flag count | "Nayi sabha" | + New meeting |
| 2 | Schedule | Date, venue, agenda filled from speech; voter list import (CSV or spoken); notice preview in each language | "Notice bhejo" | Send notice |
| 3 | Live recording | Big mic, current speaker card, running list of turns, crosstalk badge, timer, gap indicator | "Sabha shuru karo", "Agla vakta", "Dobara" | Start, Next, Repeat |
| 4 | Speaker card | Name, ward, language, original transcript, translation, yellow low-confidence words, play button | "Naam badlo" | Edit name |
| 5 | Decisions | List of proposals with proposer; adds as the chair speaks | "Prastav" (spoken by chair) | + Decision |
| 6 | Read back | One decision at a time, big Approved / Rejected / Not clear result | "Faisle sunao" | Read back |
| 7 | Lock | Three photos, seal code, QR, list of 5 SMS recipients | "Sabha band karo" | Lock |
| 8 | Meeting page | Minutes, decisions, objections, attendance replies (Yes / No / No reply), red flags with reasons | — | Share summary |
| 9 | Verify (public) | Enter code or scan QR, upload minutes, green "Same" or red "Changed" with the changed line | — | Check |

**Design rules:** screen text in the meeting language; an icon on every button; buttons at least 56 px tall; high contrast for outdoor sunlight; nothing needs reading to be used, because the phone speaks every result aloud.

**Visual designs:** three directions for the three key screens (live recording, read back, locked + attendance) are on the [Gram Awaaz app flow design canvas](https://claude.ai/artifact/7S34az1wQeBHBcAfoP5dMp): A Mitti (warm, earthy), B Sarkari Saaf (high contrast, outdoor-readable), C Rangoli (bold colour, big voice). Pick one, then build the remaining screens in that style.

## Setup and stack

The stack is chosen for speed: one web app, free tiers everywhere, API keys kept on the server.

| Layer | Choice | Why |
| --- | --- | --- |
| App | Next.js (React) as a mobile-first web app, installable on Android | One codebase for phone UI and server routes |
| Offline storage | IndexedDB in the browser | Records and seals work with no signal; syncs later |
| Server + database | Next.js API routes + Supabase (Postgres + file storage) | Keeps API keys off the phone; stores audio and photos |
| Hosting | Vercel | Deploys from GitHub in minutes |
| Speech-to-text, translation, text-to-speech | Sarvam Saaras, Sarvam Translate, Sarvam Bulbul | Indian languages and code-mixing |
| Minutes and voice commands | An LLM (Claude, GPT or Sarvam's own model) returning JSON | Structured output |
| Seal | Web Crypto SHA-256 | Built into every browser |
| Messages | Twilio WhatsApp Sandbox + SMS | Free trial for the demo |

**Step by step (tonight)**

1. Install Wispr Flow and sign in with your hackathon email; build by voice from here on.
2. Create a Sarvam account at [dashboard.sarvam.ai](https://dashboard.sarvam.ai/billing) and copy the API key. Free credits cover the whole demo.
3. Create a Twilio trial account, open the WhatsApp Sandbox, and send the join code from 2–3 phones you'll use in the demo. Verify the same numbers for SMS.
4. Create a Supabase project: one storage bucket for audio and photos, and the seven tables from the data model.
5. Create an LLM API key.
6. Create the Next.js app, push to GitHub, connect to Vercel, and add all keys as environment variables.
7. Test each API once with a 10-second Hindi + Marathi clip before Round 2 starts.

**Limits to remember:** Sarvam live speech-to-text takes 30 seconds per request; the WhatsApp Sandbox only reaches phones that sent the join code; trial SMS only reaches verified numbers.

## AI prompts

Three prompts run inside the app. Each returns JSON only, and none may invent anything that wasn't said.

**1. Speaker turn → card** (runs after each turn)

```
You receive one speaker turn from an Indian village Gram Sabha: the transcript in the language spoken, the detected language, and the meeting language.
Return JSON: {"speaker_name", "ward", "is_objection", "anonymous", "is_proposal", "proposal_text", "summary_meeting_language", "summary_english"}.
Rules:
- Take the name and ward only from what the speaker said about themselves. If missing, set null.
- is_objection is true only if the speaker clearly opposes something ("virodh", "nahi chahiye", or the same in any language).
- anonymous is true if they asked not to be named ("naam mat likhiye" or equivalent).
- is_proposal is true only if the chair says "prastav" or clearly puts a motion.
- Never add facts, numbers or names that are not in the transcript. Keep summaries under 25 words.
```

**2. Voice command matcher** (runs on short operator phrases)

```
The operator of a meeting-recording app said a short phrase in any Indian language.
Return JSON: {"intent": one of start | next_speaker | repeat | read_back | lock | rename | none, "confidence": 0-1}.
Examples: "Sabha shuru karo" -> start; "Kootam thodangu" -> start; "Agla vakta" / "Porer bokta" -> next_speaker; "Dobara" -> repeat; "Faisle sunao" -> read_back; "Sabha band karo" -> lock.
If unsure, return none. The app will then read the commands aloud and highlight the buttons.
```

**3. Full minutes** (runs at "Sabha band karo", before locking)

```
You receive all speaker cards, decisions with read-back results, objections and recording gaps for one Gram Sabha.
Return JSON: {"attendance": {"named_speakers", "distinct_speakers"}, "demands": [{"by", "ward", "text"}], "decisions": [{"text", "proposer", "result"}], "objections": [{"by_or_anonymous", "text"}], "unclear": [{"timestamp", "note"}], "gaps": [{"from", "to"}], "summary_60s": "text to be read aloud in the meeting language"}.
Rules: use only what is in the input; keep each item in its original language with a translation; a decision not approved in read-back must not appear as approved.
```

**Read-back and messages** use fixed templates, not the LLM, so the wording is predictable: "Prastav {n}: {text}. Sahmat hain to haan boliye" and "Aapka naam aaj ki Gram Sabha mein hai. Kya aap aaye the?", translated once per language and spoken by Bulbul.

## Build schedule, 27–30 Nov

Round 2's problem drops on 27 Nov and the build is due on 30 Nov, per the dashboard. Build in milestone order (M0–M9 in the next section) so there is a working demo at the end of every day, not only on the last one. Build hands-free: dictate every prompt with Wispr Flow.

**27 Nov morning, before building**

- [ ] Read the Round 2 problem twice and do the Round 2 playbook's first-hour checklist; if the problem isn't civic, adapt the core rather than forcing Gram Awaaz
- [ ] Accounts and keys ready: Sarvam, Twilio (WhatsApp Sandbox joined on 2–3 phones), Supabase, LLM; Wispr Flow signed in
- [ ] Start a screen recording of building by voice; you'll want 20 seconds of it for the pitch

**Day 1, 27 Nov: hear and write it down**

- [ ] M0 scaffold and deploy an empty app
- [ ] M1 record per speaker turn and show the mixed-language transcript
- [ ] M2 speaker cards (name, ward, language, translation)

* End of day: speak into the phone in Hindi + Marathi and see named cards appear

**Day 2, 28 Nov: confirm and lock it**

- [ ] M3 decisions, read-back in the meeting language, haan/nahi vote
- [ ] M4 seal (hash, code, QR, 3 photos) and the public verify page that turns red on any edit

* End of day: a full meeting from start to lock, with a working tamper check

**Day 3, 29 Nov: check with the village**

- [ ] M5 "Kya aap aaye the?" WhatsApp check and voice summary
- [ ] M6 meeting page with computed red flags
- [ ] M7 voice commands with backup buttons
- [ ] Submit Round 1 Activity 3 if not done (closes 29 Nov)

* End of day: the full demo runs end to end

**Day 4, 30 Nov: polish and submit**

- [ ] M8 offline autosave and error states; M9 demo data seeded
- [ ] Record the staged 3-person meeting (Hindi, Marathi, Tamil, one crosstalk moment)
- [ ] Rehearse the 3-minute pitch; record the demo video
- [ ] Submit the build

**If you fall behind, cut in this order:** voice commands (keep buttons) → crowd photos and headcount → voice summary → offline mode. Never cut read-back, the seal, or the attendance check: they are the idea.

## Claude Code prompt pack

Dictate these one at a time with Wispr Flow. Don't start the next prompt until the current one passes its "Done when" check. Each prompt assumes the sections above (data model, screens, AI prompts) are pasted into the repo as `PLAN.md` first.

**M0 – Scaffold**

```
Read PLAN.md. Create a Next.js (App Router, TypeScript) mobile-first web app called Gram Awaaz. Add Supabase client, a .env.example with SARVAM_API_KEY, LLM_API_KEY, SUPABASE_URL, SUPABASE_ANON_KEY, TWILIO_SID, TWILIO_TOKEN, TWILIO_WHATSAPP_FROM. Create the 7 tables from the data model as a Supabase SQL migration and a storage bucket for audio and photos. Add a Home screen that lists meetings. Keep all API keys in server routes only.
Done when: the app deploys to Vercel and Home shows an empty meetings list.
```

**M1 – Record per speaker turn**

```
Build the Live recording screen. A Start button opens the mic. A Next button ends the current turn and starts a new one. Record each turn with MediaRecorder, split it into chunks of at most 30 seconds, and send each chunk to a server route that calls Sarvam speech-to-text with language auto-detect. Save each turn to the turns table with audio_url, transcript, language_detected and confidence. Show a running list of turns with the transcript.
Done when: I speak in Hindi and Marathi and both transcripts appear on screen.
```

**M2 – Speaker cards**

```
After each turn, call the LLM with prompt 1 from PLAN.md (Speaker turn → card) and store speaker_name, ward, is_objection, anonymous, is_proposal. Translate the transcript into the meeting language with Sarvam Translate. Show the current speaker card: name, ward, language, original text, translation, play button, and low-confidence words highlighted yellow. If no name was said, play a prompt asking for it.
Done when: "Main Sunita Patil, ward 3 se..." produces a named card with a translation.
```

**M3 – Decisions and read-back**

```
When a turn is a proposal, add it to decisions with its proposer. Build the Read back screen: for each decision, speak "Prastav {n}: {text}. Sahmat hain to haan boliye" in the meeting language with Sarvam text-to-speech, then record 5 seconds of the room and classify yes/no/unclear in any Indian language with the LLM. Show Approved / Rejected / Not clear, with backup buttons. Store vote audio.
Done when: a decision is read aloud in Marathi and saying "ho" marks it Approved.
```

**M4 – Seal and verify**

```
Build the Lock screen. Prompt for 3 photos (start, middle, end) with time and GPS. On Lock, build a canonical JSON of the meeting (turns, decisions, objections, gaps, photo hashes), compute SHA-256 with Web Crypto, derive a 6-character short code, show a QR code, and write a seals row that can never be updated. Build a public /verify page: enter the code or scan the QR, upload or load the minutes, recompute the hash, show green "Same" or red "Changed" and highlight the changed line.
Done when: editing one word of the minutes turns /verify red.
```

**M5 – Attendance check and summary**

```
After Lock, send each person on the attendance list a WhatsApp message via the Twilio Sandbox in their saved language: a voice note of "Aapka naam aaj ki Gram Sabha mein hai. Kya aap aaye the?" plus the text. Add a webhook that receives replies (text or voice note), classifies yes/no with the LLM, and stores confirm_reply. Also send every voter a 60-second voice summary built from prompt 3 in PLAN.md.
Done when: my phone gets the question and replying "nahi" shows No on the meeting page.
```

**M6 – Meeting page and red flags**

```
Build the Meeting page: minutes, decisions, objections (anonymous ones without names), attendance replies as Yes / No / No reply, and red flags computed on every load (never stored): over 20% No replies; not announced 7 days before; GPS over 500 m from the venue; claimed attendance over 3x distinct speakers or photo headcount; recording gap over 2 minutes; any change after locking. Each flag shows its reason in plain words.
Done when: a padded attendance list with 2 "nahi" replies shows a red flag.
```

**M7 – Voice commands**

```
Add always-on listening for short operator commands. Send each short phrase to the LLM with prompt 2 from PLAN.md and map it to start, next_speaker, repeat, read_back, lock or none. Keep every button as a backup. If the intent is none, read the commands aloud and highlight the buttons.
Done when: saying "Agla vakta" or "Porer bokta" moves to the next speaker.
```

**M8 – Offline and errors**

```
Store turns, audio and seals in IndexedDB first and sync to Supabase when online. Autosave audio every 30 seconds. Handle: noise or low volume ("Awaaz saaf nahi, phone paas laayein"), crosstalk (mark "[many voices]" and ask to repeat), unknown language ("Language not recognised", keep audio), and log any recording gap in the minutes.
Done when: turning Wi-Fi off mid-meeting loses nothing.
```

**M9 – Demo data**

```
Seed one demo meeting: 3 speakers (Sunita Patil, ward 3, Marathi + Hindi; Murugan, ward 2, Tamil; one anonymous objection in Hindi), 2 decisions (water tank ward 3, road repair ward 2), 1 crosstalk moment, an attendance list where 2 demo phones are listed, and messages in 3 languages. Add a "Load demo" button on Home.
Done when: Load demo opens a complete, locked meeting with flags.
```

## Pitch and judge questions

**3-minute pitch**

| Time | Say | Show |
| --- | --- | --- |
| 0:00–0:25 | "In one Himachal village, 68 people came to the Gram Sabha. The register said 183. The people whose names were added couldn't read it." | The news headline |
| 0:25–0:45 | "Every Indian village decides roads, houses and land out loud. The only record is written later, by hand. That's the part that gets faked." | One line: 2.5 lakh+ panchayats, 2–4 meetings a year |
| 0:45–2:15 | Live demo: 3 speakers in Hindi, Marathi and Tamil; crosstalk flagged; minutes appear; a decision read back and approved by voice; lock; edit a line and it turns red; padded attendance list, a judge's phone rings, they say "nahi", meeting flagged | The app |
| 2:15–2:40 | "Voice isn't a feature here. The meeting is speech, and listening is the only way villagers can check what was written in their name." | The meeting flow diagram |
| 2:40–3:00 | "We can't stop a sarpanch from faking a meeting. We make sure the 170 people he faked find out the same day." | Name + tagline |

**Tough questions, ready answers**

| Question | Answer |
| --- | --- |
| Why not just use ChatGPT voice? | ChatGPT answers one person. This records many speakers, locks a shared record, and checks with every name on the list. |
| What if the sarpanch never uses it? | Any villager can record. And once a village records meetings, a scheduled meeting with no recording is itself a warning sign. |
| What if he stages a fake meeting with friends? | Every listed name gets "Kya aap aaye the?". 6 voices against 180 claimed, wrong GPS, no notice: all flagged. |
| How do you know who's speaking? | They say their name first, as they already do. No voice biometrics. |
| Crowds talk over each other. | One speaker at a time, as the chair already runs it. Crosstalk is flagged and repeated; the full audio is kept. |
| Is it legal to record? | Some states already require it: Bihar's rules require photo or video of Gram Sabhas, and Goa panchayats video-record them. We present it as evidence alongside the official minutes. |
| Tribal dialects? | We don't claim them. Audio is kept, marked "language not recognised", and translated later. |
| Privacy for people who object? | Anonymous objections; only minutes are shared; full audio only on dispute or RTI. |
| Doesn't the government have Panchayat NIRNAY? | NIRNAY is filled in by the same officials. Gram Awaaz is run by citizens and checks with them directly. |
| Who pays? | State panchayat departments and NGOs running social audits; speech processing costs about ₹45 per hour of meeting at Sarvam's listed rate, plus messaging. |

## Round 2 playbook

On 27 Nov everyone gets the same problem. Gram Awaaz may not fit it, but its core does: **named speakers → mixed-language transcript → structured record → read back for voice confirmation → locked and shared**. Spend the first hour mapping the problem onto that core, not starting from scratch.

| If the problem is about… | Reuse the core as… |
| --- | --- |
| Civic services | Spoken grievance or police complaint: story in own language → structured complaint in the official language → read back before signing → locked copy and tracking ID |
| Healthcare | Clinic intake: patient speaks symptoms → English summary for the doctor → prescription read back in the patient's language → locked visit record |
| Education | Spoken assessment: student explains in own language → scored understanding → feedback read back → progress record for the teacher |
| Small business | Spoken ledger: "Ramesh, 2 kilo daal, 180 udhaar" → entry → confirmation voice note to the customer → locked record against disputes |
| Everyday access | Two-party agreement (e.g. domestic worker and employer in different languages): both speak → translated terms → each confirms by voice → locked monthly record |

**First hour checklist on 27 Nov**

- [ ] Read the problem twice; write who speaks, who listens, and what record is needed
- [ ] Pick the row above that fits, or name the closest match
- [ ] Rewrite the 3 AI prompts for the new record type
- [ ] Keep the seal, read-back and confirmation steps: they are the part other teams won't have

## Finale plan (13 Dec, on campus)

Shortlisted teams build and demo in person in front of Wispr leadership, AI founders and investors. The shortlist is announced on 2 Dec, which leaves 11 days to harden the build.

**2–12 Dec: before the finale**

- [ ] Fix everything that broke in the Round 2 demo; test on a cheap Android phone
- [ ] Record a real-sounding Gram Sabha with 5–6 friends in 3 languages, with background noise and one crosstalk moment
- [ ] Talk to 2–3 people who know panchayats (a sarpanch, a panchayat secretary, an NGO doing social audits) and use one quote in the pitch
- [ ] Pre-load the demo meeting so the demo works even if the venue Wi-Fi fails
- [ ] Rehearse the 3-minute pitch until it fits in 2:45
- [ ] Prepare a one-page leave-behind: problem, demo QR, impact targets

**On the day**

- [ ] Phone hotspot as backup internet; demo phones charged and joined to the WhatsApp Sandbox
- [ ] Ask one judge to be on the attendance list and give the "nahi" reply live
- [ ] Show building by voice with Wispr Flow for 20 seconds during the build
- [ ] Keep answers to judge questions under 20 seconds each (see the table above)

## Round 1 submissions

Activities 1 and 2 are submitted (solo). Check that Activity 3 is submitted too; Round 1 closes 29 Nov.

**Activity 1 – Idea (simple English, about 420 words)**

```
The problem:
In every Indian village, people meet at the Gram Sabha to decide important things together. They decide which road to build, which families get a house, and whether a company can use village land. But the only record of the meeting is a register. The panchayat secretary writes it later, by hand. This register is often changed. Names of people who did not come are added. Thumbprints are copied. Decisions that nobody voted for are added after the meeting. In one village in Himachal Pradesh, only 68 people came, but the register said 183. Most villagers never find out, because they cannot read the register they put their thumb on.

Who has it, where and how often:
This happens in villages across India. There are more than 2.5 lakh gram panchayats. It hurts most the people who cannot read, women who are not heard, and Adivasi families whose land needs the Gram Sabha's permission. Every village holds this meeting at least 2 to 4 times a year, usually on 26 January, 1 May, 15 August and 2 October. Every meeting decides real money and real land.

The voice-first product:
Gram Awaaz is an app on one phone. The secretary or any villager can hold it. Nobody else needs to install anything.
- When a person stands up to speak, they first say their name and ward: "Main Sunita Patil, ward 3 se." Then they speak in their own language, like Marathi, Hindi or a mix.
- The app writes down who said what. It makes the minutes: who came, what people asked for, what was decided, and who said no.
- At the end, the phone reads every decision out loud in the village language. People say "haan" or "nahi" instead of putting a thumbprint on a page they cannot read.
- The record is locked and sent to people's phones, so nobody can change it later.
- The same evening, every person on the attendance list gets a call: "Aapka naam aaj ki Gram Sabha mein hai. Kya aap aaye the?" If many people say "nahi", everyone knows the register is fake.

Why voice comes first:
A Gram Sabha is people talking. They ask, argue and say no out loud, often in their own dialect. Many of them cannot read or write. Today, the written register is the part that gets faked. Speaking is how villagers take part, and listening is the only way they can check what was written in their name. Without voice, these people cannot check their own village's decisions.
```

**Activity 2 – Prompt:** submitted from activity2\_prompt.md (796 words): users and 22 languages, 11-step voice flow with voice commands and backup buttons, 10 failure cases, red-flag rules, build details.

**Activity 3 – Impact (about 485 words after cuts; scored on who benefits and what changes first, then measurement, then risk; up to 25 points)**

```
Who benefits, and roughly how many:
Every adult in a village is a member of the Gram Sabha. India has more than 2.5 lakh gram panchayats, and about 83 crore people lived in villages in the 2011 Census. The Gram Sabha decides things that change their lives: which MGNREGA works happen, which families get a PMAY house, and whether forest land can be given away.
The people whose day changes the most:
- Villagers who cannot read, who today put their thumbprint on minutes they cannot check.
- Women, whose demands are often not written down.
- Adivasi families, whose land legally needs Gram Sabha consent, and whose consent has been forged in real cases.
- Honest sarpanches and secretaries, who get a record that protects them from false blame.

What changes compared with today:
Today: The secretary writes the register later. Villagers never see it, or cannot read it.
With Gram Awaaz: Every decision is read out in their own language before the meeting ends, and they say "haan" or "nahi" out loud.
Today: Names of people who never came are added to fake the attendance.
With Gram Awaaz: That evening, everyone on the list gets a call: "Kya aap aaye the?" One "nahi" from 100 people exposes a fake meeting the same day, not years later.
Today: Decisions are added after everyone goes home.
With Gram Awaaz: The minutes are locked and sent to villagers' phones. Any change later shows up as tampering.
Today: To complain, a villager has only their word against the register.
With Gram Awaaz: They have a locked recording to take to the BDO, Lokpal, RTI or a court.

How you'd know it worked:
Pilot in 10 gram panchayats for 6 months, compared with 10 similar panchayats that keep paper registers.
- Adoption: at least 80% of Gram Sabhas recorded and locked on the same day.
- Honest attendance: the gap between claimed attendance and confirmed "haan" replies falls below 10%.
- Fraud caught: every "nahi" reply or tamper alert reviewed within 7 days, and we count how many led to a complaint or correction.
- Inclusion: at least 50% more women's demands and objections in the minutes than in old paper registers.
- Awareness: in calls a week later, at least 70% of villagers can say what was decided at their last Gram Sabha.

The main risk:
The biggest risk is adoption. Gram Awaaz works only if at least one honest person records the meeting and villagers' phone numbers are registered. A sarpanch who wants to cheat will not use it. We reduce this in three ways: any villager can record; numbers are registered through self-help groups and ASHA workers who already reach every home; and a scheduled meeting with no recording becomes a warning sign. A second limit is speech accuracy for tribal dialects like Bhili or Gondi. There, we keep the original audio and never guess.
```

## Glossary

| Term | Meaning |
| --- | --- |
| Gram Sabha | Meeting of every adult voter in a village panchayat area; the panchayat answers to it |
| Gram panchayat | The elected village council |
| Sarpanch / pradhan | Elected head of the panchayat; usually chairs the Gram Sabha |
| Panchayat secretary | Government employee who writes the minutes |
| Ward | A section of the village with its own elected member |
| Quorum | Minimum attendance for a valid meeting, often one-tenth of voters |
| Resolution / prastav | A decision put to the meeting |
| Minutes | The written record of who attended and what was decided |
| BDO | Block Development Officer, the government officer above the panchayat |
| Lokpal | Anti-corruption ombudsman that can investigate complaints |
| RTI | Right to Information request for government records |
| MGNREGA | Rural job guarantee scheme; Gram Sabhas approve its works |
| PMAY | Government housing scheme; Gram Sabhas help select families |
| ASHA worker | Village health worker who visits every household |
| Self-help group | Women's savings group, a route to register phone numbers |
| Panchayat NIRNAY | Government portal where panchayats schedule meetings |
| Code-mixing | Switching languages inside one sentence (e.g. Hindi + Marathi) |
| Speech-to-text | Turning spoken audio into written text |
| Text-to-speech | Turning written text into spoken audio |
| Diarization | Automatically splitting audio by who is speaking |
| LLM | Large language model, the AI that turns transcripts into structured minutes |
| JSON | A structured data format the app reads |
| Hash (SHA-256) | A fingerprint of a file; any change makes a different fingerprint |
| Seal | The hash plus time, GPS and photos, sent out so the record can't be quietly changed |
| WhatsApp Sandbox | Twilio's free test setup; only phones that join it can receive messages |
| Offline-first | The app works without internet and syncs later |
| Wispr Flow | The sponsor's voice-dictation app, used to build hands-free |
