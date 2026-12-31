"""Potongan + kapsyen + suara. Input: scripts/words.json (whisper) dan <workdir>/a48.wav. Guna: build-edit.py <workdir>"""
import json,sys,subprocess,numpy as np,soundfile as sf
W=sys.argv[1]; FPS=30; SR=48000
SEGS=[(59.16,60.98),(11.55,16.22),(4.48,11.30),(16.24,17.82),(18.10,20.76),(21.02,21.98),(24.60,26.92),
 (32.98,38.66),(39.24,43.16),(47.96,49.20),(50.12,51.90),(52.42,54.46),(54.46,59.14),(61.36,62.02),(62.06,66.46),(67.10,68.00)]
FIX={59.74:"korang punya",12.42:"stretchable",12.76:"",15.66:"boroi",10.34:"Elok",25.5:"t-shirt",25.68:"",26.66:"singlet",
 35.08:"singlet",37.66:"atau",39.26:"warna-warna",39.74:"",48.6:"t-shirt",48.86:"",51.1:"compression",52.62:"elok",54.68:"mana-mana",54.8:"",
 55.1:"yang",55.42:"bagi",64.04:"beg kuning",64.98:"laju-laju",65.18:"",8.5:"60kg",7.7:"165cm"}
KEY={"xl","menonjol","perut","mampat","stretchable","boroi","size","165cm","60kg","m","ngam","inner","luar","kemas","t-shirt","singlet","keburukan","jarang",
 "terang","bra","hitam","compression","elok","cantik","ootd","rm15","beg kuning","laju-laju","murah","recommend","puas","hati"}
words=[w for w in json.load(open("scripts/words.json")) if not 2<w["s"]<5.7]
words+=[dict(w=w,s=s,e=e) for w,s,e in [("Kalau",4.5,4.72),("XL",4.72,5.0),("pakai",5.0,5.28),("size",5.28,5.44),("apa?",5.44,5.7)]]
for w in words: # sempadan perkataan yang whisper regangkan melepasi titik potong
    if w["s"]==43.04: w["e"]=43.15
    if w["s"]==60.98: w["s"],w["e"]=61.36,61.62
    if w["s"]==51.92: w["s"]=52.42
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
# pecahan frasa ditulis tangan; mesti sepadan dengan perkataan di atas
PH="""Nak sorok sikit/korang punya perut/yang menonjol tu/Dekat depan ni/dia jenis/stretchable tu/So dia memang akan/bagi mampat/kita punya perut ni/
Tak nampak/boroi sangat/Kalau XL/pakai size apa?/Ambil size/ikut badan korang/Macam aku sekarang ni/tinggi 165cm/berat aku 60kg/aku pakai size M/Memang ngam/
Elok dekat badan/korang tengok kan/So mana nak pakai/dekat dalam/Sebagai inner/Lepas tu pakai/sarung kat luar/macam ni/Memang nampak/baju kemas/
Tinggal korang pilih/nak ambil yang t-shirt/ataupun jenis/yang singlet/dia punya keburukan dia/kalau pakai singlet/dia akan nampak/macam ni/
kalau kau pakai baju/yang jarang/atau pakai baju/yang jenis/warna-warna terang/kalau tak nak pakai/nampak macam bra/kau pakai yang/warna hitam/
kau ambil yang jenis/t-shirt tau/semua dia memang/jenis compression/kau tengok/dia memang/elok gila/letak dekat badan kita/memang cantik/
so mana-mana/yang nak bagi/nampak kemas/waktu tu pakai baju/nak ambil gambar/OOTD kan/Memang recommend/Nak dapatkan harga/tak sampai RM15/
dekat dalam/beg kuning tu/Pergi get/laju-laju/Sementara harga/tengah murah/Memang puas hati"""
i=0
for p in PH.replace("\n","").split("/"):
    c=[]; got=""
    while len(got)<len(p):
        c.append(flat[i]); got=" ".join(w["t"] for w in c); i+=1
    assert got==p,(p,got)
    caps.append(c)
assert i==len(flat)
json.dump(dict(fps=FPS,total=f,segs=segs,caps=[[{**w,"fr":round(w["fr"],1),"to":round(w["to"],1)} for w in c] for c in caps]),open("src/edit.json","w"),ensure_ascii=False,indent=1)
sf.write(f"{W}/vraw.wav",np.concatenate(aud),SR)
def ln(i,o,I,extra=""): subprocess.run(["ffmpeg","-v","error","-y","-i",i,"-af",f"{extra}loudnorm=I={I}:TP=-1.5:LRA=7","-ar","48000",o],check=True)
ln(f"{W}/vraw.wav","public/media/voice.wav",-15)
ln("public/media/music-src.mp3","public/media/music.wav",-20,f"atrim=0:{f/FPS+1},equalizer=f=2200:t=o:w=2:g=-5,")
print(f,f/FPS); print("\n".join(f"{c[0]['fr']/30:.2f} "+" ".join(w['t'] for w in c) for c in caps))
