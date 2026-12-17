import json, numpy as np, cv2, trace as T
from PIL import Image
# the Hand of Glory (hole filled: rd/hx_obj/hand_it_back.png): its outline; the neck of its stand (the narrowest row of
# the lower third, where a fist can close round it); the candle flames (bright warm blobs at the top), each flame's tip
id='hand_it_back'; im=np.array(Image.open('../party/cards/rd/hx_obj/hand_it_back.png').convert('RGBA')).astype(int)
r,g,b,a=[im[...,k] for k in range(4)]; H,W=a.shape
body,thin=T.body(im,15)
rows=[(y,np.where(a[y]>128)[0]) for y in range(int(H*0.72),int(H*0.86))]
rows=[(y,x) for y,x in rows if len(x)]; wid=[(x.max()-x.min(),y,x) for y,x in rows]; w0,ny,nx=min(wid)
neck=[float((nx.min()+nx.max())/2),ny]; neckW=int(w0)
fl=((r>230)&(g>180)&(b<150)&(a>128)).astype(np.uint8); n,lab,st,cen=cv2.connectedComponentsWithStats(fl,8)
flames=[]
for i in range(1,n):
    if st[i,4]<60: continue
    ys,xs=np.where(lab==i); flames.append([float(xs[ys.argmin()]),int(ys.min())])
flames.sort()
F={'w':W,'h':H,'bands':[],'regions':{'body':body},'lines':{'neck':[[int(nx.min()),ny],[int(nx.max()),ny]]},'points':{'neck':neck,'flames':flames},'neckW':neckW}
print(neck,neckW,flames)
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
