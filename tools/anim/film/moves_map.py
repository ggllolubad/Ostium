"""What moves in each room of a film (film.sh room): the picture, and beside it how much each point changes; what stays black stands still. python3 tools/anim/film/moves_map.py film.mp4 /tmp/sheet   ->  /tmp/sheet_0.jpg ... three rooms each. Needs the .log beside the film."""
import cv2,sys,re,numpy as np
f=sys.argv[1]; L=[(m[1],int(m[2])) for m in re.finditer(r'^room (\w+) (\d+)',open(f.replace('.mp4','.log')).read(),re.M)]
c=cv2.VideoCapture(f); n=int(c.get(7)); L.append(('',n)); out=[]
fr={}
want=set()
for (r,a),(q,b) in zip(L,L[1:]): want|={a+14,(a+b)//2,b-4}|set(range(a+20,b-6,6))
i=0
while True:
    ok,im=c.read()
    if not ok: break
    if i in want: fr[i]=im[95:640]
    i+=1
for (r,a),(q,b) in zip(L,L[1:]):
    S=np.stack([cv2.GaussianBlur(fr[k],(0,0),1.5).astype(np.float32) for k in range(a+20,b-6,6) if k in fr]); d=S.std(0).mean(-1); h=cv2.applyColorMap(np.clip(d*14,0,255).astype(np.uint8),cv2.COLORMAP_INFERNO)
    row=np.hstack([fr[a+20],h]); row=cv2.resize(row,None,fx=.58,fy=.58,interpolation=cv2.INTER_AREA); cv2.putText(row,f"{r} {a}",(8,22),0,.7,(0,255,255),2); out.append(row)
for k in range(0,len(out),3): cv2.imwrite(f"{sys.argv[2]}_{k//3}.jpg",np.vstack(out[k:k+3]))
print(len(out))
