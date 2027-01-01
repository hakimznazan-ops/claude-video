# Potong imej poster ke public/media/belloss-fiber/ad: .venv/bin/python -I src/videos/belloss-fiber/crop-ad.py <folder dua poster>
import cv2,numpy as np,sys
U=sys.argv[1]; O="public/media/belloss-fiber/ad/"
im={cv2.imread(U+f).shape[0]:cv2.imread(U+f) for f in ("/06734c79-image.jpg","/79e1366d-image.jpg")}
A,B=im[1042],im[1014]
def circ(n,cx,cy,r):
    c=B[cy-r:cy+r,cx-r:cx+r]; cv2.imwrite(O+n+".png",cv2.resize(c,None,fx=1.6,fy=1.6,interpolation=cv2.INTER_LANCZOS4))
circ("probiotik",303,300,117);circ("prebiotik",845,308,121);circ("buah",322,792,122);circ("dextrin",832,790,118)
# kotak: poligon bertepi lembut
k=4; q=np.array([[424,348],[688,322],[721,706],[459,731]],np.float32)
m=np.zeros((1014*k,1206*k),np.uint8); cv2.fillPoly(m,[(q*k).astype(int)],255); m=cv2.resize(m,(1206,1014),interpolation=cv2.INTER_AREA)
b=np.dstack([B,m])[318:736,420:725]; cv2.imwrite(O+"kotak.png",cv2.resize(b,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC))
# epal: grabCut
x,y,w,h=366,188,140,138; g=A[y:y+h,x:x+w].copy(); M=np.zeros(g.shape[:2],np.uint8)
cv2.grabCut(g,M,(5,4,w-12,h-8),np.zeros((1,65)),np.zeros((1,65)),8,cv2.GC_INIT_WITH_RECT)
M=((M==1)|(M==3)).astype(np.uint8)*255; M=cv2.GaussianBlur(cv2.erode(M,np.ones((2,2))),(3,3),0)
cv2.imwrite(O+"epal.png",cv2.resize(np.dstack([g,M]),None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC))
cv2.imwrite(O+"minum.jpg",A[185:905,735:1206])
