import json, numpy as np, cv2, trace as T
id='el_shared_pot'; im=T.load(id)
lum=im[...,0]+im[...,1]+im[...,2]; dark=(lum<150)&(im[...,3]>200); al=im[...,3]>128
# the mouth's front rim: the dark lip under the lid's edge, the run lying in y 130..240 in each column
arc=[]
for x in range(100,720,10):
    col=dark[130:242,x]; ys=np.where(col)[0]
    if len(ys): y1=130+ys.max(); y0=y1
    else: continue
    while y0>130 and dark[y0-1,x]: y0-=1
    if y1-y0>=6: arc.append([x,(y0+y1)/2])
A=np.array(arc,float)
# the pot's width at the rim, from its silhouette (the mouth is as wide as the pot's shoulder there)
xs=np.where(al[150])[0]; cx=(xs.min()+xs.max())/2; a=(xs.max()-xs.min())/2-14
best=None
for cy in np.arange(100,200,1.0):
  for b in np.arange(40,120,1.0):
    for tl in np.arange(-10,2,0.5):
      t=np.deg2rad(tl); dx=A[:,0]-cx; dy=A[:,1]-cy; u=dx*np.cos(t)+dy*np.sin(t); v=-dx*np.sin(t)+dy*np.cos(t)
      r=np.abs(np.sqrt((u/a)**2+(v/b)**2)-1).mean()
      if best is None or r<best[0]: best=(r,cy,b,tl)
r,cy,b,tl=best; t=np.deg2rad(tl); mouth=[]
for i in range(64):
    th=2*np.pi*i/64; u=a*np.cos(th); v=b*np.sin(th); mouth.append([round(float(cx+u*np.cos(t)-v*np.sin(t)),1),round(float(cy+u*np.sin(t)+v*np.cos(t)),1)])
cs,_=cv2.findContours(al.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea)
body=[[int(p[0][0]),int(p[0][1])] for p in cv2.approxPolyDP(c,3,True)]
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'mouth':mouth,'body':body},'lines':{'arc':[[int(p[0]),float(p[1])] for p in arc]},'mouthE':{'cx':float(cx),'cy':float(cy),'a':float(a),'b':float(b),'tilt':float(tl)}}
json.dump(F,open('el__'+id+'.json','w')); T.dbg('el__'+id,im,F)
print(best, cx, a)
