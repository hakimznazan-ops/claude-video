"""faces.py detect <slug> -> work/<slug>/face.json;  faces.py check <slug> -> had bawah muka setiap saat edit (selepas zoom)."""
import json, sys
cmd, slug = sys.argv[1:3]; J = f"work/{slug}/face.json"
if cmd == "detect":
    import cv2
    c = cv2.VideoCapture(f"public/media/{slug}/talk.mp4"); d = cv2.FaceDetectorYN.create("work/yunet.onnx", "", (360, 640), 0.5); n = 0; out = []
    while c.grab():
        if n % 6 == 0:
            _, r = d.detect(cv2.resize(c.retrieve()[1], (360, 640)))
            out.append([round(n/30, 2)] + ([int(v*3) for v in max(r, key=lambda x: x[2]*x[3])[:4]] if r is not None else [None]))
        n += 1
    json.dump(out, open(J, "w")); print(f"{len(out)} sampel muka")
else:
    e = json.load(open(f"src/videos/{slug}/edit.json")); by = {}
    for s in e["segs"]:
        for r in json.load(open(J)):
            if s["src"] <= r[0] <= s["src"] + s["dur"]/30:
                t = int(s["from_"]/30 + r[0] - s["src"]); by.setdefault(t, []).append(None if r[1] is None else round((r[2]+r[4])*1.15))
    print("Saat edit: y paling bawah muka (andaian zoom 1.15). Grafik mesti bermula di bawah nilai ini.")
    for t, v in sorted(by.items()):
        y = [x for x in v if x is not None]; print(f"{t:3d}s {max(y) if y else '-'}{'  (ada sampel tanpa muka)' if None in v else ''}")
