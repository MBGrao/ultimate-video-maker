# /deck demo video (2026-11-09)

A 30-second 16:9 demo for [github.com/MBGrao/deck-skill](https://github.com/MBGrao/deck-skill): a README GIF plus an MP4 for X and LinkedIn. It has no voiceover; the story is told by on-screen type, music and SFX.

| File | What |
|---|---|
| `final/deck-demo.mp4` | 1920×1080, 30 fps, 30.0 s, H.264 + AAC, −13.8 LUFS, poster baked into frame 0 |
| `final/deck-demo.gif` | 960×540, 12 fps, 8.4 MB, for the repo README (`docs/demo.gif`) |
| `final/poster.png` | Frame at 3.0 s, the hook's "Can't edit text" moment |
| `final/social-preview.png` | 1280×640 GitHub social preview (Settings → Social preview) |
| `final/launch-posts.md` | Drafts: X thread, LinkedIn, Show HN, Reddit, awesome-list entries, release notes |

## Storyboard (120 BPM, cuts on bars)
| Time | Scene |
|---|---|
| 0–4 | Hook: "You can't edit the deck your AI just made." Click the title of an AI slide: it's one picture ("✕ Can't edit text") |
| 4–8 | Terminal: `/deck make a launch deck from this repo` → inspect / plan / design / export (104 editable objects) |
| 8–12 | The 9-slide deck /deck made about itself, popping in on 16th notes |
| 12–18 | Presentation-app mock: double-click the chart, change 2026 from 3.0 to 4.0, bar grows; "tripled" → "quadrupled", 3× → 4× |
| 18–22 | Office check: design vs LibreOffice render, scan line, "✓ Every text box matches" |
| 22–24 | Outputs: .pptx, .pdf, notes, brand, video |
| 24–30 | CTA: /deck, install command, repo URL, "Free · MIT · Claude Code & Codex" |

## Facts
- Every slide image is real /deck output. The self-deck previews come from `deck-tests/deckself`, and the demo slide in `work/demo-slide/` was made with /deck. Its export has 9 editable objects and 0 pictures, and it passes the office check. "104 editable objects" is the real count for the self-deck (102 shapes, 2 charts and tables, 7 pictures).
- The edit scene is a generic presentation-app mock rebuilt in React from the exported slide's measured geometry (`video/src/demoGeom.json`). It has no Microsoft branding. The chart uses example data, and the slide says so.
- The QA scene shows the real design render and the real LibreOffice render of the demo slide.

## Sources
| Part | How |
|---|---|
| Motion | Remotion 4.0.540 (`video/`), Chrome 149 pinned in `remotion.config.ts` |
| Music | `work/music.py`, synthesized from scratch with numpy (Am–F–C–G, 120 BPM): an original track with no licence questions |
| SFX | Kenney CC0 packs bundled with /brag, placed in `work/audio.py` |
| Fonts | Plus Jakarta Sans, Inter, JetBrains Mono (OFL) |

## Re-render
```bash
cd ai-video-skills/projects/deck-skill-demo-20261109
export PATH=/opt/homebrew/opt/node@22/bin:$PATH
cd video && npx remotion studio                                  # preview / edit
node stills.mjs 2.9 13.8 17.6                                    # QA stills → out/stills
npx remotion render DeckDemo out/video_noaudio.mp4 --codec=h264 --crf=17 --muted
npx remotion still Social ../final/social-preview.png --image-format=png
cd ../work && python3 music.py && python3 audio.py               # music/bed.wav → mix_raw.wav
# two-pass loudnorm to -14 LUFS → mix.wav, then mux with the poster as frame 0:
ffmpeg -i ../video/out/video_noaudio.mp4 -i ../final/poster.png -i mix.wav \
  -filter_complex "[0:v][1:v]overlay=0:0:enable='eq(n,0)'[v]" -map "[v]" -map 2:a \
  -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest ../final/deck-demo.mp4
ffmpeg -i ../final/deck-demo.mp4 -vf "fps=12,scale=960:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=160:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" ../final/deck-demo.gif
```
Text, timings and colours live in `video/src/scenes.tsx`, `video/src/parts.tsx` and `video/src/brand.ts`. SFX times in `work/audio.py` follow the scene times.
