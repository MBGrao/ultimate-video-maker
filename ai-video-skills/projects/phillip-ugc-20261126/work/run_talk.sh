#!/bin/zsh
# Full SadTalker render in 3 chunks split at jump cuts (Apple GPU via MPS, 512 + GFPGAN, still pose, full photo).
cd /Users/mbgrao/Desktop/brag/ai-video-skills/tools/SadTalker && . .venv/bin/activate
export PYTORCH_ENABLE_MPS_FALLBACK=1
chunks=("1 0 13.83" "2 13.83 25.07" "3 25.07 39.69")
for c in "${chunks[@]}"; do
  parts=(${=c}); i=$parts[1]; a=$parts[2]; b=$parts[3]
  [ -s /Users/mbgrao/Desktop/brag/ai-video-skills/projects/phillip-ugc-20261126/video/public/clips/talk_$i.mp4 ] && { echo "chunk $i exists, skip"; continue; }
  ffmpeg -v error -y -i /Users/mbgrao/Desktop/brag/ai-video-skills/projects/phillip-ugc-20261126/work/voice_master_16k.wav -ss $a -to $b /Users/mbgrao/Desktop/brag/ai-video-skills/projects/phillip-ugc-20261126/work/chunk_$i.wav
  rm -rf /Users/mbgrao/Desktop/brag/ai-video-skills/projects/phillip-ugc-20261126/work/sad/full_$i
  echo "chunk $i ($a-$b) start $(date +%H:%M:%S)"
  python inference.py --driven_audio /Users/mbgrao/Desktop/brag/ai-video-skills/projects/phillip-ugc-20261126/work/chunk_$i.wav --source_image /Users/mbgrao/Desktop/brag/ai-video-skills/projects/phillip-ugc-20261126/work/phillip_front_900.jpg --result_dir /Users/mbgrao/Desktop/brag/ai-video-skills/projects/phillip-ugc-20261126/work/sad/full_$i --still --preprocess full --enhancer gfpgan --size 512 --batch_size 1 --expression_scale 1.1 > /Users/mbgrao/Desktop/brag/ai-video-skills/projects/phillip-ugc-20261126/work/sad/full_$i.log 2>&1
  out=$(find /Users/mbgrao/Desktop/brag/ai-video-skills/projects/phillip-ugc-20261126/work/sad/full_$i -maxdepth 2 -name "*.mp4" | grep -v "##" | head -1); [ -z "$out" ] && out=$(find /Users/mbgrao/Desktop/brag/ai-video-skills/projects/phillip-ugc-20261126/work/sad/full_$i -maxdepth 2 -name "*.mp4" | head -1)
  if [ -n "$out" ]; then ffmpeg -v error -y -i "$out" -an -r 25 -c:v libx264 -crf 14 -pix_fmt yuv420p /Users/mbgrao/Desktop/brag/ai-video-skills/projects/phillip-ugc-20261126/video/public/clips/talk_$i.mp4; echo "chunk $i done $(date +%H:%M:%S) -> talk_$i.mp4"; else echo "chunk $i FAILED"; tail -5 /Users/mbgrao/Desktop/brag/ai-video-skills/projects/phillip-ugc-20261126/work/sad/full_$i.log; exit 1; fi
done
echo ALL DONE
