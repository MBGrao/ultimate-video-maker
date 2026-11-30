# /deck ad: "Your AI made 9 slides. You can't edit one word." (2026-11-09)

v2 of the [/deck demo](../deck-skill-demo-20261109/), rebuilt as a paid-tool ad with a voiceover, in two cuts that share one timeline and one mix.

| File | What |
|---|---|
| `final/deck-ad-9x16.mp4` | 1080×1920, 30 s, for Reels, TikTok, Shorts and Meta Stories/Reels ads |
| `final/deck-ad-16x9.mp4` | 1920×1080, 30 s, for X, LinkedIn and YouTube |
| `final/poster-9x16.jpg`, `poster-16x9.jpg` | The hook at 3.5 s, also baked into frame 0 |
| `final/deck-ad.srt` | Captions, one cue per voice line |
| `final/share-copy.txt` | Post captions and ad copy |

Both cuts: 30 fps, H.264 + AAC, −14.2 LUFS, true peak −1.5 dBFS.

## What's better than v1
- **Voiceover:** ElevenLabs `eleven_v3`, Liam. Every on-screen headline is spoken, and every spoken line is on screen. Headline words appear in sync with the word timestamps, and the edit-scene captions light up word by word. A Whisper read-back of the final mix returns the full script.
- **Hook:** "Your AI made 9 slides. You can't edit one word." scores 80.8 STRONG in `hookscore.py`, up from v1's 48.6. The hook slide is a real gpt-image render, which is exactly what image-based slide tools hand you. Content is on screen from frame 1.
- **Music:** ElevenLabs Music at 120 BPM, rearranged on bar lines:
  - a filter-sweep intro built from the track's own groove
  - the drop at the 4.0 s cut
  - a short break and a boom on the /deck end card
  - a final hit as "Free on GitHub" lands at 28.45 s
- **SFX:** ElevenLabs (click, error, pop, riser, grow, success, typing, boom) plus Kenney CC0. SFX duck 3 dB under the voice.
- **9:16 layout:** built for the platform safe zones; everything that matters sits between y 230 and 1460.
  - The edit scene uses the app's notes pane, and the chart-data sheet slides up from the bottom.
  - The office check is a before/after slider.
  - The hook shows all 9 thumbnails of the AI deck flagged "IMG".

## Hooks (`hookscore.py`)
| Score | Hook |
|---|---|
| **80.8** | Your AI made 9 slides. You can't edit one word. ← used |
| 77.8 | You can't edit the deck your AI just made. Click a title. |
| 77.8 | I made AI decks I can actually edit in PowerPoint. Free. |
| 51.0 | Stop sending clients pictures of slides. |
| 48.6 | You can't edit the deck your AI just made. (v1) |

## Beat sheet
| Time | Voice (= on-screen) | Picture |
|---|---|---|
| 0–4 | Your AI made 9 slides. You can't edit one word. | AI slide in a presentation app; clicking the title selects "Picture · 1 object", then "✕ Can't edit text" |
| 4–8 | /deck reads your real site, repo or docs. | Terminal: inspect → plan → design → export (104 editable objects) |
| 8–12 | 9 slides. On brand. Speaker notes included. | The real 9-slide self-deck |
| 12–18.6 | Double-click the chart. Edit the data. · Click any text. Just type. | 2026: 3.0 → 4.0 and the bar grows; "tripled" → "quadrupled"; 3× → 4× |
| 18.6–22 | Checked in a real office app before you see it. | Design vs LibreOffice render, every text box ticked |
| 22–24 | One prompt. Everything you ship. | .pptx · .pdf · notes · brand · video |
| 24–30 | Website, repo or doc in. Editable PowerPoint out. · Free on GitHub. | /deck, install command, github.com/MBGrao/deck-skill |

## Paid usage
| Service | Used for | Cost |
|---|---|---|
| ElevenLabs (Creator plan) | Voice: 9 lines, 351 characters | ~351 credits |
| ElevenLabs | Music: 2 takes (composition plan + prompt); the prompt take is used | plan credits |
| ElevenLabs | 8 sound effects | plan credits |
| OpenAI `gpt-image-2.6-sunburst` | 1 image, 1536×1024, high quality | ~$0.25 |

## Facts
- Everything except the opening "AI slide" is real /deck output: the 9 slide previews, the demo slide and its LibreOffice render. The opening slide was generated with gpt-image on purpose, to show what image-based tools produce. "104 editable objects" is the real count for the self-deck.
- The presentation app is a generic mock with no Microsoft branding. The chart uses example data, and the slide and the notes pane both say so.

## Re-render
```bash
cd ai-video-skills/projects/deck-skill-ad-20261109
export PATH=/opt/homebrew/opt/node@22/bin:$PATH
cd work
node --env-file=/Users/mbgrao/Desktop/brag/.env.local tts.mjs             # voice → vo/*.mp3 + vo/words.json (then copy to ../video/src/vo.json)
node --env-file=/Users/mbgrao/Desktop/brag/.env.local audio_gen.mjs       # music + SFX (paid; skip if music/ and sfx/ exist)
env -u OPENAI_API_KEY node --env-file=/Users/mbgrao/Desktop/brag/.env image_gen.mjs   # AI slide (paid)
python3 audio.py                                                          # → mix_raw.wav, then two-pass loudnorm -14 → mix.wav
cd ../video
COMP=DeckAd9x16 node stills.mjs 2.9 14.8 20.9                             # QA stills
npx remotion render DeckAd9x16 out/ad9x16_noaudio.mp4 --codec=h264 --crf=17 --muted
npx remotion render DeckAd16x9 out/ad16x9_noaudio.mp4 --codec=h264 --crf=17 --muted
# mux each with its poster as frame 0: overlay=0:0:enable='eq(n,0)' (see the demo project README)
```
Timings: `video/src/timeline.ts` (actions) and `video/src/vo.json` (voice). Layouts: `scenes.tsx` (16:9) and `scenesV.tsx` (9:16).
