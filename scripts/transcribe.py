"""transcribe.py <slug>                          -> words.json (large-v3-turbo, masa setiap perkataan)
transcribe.py <slug> --check "istilah" a-b a-b   -> dengar semula bahagian kabur dengan large-v3
transcribe.py <slug> --voice                     -> transkrip voice.wav hasil potongan (semak potongan)"""
import json, os, sys
import soundfile as sf
from faster_whisper import WhisperModel
slug, args = sys.argv[1], sys.argv[2:]
opt = dict(language="ms", beam_size=5, condition_on_previous_text=False)
load = lambda n: WhisperModel(n, device="cpu", compute_type="int8", cpu_threads=max(2, (os.cpu_count() or 4) - 1))
if args[:1] == ["--voice"]:
    os.system(f"ffmpeg -v error -y -i public/media/{slug}/voice.wav -ac 1 -ar 16000 work/{slug}/v16.wav")
    for s in load("large-v3-turbo").transcribe(sf.read(f"work/{slug}/v16.wav", dtype="float32")[0], **opt)[0]: print(f"{s.start:.1f} {s.text}")
    sys.exit()
a = sf.read(f"work/{slug}/a16.wav", dtype="float32")[0]
if args[:1] == ["--check"]:
    m = load("large-v3")
    for r in args[2:]:
        s, e = map(float, r.split("-"))
        for p in (args[1], None):
            print(r, "hint" if p else "-", " ".join(x.text.strip() for x in m.transcribe(a[int(s*16000):int(e*16000)], initial_prompt=p, **opt)[0]), flush=True)
    sys.exit()
out = []
for s in load("large-v3-turbo").transcribe(a, word_timestamps=True, initial_prompt="Video ni bahasa Melayu campur English.", **opt)[0]:
    print(f"[{s.start:.2f}-{s.end:.2f}]{s.text}", flush=True)
    out += [dict(w=w.word.strip(), s=round(w.start, 2), e=round(w.end, 2), p=round(w.probability, 2)) for w in s.words]
json.dump(out, open(f"src/videos/{slug}/words.json", "w"), ensure_ascii=False)
print(" ".join(f"{w['w']}@{w['s']}-{w['e']}({w['p']})" for w in out))
