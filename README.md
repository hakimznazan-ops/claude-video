# claude-video

Template Remotion untuk video TikTok / IG Reels (1080x1920).

**Video baru:** buka session Claude baru pada repo ini, bagi link Drive ("Anyone with the link") dan tulis "edit video ni". Aliran kerja ada dalam `.claude/skills/edit-video/SKILL.md`.

    scripts/setup.sh
    scripts/ingest.sh <slug> <link|fail>
    .venv/bin/python scripts/build-edit.py <slug>   # selepas tulis plan.json
    scripts/new-video.sh <slug>
    npm run studio
    npm run preview -- <slug>                       # tambah --final untuk 1080p

- `src/Edit.tsx`, `src/lib.tsx`: gaya dan enjin yang dikongsi
- `src/videos/<slug>/`: potongan, kapsyen dan grafik setiap video
