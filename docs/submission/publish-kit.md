# Publish kit: paste these, then submit

## 1. GitHub: About box (repo page, gear icon next to "About")

**Description:**
Voice-first Gram Sabha minutes in 11 Indian languages: recorded by speaker turn, read back for a spoken yes/no, sealed with SHA-256, then everyone on the list is asked "Were you there?" so a faked meeting is caught the same day.

**Website:** https://gram-awaaz.vercel.app

**Topics** (type each, press Enter): `gram-sabha` `civic-tech` `voice-first` `speech-to-text` `sarvam-ai` `nextjs` `typescript` `indian-languages` `hackathon` `docker`

Untick "Releases" and "Packages" in the About dialog if you like. Nothing else to change. The README already has the Docker quick start at the top.

## 2. YouTube: studio.youtube.com, Create, Upload videos

**Title:** Gram Awaaz: sealed, multilingual Gram Sabha minutes (India Runs on Voice, Round 2)

**Description:**
In one Himachal village, 68 people came to the Gram Sabha. The register said 183. Gram Awaaz is a voice-first app that records a village meeting one speaker at a time, reads every decision back in the village's language for a spoken yes or no, seals the minutes with a SHA-256 code, and asks everyone on the attendance list "Were you there?" so a faked meeting is caught the same day.

This demo runs in demo mode (no API keys): speech is scripted. With keys, Sarvam does the listening and Gemini writes the cards. A simulated Hindi, Marathi and Tamil test meeting, with synthetic voices, passes 22 of 23 checks against the live pipeline.

Built with Next.js 16, React 19, TypeScript, Tailwind, Sarvam AI (speech-to-text, translate, text-to-speech), Google Gemini, Twilio WhatsApp, Supabase and Docker.

Code: https://github.com/FarhanImtiaz/Gram-Awaaz
Live demo: https://gram-awaaz.vercel.app
Built for Scaler x Wispr Flow, India Runs on Voice, Round 2.

**Chapters:** use the times from `scene-starts.json` after the final build (the list below is the scene order; the build gives the seconds):
0:00 The problem · then New meeting · The whole meeting (sped up) · Any language · Read back · Lock and seal · Were you there? · Verify · Try it

**Settings:** Audience "No, it's not made for kids". Visibility **Unlisted** (or Public). Then open the link in a private window to check it plays.

## 3. Final submission (dashboard): you click this, once
- Repo: https://github.com/FarhanImtiaz/Gram-Awaaz (check it opens signed out)
- Video: your YouTube link
- Deck: `docs/submission/pitch-deck.pdf`
- Live link (optional): https://gram-awaaz.vercel.app
