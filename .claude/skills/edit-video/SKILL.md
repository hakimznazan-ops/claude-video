---
name: edit-video
description: Edit video talking-head jadi TikTok/Reels dengan Remotion dalam repo ini. Guna bila user bagi link Drive atau fail video dan minta edit, preview atau render.
---

# Edit video

## Kehendak user
- Transcribe dulu, baru tentukan animasi, motion graphics dan SFX.
- Jangan tutup muka dengan grafik. Ikut safe zone TikTok dan IG.
- Muzik latar ada, tapi suara mesti jelas.
- Buang ayat berulang dan pause janggal. Cari hook paling kuat dan letak di depan.
- Tunjuk preview dulu. Render final hanya selepas user setuju.

## Langkah
1. `scripts/setup.sh`, kemudian `scripts/ingest.sh <slug> <link>`. Tengok `work/<slug>/sheet.jpg` dan baca transkrip penuh.
2. Dengar semula istilah pelik: `.venv/bin/python scripts/transcribe.py <slug> --check "istilah berkaitan" 9.8-15.1 ...`. Whisper selalu salah untuk loghat dan nama produk (contoh lama: "silet" = singlet, "bikini tu" = beg kuning tu). Yang masih ragu, terutama harga, saiz dan nama, tanya user bersama preview; jangan teka.
3. Tulis `src/videos/<slug>/plan.json` (format di `scripts/build-edit.py`; contoh: `src/videos/compression-singlet/`). Potong di sempadan senyap (`work/<slug>/silence.txt`). Bila ayat diulang, simpan versi paling lancar. Pastikan baju/props bersambung bila susun semula. Satu frasa kapsyen maksimum ~20 aksara.
4. `.venv/bin/python scripts/build-edit.py <slug>`, `scripts/new-video.sh <slug>`, kemudian `transcribe.py <slug> --voice` untuk pastikan potongan masih boleh difahami.
5. `.venv/bin/python scripts/faces.py check <slug>`: grafik mesti bermula di bawah had muka pada saat itu.
6. Tulis grafik dan `sfx` dalam `src/videos/<slug>/index.tsx`. Tambat semuanya pada kata melalui `T(saat footage asal)`.
7. `npx tsc -p .`, kemudian `node scripts/stills.mjs <slug> <dir> <frame,frame>` (ada garisan safe zone). Tengok setiap beat, betulkan.
8. `node scripts/render.mjs <slug>` di background (beberapa minit), semak frame dan loudness, hantar `out/<slug>-preview.mp4`. Selepas user setuju: tambah `--final`.
9. Commit kod sahaja dan push.

## Peraturan reka bentuk
- Perkataan dan grafik tak boleh menutup muka ATAU produk (user pernah tegur). Render `stills.mjs --bare` dulu, cari ruang kosong setiap shot, kemudian tetapkan `capY` dan posisi grafik. Kekalkan dalam x 70-930, y 250-1440. Close-up yang penuh satu skrin: kapsyen kecil di bawah sahaja, tiada grafik.
- Jangan ulang kapsyen sebagai grafik besar. Grafik kecil dan sedikit.
- Grafik mesti menerangkan apa yang disebut (contoh: huruf MAMPAT terhimpit), bukan hiasan. Biar kosong bila produk sedang ditunjuk.
- Kad perlu sekurang-kurangnya ~0.8s di skrin. Teks atas baju cerah perlu latar.
- Guna warna `C`, font Archivo dan komponen dalam `src/lib.tsx`.
- Harga atau promosi: tambah nota "Ikut promosi semasa, harga boleh berubah".

- Video recycle: `shots` dalam VideoDef lepaskan visual dari suara (flip, rate, zoom, b-roll). Cari teks lama yang terbakar dalam footage, elak masanya atau padam dengan inpaint (`clean.py` dalam folder video). Contoh: `src/videos/sling-bag-cordura/`.

## Bunyi
- Suara -15 LUFS, muzik -20 LUFS x 0.2 (~19 dB bawah suara). SFX 0.16 hingga 0.4.
- Lajur ketiga `sfx` ialah saat puncak dalam fail; hentakan jatuh tepat pada frame:
  m2903 impact .91 | m1490 whoosh pantas .71 | m1489 whoosh lembut .71 | m1492 whoosh sinematik 1.08 | m1485 hentakan .14 | m2358, m3005 pop .03 | m2356 notifikasi .05 | m2364 pop keras .01 | m2568 klik 0 | m1120 tick .1 | m2585 suis 0 | m1430 shutter .14 | m2350 sparkle .46 | ding .15
- Guna muzik lain dari video lepas (1190: compression-singlet, 739: sling-bag-cordura).
- Muzik lain: tukar `music` dalam plan.json (id dari mixkit.co). Mixkit percuma, bukan library berbayar; beritahu user kalau ditanya.
