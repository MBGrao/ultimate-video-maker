#!/usr/bin/env bash
# Photo + voice -> lip-synced talking head (Apple GPU, 512 model, GFPGAN face restore, still pose, full photo).
# usage: tools/sadtalker/talk.sh <face.jpg> <voice.wav> <out.mp4> [chunk_seconds]
# Long audio is rendered in chunks (default 12 s) to keep memory low on 16 GB Macs; chunks are joined at the end.
set -euo pipefail
cd "$(dirname "$0")"; . .venv/bin/activate
export PYTORCH_ENABLE_MPS_FALLBACK=1
IMG="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"; WAV="$(cd "$(dirname "$2")" && pwd)/$(basename "$2")"; OUT="$3"; CH="${4:-12}"
TMP="$(mktemp -d)"; D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$WAV")
n=$(python -c "import math;print(math.ceil($D/$CH))"); : > "$TMP/list.txt"
for ((i=0; i<n; i++)); do
  a=$(python -c "print($i*$CH)"); ffmpeg -v error -y -i "$WAV" -ss "$a" -t "$CH" -ar 16000 -ac 1 "$TMP/c$i.wav"
  python inference.py --driven_audio "$TMP/c$i.wav" --source_image "$IMG" --result_dir "$TMP/r$i" \
    --still --preprocess full --enhancer gfpgan --size 512 --batch_size 1 --expression_scale 1.1 > "$TMP/r$i.log" 2>&1
  f=$(find "$TMP/r$i" -maxdepth 2 -name "*.mp4" | head -1)
  ffmpeg -v error -y -i "$f" -an -r 25 -c:v libx264 -crf 14 -pix_fmt yuv420p "$TMP/v$i.mp4"; echo "file '$TMP/v$i.mp4'" >> "$TMP/list.txt"
  echo "chunk $((i+1))/$n done"
done
ffmpeg -v error -y -f concat -safe 0 -i "$TMP/list.txt" -c copy "$OUT"; rm -rf "$TMP"; echo "-> $OUT"
