#!/usr/bin/env bash
# scripts/grade.sh <slug>: src.mov (4K) -> talk-hd.mp4 1188x2112, kurang noise, lebih tajam, cahaya ala studio. Guna media: 'talk-hd' dalam VideoDef.
set -euo pipefail
cd "$(dirname "$0")/.."
ffmpeg -v error -y -filter_threads 4 -i "work/$1/src.mov" -an -vf "scale=1188:2112:flags=lanczos,fps=30,hqdn3d=1.5:1.2:4:4,colorbalance=rm=-.02:bm=.035:rh=-.04:bh=.06,curves=all='0/0 .1/.1 .3/.38 .5/.615 .78/.88 1/1',cas=.6,format=yuv420p" \
 -c:v libx264 -preset veryfast -crf 15 -g 15 "public/media/$1/talk-hd.mp4"
