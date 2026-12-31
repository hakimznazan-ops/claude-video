#!/usr/bin/env bash
# scripts/ingest.sh <slug> <link Drive | URL | fail>
# Hasil: public/media/<slug>/talk.mp4, src/videos/<slug>/words.json, work/<slug>/{sheet.jpg,face.json,silence.txt}
set -euo pipefail
cd "$(dirname "$0")/.."; slug=$1; src=$2
[[ $slug =~ ^[a-z0-9-]+$ ]] || { echo "slug: huruf kecil, nombor dan - sahaja"; exit 1; }
W=work/$slug; M=public/media/$slug; mkdir -p "$W" "$M" "src/videos/$slug"
if [[ -f $src ]]; then cp "$src" "$W/src.mov"
elif [[ $src == *drive.google.com* ]]; then
  id=$(grep -oE '(/d/|id=)[A-Za-z0-9_-]{20,}' <<<"$src" | head -1 | sed -E 's#(/d/|id=)##')
  curl -sfSL -o "$W/src.mov" "https://drive.usercontent.google.com/download?id=$id&export=download&confirm=t"
else curl -sfSL -o "$W/src.mov" "$src"; fi
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,avg_frame_rate,color_transfer:format=duration -of default=nw=1 "$W/src.mov" \
  || { echo "Bukan video. Link Drive mesti 'Anyone with the link'."; exit 1; }
# Video iPhone HDR perlu tonemap, kalau tidak warna pudar
VF="scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30"
if ffprobe -v error -select_streams v:0 -show_entries stream=color_transfer -of csv=p=0 "$W/src.mov" | grep -qE 'arib-std-b67|smpte2084'; then
  VF="zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,$VF"
fi
ffmpeg -v error -y -i "$W/src.mov" -vn -ar 48000 "$W/a48.wav"
ffmpeg -v error -y -i "$W/a48.wav" -ac 1 -ar 16000 "$W/a16.wav"
ffmpeg -hide_banner -i "$W/a48.wav" -af silencedetect=noise=-35dB:d=0.25 -f null - 2>&1 | grep -oE 'silence_(start|end): [0-9.]+' > "$W/silence.txt" || true
.venv/bin/python scripts/transcribe.py "$slug" > "$W/transcribe.txt" 2>&1 & T=$!
ffmpeg -v error -y -i "$W/src.mov" -an -vf "$VF" -c:v libx264 -preset veryfast -crf 18 -g 15 -pix_fmt yuv420p "$M/talk.mp4"
.venv/bin/python scripts/faces.py detect "$slug" & F=$!
ffmpeg -v error -y -i "$M/talk.mp4" -vf "fps=1,scale=180:-2,drawtext=text='%{pts\:flt}':fontsize=22:fontcolor=yellow:box=1:boxcolor=black:y=290,tile=12x10" -frames:v 1 "$W/sheet.jpg"
wait $F; wait $T || { cat "$W/transcribe.txt"; exit 1; }
cat "$W/transcribe.txt"; echo "Siap: $W/sheet.jpg, src/videos/$slug/words.json"
