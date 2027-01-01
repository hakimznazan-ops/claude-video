"""Padam teks TikTok lama yang terbakar (4.85-6.27s dan 8.6-9.62s) -> talk.mp4. Jalankan dari root repo selepas ingest.sh."""
import cv2,numpy as np,subprocess
W="work/sling-bag-cordura"; M="public/media/sling-bag-cordura"
c=cv2.VideoCapture(f"{W}/src.mov"); k=np.ones((7,7),np.uint8)
p=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","bgr24","-s","576x1024","-r","30","-i","-","-vf","hqdn3d=1.5:1.5:3:3,scale=1080:1920:flags=lanczos,unsharp=5:5:0.7:3:3:0","-c:v","libx264","-preset","veryfast","-crf","18","-g","15","-pix_fmt","yuv420p",f"{M}/clean.mp4"],stdin=subprocess.PIPE)
def mask(f,x0,y0,x1,y1):
    h=cv2.cvtColor(f,cv2.COLOR_BGR2HSV); m=np.zeros(f.shape[:2],np.uint8)
    m[y0:y1,x0:x1]=((h[y0:y1,x0:x1,2]>150)&(h[y0:y1,x0:x1,1]<70))*255
    return cv2.dilate(m,k)
i=0
while True:
    ok,f=c.read()
    if not ok: break
    t=i/30
    if 4.85<=t<6.27:
        # tampal tenunan kain dari sebelah atas-kanan (selari arah tenunan), samakan cahaya dengan inpaint
        m=mask(f,100,300,300,425); base=cv2.inpaint(f,m,4,cv2.INPAINT_TELEA)
        dx,dy=90,-95; src=np.roll(f,(-dy,-dx),(0,1)).astype(np.float32)
        det=src-cv2.GaussianBlur(src,(0,0),6); low=cv2.GaussianBlur(base,(0,0),6).astype(np.float32)
        a=(cv2.GaussianBlur(m,(0,0),2)/255.)[...,None]; a=np.maximum(a,(m>0)[...,None]*1.)
        f=np.clip(f*(1-a)+(low+det)*a,0,255).astype(np.uint8)
    elif 8.6<=t<9.62:
        m=mask(f,120,600,345,700); h=mask(f,0,0,1,1); f=cv2.inpaint(f,m,4,cv2.INPAINT_TELEA)
    p.stdin.write(f.tobytes()); i+=1
p.stdin.close(); assert p.wait()==0
import os; os.replace(f"{M}/clean.mp4",f"{M}/talk.mp4"); print(i,"frame")
