import json, numpy as np, cv2, trace as T
from PIL import Image
# Witching Hour's pocket watch: the outline; the chain's top link (the topmost opaque pixels: where it hangs from);
# the dial (the large pale disc: its centre and radius, from the pale pixels below the bow)
id='witching_hour'; im=np.array(Image.open('../party/cards/rd/hx_obj/'+id+'.png').convert('RGBA')).astype(int)
a=(im[...,3]>128).astype(np.uint8); H,W=a.shape
cs,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); out=cv2.approxPolyDP(max(cs,key=cv2.contourArea),2.0,True).reshape(-1,2).tolist()
ys,xs=np.where(a[:12]>0); hang=[int(xs.mean()),0]
lum=im[...,:3].mean(2); pale=((lum>190)&(a>0)).astype(np.uint8); pale[:600]=0
n,lab,st,cen=cv2.connectedComponentsWithStats(pale,8); i=1+int(np.argmax(st[1:,4])); x,y,w,h,_=st[i]
R=int(w/2); c=[int(x+w/2),int(y+h-R)]   # the pale disc is cut off at the top by the row limit: centre from its width and its bottom
# checked on the overlay: the pale disc sits low in the case; the dial's hands turn about the centre of its tick ring,
# read off the 12, 3, 6 and 9 o'clock ticks (x 68..417, y 558..932)
c=[242,747]; R=180
dial=[[int(c[0]+R*np.cos(t)),int(c[1]+R*np.sin(t))] for t in np.linspace(0,2*np.pi,40,endpoint=False)]
F={'w':W,'h':H,'bands':[],'regions':{'out':out,'dial':dial},'lines':{},'points':{'hang':hang,'dialC':c},'R':R}
print(F['points'],R)
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
