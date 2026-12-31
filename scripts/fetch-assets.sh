#!/usr/bin/env bash
# Muat turun SFX/muzik (Mixkit Free License, tak di-commit) dan sediakan footage.
# Guna: scripts/fetch-assets.sh <footage.mov> <workdir>; kemudian python3 scripts/build-edit.py <workdir> (perlu numpy, soundfile)
set -euo pipefail
cd "$(dirname "$0")/.."; mkdir -p public/sfx public/media "$2"
for i in 1489 1490 1492 1485 1430 1120 2350 2356 2358 2364 2568 2585 2903 3005; do
  curl -sfL -A Mozilla/5.0 -o "public/sfx/m$i.wav" "https://assets.mixkit.co/active_storage/sfx/$i/$i.wav"
done
curl -sfL -o public/sfx/ding.wav https://remotion.media/ding.wav
curl -sfL -A Mozilla/5.0 -o public/media/music-src.mp3 https://assets.mixkit.co/music/1190/1190.mp3
ffmpeg -v error -y -i "$1" -vn -ar 48000 "$2/a48.wav"
ffmpeg -v error -y -i "$1" -an -vf scale=1080:1920,fps=30 -c:v libx264 -preset veryfast -crf 18 -g 15 -pix_fmt yuv420p public/media/talk.mp4
