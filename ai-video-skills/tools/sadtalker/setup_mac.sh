#!/usr/bin/env bash
# One-time setup of SadTalker on Apple Silicon (M1-M5): venv, deps, the basicsr fix, model weights (~2.5 GB, free).
set -euo pipefail
cd "$(dirname "$0")"
PY="${PYTHON:-python3.11}"
command -v "$PY" >/dev/null || PY=python3
"$PY" -m venv .venv
. .venv/bin/activate
pip install -q --upgrade pip
pip install -q torch torchvision torchaudio
pip install -q "numpy<2" face_alignment==1.3.5 imageio imageio-ffmpeg librosa numba resampy pydub scipy "kornia<0.8" \
  tqdm yacs pyyaml joblib scikit-image facexlib av safetensors
pip install -q --no-build-isolation basicsr==1.4.2 gfpgan
# basicsr imports a torchvision module that newer torchvision renamed
F="$(python -c 'import site;print(site.getsitepackages()[0])')/basicsr/data/degradations.py"
sed -i.bak 's/from torchvision.transforms.functional_tensor import rgb_to_grayscale/from torchvision.transforms.functional import rgb_to_grayscale/' "$F"
mkdir -p checkpoints gfpgan/weights
for f in mapping_00109-model.pth.tar mapping_00229-model.pth.tar SadTalker_V0.0.2_256.safetensors SadTalker_V0.0.2_512.safetensors; do
  [ -s "checkpoints/$f" ] || curl -L --fail -o "checkpoints/$f" "https://github.com/OpenTalker/SadTalker/releases/download/v0.0.2-rc/$f"
done
for u in https://github.com/xinntao/facexlib/releases/download/v0.1.0/alignment_WFLW_4HG.pth \
         https://github.com/xinntao/facexlib/releases/download/v0.1.0/detection_Resnet50_Final.pth \
         https://github.com/TencentARC/GFPGAN/releases/download/v1.3.0/GFPGANv1.4.pth \
         https://github.com/xinntao/facexlib/releases/download/v0.2.2/parsing_parsenet.pth; do
  f="gfpgan/weights/$(basename "$u")"; [ -s "$f" ] || curl -L --fail -o "$f" "$u"
done
python -c "import torch; print('ready · torch', torch.__version__, '· Apple GPU (MPS):', torch.backends.mps.is_available())"
