"""Chosen frames of one film, cut and side by side, several rows: for looking close at many moments in one picture.
  python3 tools/anim/film/cuts.py <film.mp4> <out.png> <width of each> "x0,y0,x1,y1 frame frame ... / x0,y0,x1,y1 frame ..."      box in film pixels, frames counted from the film's start (add the move's first frame from the .log)"""
import cv2,sys,numpy as np
v=cv2.VideoCapture(sys.argv[1]); out=sys.argv[2]; w=int(sys.argv[3]); rows=' '.join(sys.argv[4:]).split('/')
R=[]
need={}
for i,r in enumerate(rows):
    p=r.split(); b=[int(q) for q in p[0].split(',')]
    for j,f in enumerate(p[1:]): need.setdefault(int(f),[]).append((i,j,b))
im={};f=0
while f<=max(need):
    if not v.grab(): break
    if f in need:
        q=v.retrieve()[1]
        for i,j,b in need[f]:
            c=q[b[1]:b[3],b[0]:b[2]]; c=cv2.resize(c,(w,int(w*c.shape[0]/c.shape[1])),interpolation=cv2.INTER_AREA); cv2.putText(c,str(f),(4,14),0,.45,(0,255,255),1); im[i,j]=c
    f+=1
n=max(j for _,j in im)+1
for i in range(len(rows)):
    L=[im[i,j] for j in range(n) if (i,j) in im]
    while len(L)<n: L.append(np.zeros_like(L[0]))
    R.append(np.hstack(L))
cv2.imwrite(out,np.vstack(R))
