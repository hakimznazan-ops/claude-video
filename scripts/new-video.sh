#!/usr/bin/env bash
# scripts/new-video.sh <slug>: cipta index.tsx dan daftar video (selepas build-edit.py)
set -euo pipefail
cd "$(dirname "$0")/.."; slug=$1; D=src/videos/$slug
[ -f "$D/edit.json" ] || { echo "Jalankan build-edit.py $slug dulu"; exit 1; }
[ ! -e "$D/index.tsx" ] || { echo "$D/index.tsx dah ada"; exit 1; }
v=v_${slug//-/_}
sed "s/__SLUG__/$slug/g" templates/index.tsx.txt > "$D/index.tsx"
sed -i "s#^// new-video.sh#import {video as $v} from './$slug';\n&#; s#^\];#  $v,\n];#" src/videos/index.ts
echo "Didaftarkan: $slug"
