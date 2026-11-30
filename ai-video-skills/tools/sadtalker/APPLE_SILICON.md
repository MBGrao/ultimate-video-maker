# SadTalker on Apple Silicon

[SadTalker](https://github.com/OpenTalker/SadTalker) (Tencent AI Lab, Apache 2.0) turns **one photo plus a voice track** into a lip-synced talking head with blinks and facial expressions. This copy is upstream commit `cd4c046` (see `UPSTREAM_COMMIT`), patched to run on the Mac's GPU. Upstream's `examples/` and `docs/` folders are left out to keep the repo small.

## Setup and use
```bash
ai-video-skills/tools/sadtalker/setup_mac.sh                     # venv, deps, ~2.5 GB of free weights
ai-video-skills/tools/sadtalker/talk.sh face.jpg voice.wav out.mp4
```
- **Speed:** about 5.6 s per frame on an M5 at 512 px with GFPGAN, so about 2.5 minutes per second of video.
- **Memory:** long tracks render in 12-second chunks, so 16 GB Macs don't run out of memory.

## Changes from upstream (Apache 2.0 §4b), full diff in `APPLE_SILICON.patch`
- `inference.py`: uses the Apple GPU (`mps`) when there's no CUDA, and all CPU threads for the ops it can't run.
- `src/facerender/modules/util.py`: `make_coordinate_grid` accepts the `torch.mps.FloatTensor` type, which `.type()` rejects.
- `src/facerender/modules/dense_motion.py`: `.type(x.type())` replaced with `.to(x)`.
- `src/utils/face_enhancer.py`: GFPGAN runs on `mps`.
- `src/face3d/util/preprocess.py`, `src/face3d/util/my_awing_arch.py`: numpy ≥1.24 fixes (`np.float`, ragged arrays).
- `setup_mac.sh`: installs current versions (Python 3.11, torch 2.x) and fixes basicsr's removed `torchvision.transforms.functional_tensor` import.

## Tips for good results
- Use a front-facing photo with the mouth closed, even light, and the face filling about a third of the frame.
- `--still` keeps the head steady. Add natural motion in the edit instead (handheld shake and punch-ins in Remotion).
- Only animate people who agreed to it.
