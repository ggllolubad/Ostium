import json, numpy as np, cv2, trace as T
from PIL import Image
# the poppet: its outline, its head (an ellipse fitted to the head's outline above the neck), the neck (the red cords
# tied round it), the chest (where blood lands)
id='blood_on_the_poppets'; im=np.array(Image.open('../party/cards/rd/hx_obj/'+id+'.png').convert('RGBA')).astype(int)
a=(im[...,3]>128).astype(np.uint8); H,W=a.shape; r,g,b=im[...,0],im[...,1],im[...,2]
cs,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea)
out=cv2.approxPolyDP(c,2.0,True).reshape(-1,2).tolist()
# the neck: the rows where the red cords are (red pixels) in the upper half
red=(a>0)&(r>120)&(r>g+50)&(r>b+40); red[H//2:]=False; ys,xs=np.where(red)
ny=int(np.median(ys)); nx=int(np.median(xs)); neck=[nx,ny]
# head: the opaque part above the cords' top, as an ellipse
top=int(np.percentile(ys,5)); hm=a.copy(); hm[top-4:]=0
hc,_=cv2.findContours(hm,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); hc=max(hc,key=cv2.contourArea)
(ex,ey),(ea,eb),ang=cv2.fitEllipse(hc)
head=[[int(ex+np.cos(t)*ea/2*np.cos(np.radians(ang))-np.sin(t)*eb/2*np.sin(np.radians(ang))),int(ey+np.cos(t)*ea/2*np.sin(np.radians(ang))+np.sin(t)*eb/2*np.cos(np.radians(ang)))] for t in np.linspace(0,2*np.pi,36,endpoint=False)]
# chest: below the neck, at the body's middle
row=np.where(a[ny+120])[0]; chest=[int((row.min()+row.max())//2) if len(row) else nx, ny+120]
F={'w':W,'h':H,'bands':[],'regions':{'out':out,'head':head},'lines':{},'points':{'neck':neck,'headC':[int(ex),int(ey)],'chest':chest},'headR':[float(ea/2),float(eb/2),float(ang)]}
print(F['points'],F['headR'])
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
