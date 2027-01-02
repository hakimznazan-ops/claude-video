#!/usr/bin/env bash
# scripts/grade.sh <slug>: src.mov (4K) -> talk-hd.mp4 1296x2304, kurang noise, lebih tajam, cahaya ala studio. Guna media: 'talk-hd' dalam VideoDef.
set -euo pipefail
cd "$(dirname "$0")/.."
ffmpeg -v error -y -filter_threads 4 -i "work/$1/src.mov" -an -vf "hqdn3d=2:1.5:4:4,scale=1296:2304:flags=lanczos,fps=30,colorbalance=rm=-.03:bm=.045:rh=-.04:bh=.06,curves=all='0/0 .12/.10 .3/.33 .5/.585 .78/.86 1/1',cas=.55,unsharp=7:7:.25,vignette=angle=PI/8:x0=w*.5:y0=h*.35,format=yuv420p" \
 -c:v libx264 -preset veryfast -crf 15 -g 15 "public/media/$1/talk-hd.mp4"
