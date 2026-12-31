# claude-video

Edit Remotion 1080x1920 untuk TikTok / IG Reels.

    npm install
    scripts/fetch-assets.sh <footage.mov> <workdir>
    python3 scripts/build-edit.py <workdir>   # potongan, kapsyen, suara, muzik
    npm run studio                            # edit interaktif
    npm run preview                           # out/preview.mp4 (720p)
    npm run final                             # out/final.mp4 (1080p)

- `scripts/build-edit.py`: senarai potongan (`SEGS`), pembetulan transkrip (`FIX`), pecahan kapsyen (`PH`)
- `src/beats.tsx`: motion graphics, ditambat pada masa footage asal melalui `T(saat)`
- `src/Video.tsx`: klip, kapsyen, SFX, muzik. Prop `guides` papar safe zone.
