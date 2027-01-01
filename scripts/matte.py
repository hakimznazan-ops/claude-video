"""matte.py <slug>: asingkan orang dari background -> public/media/<slug>/fg.webm (VP9 alpha), untuk grafik DI BELAKANG orang (VideoDef.Behind).
Model: RobustVideoMatting mobilenetv3. 4 proses serentak, ~1 minit untuk 36s footage, kemudian encode."""
import os, subprocess, sys
import cv2, numpy as np, onnxruntime as ort
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
slug = sys.argv[1]; V = f"public/media/{slug}/talk.mp4"; M = f"work/{slug}/matte"; R = "work/rvm.onnx"
if len(sys.argv) == 4:
    a, b = map(int, sys.argv[2:]); o = ort.SessionOptions(); o.intra_op_num_threads = 1
    s = ort.InferenceSession(R, o); c = cv2.VideoCapture(V); rec = [np.zeros((1, 1, 1, 1), np.float32)]*4
    st = max(0, a-15)  # pemanasan supaya sambungan bahagian tak nampak
    for _ in range(st): c.grab()
    for n in range(st, b):
        ok, f = c.read()
        if not ok: break
        x = cv2.resize(f, (576, 1024), interpolation=cv2.INTER_AREA)[:, :, ::-1].astype(np.float32).transpose(2, 0, 1)[None]/255
        r = s.run(None, {"src": x, **{f"r{i+1}i": rec[i] for i in range(4)}, "downsample_ratio": np.array([.5], np.float32)}); rec = r[2:]
        if n >= a: cv2.imwrite(f"{M}/{n:05d}.png", (r[1][0, 0]*255).astype(np.uint8))
else:
    os.makedirs(M, exist_ok=True)
    if not os.path.exists(R): subprocess.run(["curl", "-sfL", "-o", R, "https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx"], check=True)
    N = int(cv2.VideoCapture(V).get(7)); K = 4
    for p in [subprocess.Popen([sys.executable, __file__, slug, str(N*i//K), str(N*(i+1)//K)]) for i in range(K)]:
        if p.wait(): sys.exit("matting gagal")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", V, "-framerate", "30", "-i", f"{M}/%05d.png", "-filter_complex", "[1]format=gray,scale=1080:1920[m];[0][m]alphamerge,format=yuva420p", "-c:v", "libvpx-vp9", "-crf", "20", "-b:v", "0", "-deadline", "realtime", "-cpu-used", "6", "-row-mt", "1", "-tile-columns", "2", "-g", "15", "-auto-alt-ref", "0", f"public/media/{slug}/fg.webm"], check=True)
