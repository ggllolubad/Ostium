import json, numpy as np, cv2, trace as T
from PIL import Image
# Passing Bell's handbell: the wooden handle's centre line (the grip), the dark mouth (inside of the bell) and its rim
id='passing_bell'; im=np.array(Image.open('../party/cards/rd/hx_obj/'+id+'.png').convert('RGBA')).astype(int)
a=im[...,3]>128; H,W=a.shape; r,g,b=im[...,0],im[...,1],im[...,2]
# handle: dark brown wood above the bell's shoulder (y < 330)
wood=a&(r<110)&(r>g)&(g>=b-6)&(r+g+b>60); wood[330:,:]=False
ys,xs=np.where(wood); P=np.stack([xs,ys],1).astype(float); c=P.mean(0); u=np.linalg.svd(P-c,full_matrices=False)[2][0]
if u[1]>0: u=-u   # up the handle
t=(P-c)@u; top=(c+u*np.percentile(t,99)).tolist(); bot=(c+u*np.percentile(t,1)).tolist()
grip=(c+u*np.percentile(t,40)).tolist()
# mouth: the very dark inside of the bell (largest dark blob in the lower half)
dark=(a&(r+g+b<120)).astype(np.uint8); dark[:H//2]=0
dark=cv2.morphologyEx(dark,cv2.MORPH_OPEN,np.ones((9,9),np.uint8))
n,lab,st,cen=cv2.connectedComponentsWithStats(dark,8); i=1+int(np.argmax(st[1:,4]))
cs,_=cv2.findContours((lab==i).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
mo=cv2.approxPolyDP(max(cs,key=cv2.contourArea),2.0,True).reshape(-1,2).tolist(); mc=cen[i].tolist()
cs2,_=cv2.findContours(a.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); out=cv2.approxPolyDP(max(cs2,key=cv2.contourArea),2.0,True).reshape(-1,2).tolist()
F={'w':W,'h':H,'bands':[],'regions':{'mouth':mo,'out':out},'lines':{'handle':[top,bot]},'points':{'grip':grip,'top':top,'mouthC':mc}}
print({k:[round(v) for v in p] for k,p in F['points'].items()})
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
