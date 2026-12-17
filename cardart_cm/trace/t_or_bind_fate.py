# the padlock (or_bind_fate): the shackle's opening (where a hasp's staple passes; its top inner point is where the
# lock hangs), the shackle's top, and the body's outline (the shackle opened away) for the body's centre of mass
import json, numpy as np, cv2, trace as T
from PIL import Image
id='or_bind_fate'; im=np.array(Image.open('or_fix/'+id+'.png').convert('RGBA')).astype(int); a=(im[...,3]>128).astype(np.uint8); H,W=a.shape
n,lab,st,_=cv2.connectedComponentsWithStats(1-a,connectivity=4)
i=[j for j in range(1,n) if st[j,0]>250 and st[j,1]<100 and st[j,4]>50000][0]
op=(lab==i).astype(np.uint8); cs,_=cv2.findContours(op,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); opening=[[int(p[0][0]),int(p[0][1])] for p in cv2.approxPolyDP(max(cs,key=cv2.contourArea),2.0,True)]
oy,ox=np.where(op); hang=[int(ox[oy<oy.min()+6].mean()),int(oy.min())]
body=cv2.morphologyEx(a,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(81,81))); cs,_=cv2.findContours(body,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea); bd=[[int(p[0][0]),int(p[0][1])] for p in cv2.approxPolyDP(c,2.0,True)]
M=cv2.moments(c); cen=[round(M['m10']/M['m00'],1),round(M['m01']/M['m00'],1)]
F={'w':W,'h':H,'bands':[],'regions':{'opening':opening,'body':bd},'lines':{},'points':{'hang':hang,'cen':cen}}
json.dump(F,open('or__'+id+'.json','w')); T.dbg('or__'+id,im,F); print(F['points'])
