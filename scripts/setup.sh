#!/usr/bin/env bash
# Sekali setiap session baru: dependencies + SFX (Mixkit Free License, tak di-commit).
set -euo pipefail
cd "$(dirname "$0")/.."; mkdir -p public/sfx public/music work
npm ci --no-fund --no-audit --silent & N=$!
(python3 -m venv .venv && .venv/bin/pip -q install -r scripts/requirements.txt) & P=$!
(for i in 1489 1490 1492 1485 1430 1120 2350 2356 2358 2364 2568 2585 2903 3005 2378 1311 1317 1063 1993; do
  [ -s public/sfx/m$i.wav ] || curl -sfL -A Mozilla/5.0 -o public/sfx/m$i.wav "https://assets.mixkit.co/active_storage/sfx/$i/$i.wav"
done
[ -s public/sfx/ding.wav ] || curl -sfL -o public/sfx/ding.wav https://remotion.media/ding.wav
[ -s work/yunet.onnx ] || curl -sfL -o work/yunet.onnx https://media.githubusercontent.com/media/opencv/opencv_zoo/main/models/face_detection_yunet/face_detection_yunet_2023mar.onnx) & A=$!
wait $N; wait $P; wait $A
.venv/bin/python scripts/zip-sfx.py
echo "Setup siap"
