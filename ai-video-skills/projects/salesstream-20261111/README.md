# Sales Stream: "Mitternacht" (German brand film)

**Outputs:**
- `salesstream-reel-9x16.mp4`: Instagram/TikTok · 1080×1920 · 48.9 s · −13.7 LUFS · poster: the panther's leap, baked in as frame 0
- `salesstream-film-16x9.mp4`: website ("1-Minuten-Video ansehen") / YouTube · 1920×1080 · same edit · poster: logo + tagline
- `.srt` German subtitles (also burned in) · `salesstream-reel.caption.txt` German IG caption

**Brief:** an emotional, fiery, music-led video for https://marketing-automation.online that gets people excited. Use the two brand images (the panther logo and the app icon) and OpenAI images.

## Story
| Time | Scene | Voice (Helmut, German epic trailer voice) |
|---|---|---|
| 0–4.9 | Midnight: Lena (a fictional coach) typing DMs by phone light, rain, 00:00 | „Es ist Mitternacht. Und du schreibst immer noch jede DM einzeln.“ |
| 4.9–11.3 | Five hopeful „Hey 👋“, then a flood of 100, all „Gesehen“, then **0 Antworten** | „Hundert Profile. Hundertmal dasselbe ‚Hey‘. Und keiner antwortet.“ |
| 11.3–15.1 | Silence. The panther's eyes open in the dark and flash on „jagt“ | *(whispered)* „Was wäre, wenn jemand für dich jagt?“ |
| 15.1 | **Drop:** white flash, the panther leaps through embers, trailer impact | |
| 15.9–18.3 | Dashboard · Kunden finden: „Wen möchtest du erreichen?“, profiles stream in, „passt ✓“ | „Sales Stream findet die Leute, die zu dir passen.“ |
| 18.3–25.3 | AI reads @mira.yoga (Bio / Post / Foto chips), writes the opener, „Qualitätsprüfung ✓ · Gesendet · mit Pause“ | „Liest ihre Bio, ihre Posts, ihre Fotos. Und schreibt jeder Person eine erste Nachricht, die wirklich auf sie eingeht.“ |
| 25.3–28.9 | Campaign queue: „Nächster Versand in 4:12“, 38 of 100 today, chips | „In menschlichem Tempo. Mit Pausen. Nur tagsüber.“ |
| 28.9–34.5 | Chats: 🔥 heißer Lead „Was kostet der Kurs?“, AI reply, „Von der KI beantwortet · 2 Min.“, „✋ wartet auf dich“ | „Jede Antwort landet in einem Posteingang, wo die KI antwortet oder auf dich wartet.“ |
| 34.5–37.9 | Lena asleep, smiling, as the notifications arrive, then a whip to the panther sprinting along a river of message bubbles | „Du schläfst. Der Stream läuft weiter.“ |
| 37.9–43.3 | The real Sales Stream logo, light sweep on the metal, embers, tagline | „Sales Stream. Jede erste Nachricht, für genau eine Person geschrieben.“ |
| 43.3–48.9 | App icon · Jetzt starten → · marketing-automation.online · by Outstanding Marketing | „Jetzt starten auf marketing-automation.online.“ |

## How it was made
- **Research:** a headless browser logged into the client dashboard (read-only, navigation links only) and captured all 17 pages in English and German. The film copies its look: the Aurora theme (#08070D and the pink → coral → orange → violet gradient), Geist, Geist Mono and Instrument Serif, and the German UI labels.
- **Claims:** every claim and on-screen line comes from the site's own German copy. That includes the headline, „Was kostet der Kurs?“, „Von der KI beantwortet · 2 Min.“ and the „Hey Mira…“ opener.
- **No real client data appears.** All names in the film (anna.yogaflow, mira.yoga, nele.atmet…) are invented. The dashboard was rebuilt in Remotion, not screen-recorded.
- **Voice:** ElevenLabs `eleven_v3`, **Helmut (German Epic Trailer Voice)**.
  - Chosen over Manuel, Alexander and Leonard by audition and Whisper (medium) read-back.
  - The product lines are tightened 12% and the emotional lines 5%, pitch kept.
  - Whisper reads all 13 lines back from the final mix.
- **Music:** ElevenLabs `music_v1`, composed with a plan cut to the scenes: Midnight (piano, heartbeat), then The turn, then The hunt (trailer drums, fiery brass), then Peak (soaring strings), then Finale.
  - The mix drops the score to near-silence under the whispered turn.
  - A trailer impact, whoosh, growl and embers land exactly on the drop.
- **Images:** OpenAI `gpt-image-2.6-sunburst`, 11 images.
  - The panther shots (eyes, leap, run) are edited from the two brand images, so it's the brand's own panther.
  - Lena comes from one character reference.
  - Every scene was generated in both 9:16 and 16:9.
- **Motion:** Remotion. One codebase renders both formats; the dashboard window gets a sidebar in 16:9 and a compact top bar in 9:16.
- **Mix:** the voice sits 14 dB above the music while it speaks. The music swells to full between lines. Loudness is −13.7 LUFS.

## Caption note
`caption.py` passes everything except its "one ask" check. It only recognises English asks ("Comment X"), so it misses „Kommentiere STREAM“. The ask is there, once, in the first line. Set up an auto-DM for **STREAM** before posting.

## Privacy
`research/` holds the dashboard screenshots and texts of the client account. They contain real Instagram handles and messages, so keep them local and never publish or commit them. The login was only passed as an environment variable and isn't stored anywhere.
