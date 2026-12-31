"""build-edit.py <slug>: plan.json + words.json + work/<slug>/a48.wav -> edit.json, voice.wav, music.wav

plan.json:
  segs           [[mula, tamat], ...] saat footage asal, ikut turutan dalam edit
  phrases        kapsyen ditulis tangan; mesti sepadan dengan perkataan selepas `fix`
  fix            {"mula perkataan": "teks betul"}; "" bermaksud gabung dengan perkataan sebelum
  retime         {"mula perkataan": [mula, tamat]} bila whisper regangkan perkataan melepasi potongan
  replace_words  [{range:[a,b], words:[[teks,mula,tamat],...]}] ganti semua perkataan dalam julat
  key            perkataan yang dikuningkan
  music          id muzik Mixkit (lalai 1190)
  music_start    saat mula dalam lagu (lalai 0), untuk langkau intro perlahan"""
import json,os,sys,subprocess,numpy as np,soundfile as sf
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),".."))
slug=sys.argv[1]; D=f"src/videos/{slug}"; W=f"work/{slug}"; M=f"public/media/{slug}"; FPS=30; SR=48000
P=json.load(open(f"{D}/plan.json"))
SEGS=P["segs"]; FIX={float(k):v for k,v in P.get("fix",{}).items()}; KEY=set(P.get("key",[])); RT={float(k):v for k,v in P.get("retime",{}).items()}
words=json.load(open(f"{D}/words.json"))
for r in P.get("replace_words",[]):
    words=[w for w in words if not r["range"][0]<w["s"]<r["range"][1]]+[dict(w=w,s=s,e=e) for w,s,e in r["words"]]
for w in words:
    if w["s"] in RT: w["s"],w["e"]=RT[w["s"]]
words.sort(key=lambda w:w["s"])
y=subprocess.run(["ffmpeg","-v","error","-i",f"{W}/a48.wav","-af",
 "highpass=f=85,afftdn=nr=10:nf=-45,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3500:t=q:w=1:g=2,acompressor=threshold=-22dB:ratio=3:attack=6:release=120:makeup=4dB,deesser=i=0.3",
 "-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout
y=np.frombuffer(y,np.float32)
segs=[];caps=[];flat=[];aud=[];f=0
for i,(a,b) in enumerate(SEGS):
    n=round((b-a)*FPS); a=round(a*FPS)/FPS
    x=y[int(round(a*SR)):int(round(a*SR))+n*SR//FPS].copy(); r=int(.008*SR); x[:r]*=np.linspace(0,1,r); x[-r:]*=np.linspace(1,0,r); aud.append(x)
    segs.append(dict(src=a,from_=f,dur=n))
    for w in words:
        if not a-.05<=(w["s"]+w["e"])/2<a+n/FPS: continue
        t=FIX.get(w["s"],w["w"])
        if not t:
            flat[-1]["to"]=f+(w["e"]-a)*FPS; continue
        t=t.replace(".",""); k=t.lower().strip(",?")
        flat.append(dict(t=t,fr=max(f,f+(w["s"]-a)*FPS),to=min(f+n,f+(w["e"]-a)*FPS),key=k in KEY))
    f+=n
i=0
for p in P["phrases"]:
    c=[]; got=""
    while len(got)<len(p) and i<len(flat):
        c.append(flat[i]); got=" ".join(w["t"] for w in c); i+=1
    assert got==p,f"Frasa {p!r} tak sepadan dengan perkataan {got!r}"
    caps.append(c)
assert i==len(flat),"Belum ada dalam phrases: "+" ".join(w["t"] for w in flat[i:])
json.dump(dict(fps=FPS,total=f,segs=segs,caps=[[{**w,"fr":round(w["fr"],1),"to":round(w["to"],1)} for w in c] for c in caps]),open(f"{D}/edit.json","w"),ensure_ascii=False,indent=1)
sf.write(f"{W}/vraw.wav",np.concatenate(aud),SR)
mid=P.get("music",1190); mus=f"public/music/{mid}.mp3"
if not os.path.exists(mus):
    os.makedirs("public/music",exist_ok=True)
    subprocess.run(["curl","-sfL","-A","Mozilla/5.0","-o",mus,f"https://assets.mixkit.co/music/{mid}/{mid}.mp3"],check=True)
ms=P.get("music_start",0)
def ln(i,o,I,extra=""): subprocess.run(["ffmpeg","-v","error","-y","-i",i,"-af",f"{extra}loudnorm=I={I}:TP=-1.5:LRA=7","-ar","48000",o],check=True)
ln(f"{W}/vraw.wav",f"{M}/voice.wav",-15)
ln(mus,f"{M}/music.wav",-20,f"atrim={ms}:{ms+f/FPS+1},asetpts=PTS-STARTPTS,equalizer=f=2200:t=o:w=2:g=-5,")
print(f,f/FPS); print("\n".join(f"{c[0]['fr']/30:.2f} "+" ".join(w['t'] for w in c) for c in caps))
