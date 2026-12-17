# the hammer (or_late_blow): the haft's centre line (the thin part opened away from the head), the head's outline,
# its striking face (the head's far end, away from the peen) and the grip near the haft's end
import json, numpy as np, cv2, trace as T
from PIL import Image
id='or_late_blow'; im=np.array(Image.open('or_fix/'+id+'.png').convert('RGBA')).astype(int); a=(im[...,3]>128).astype(np.uint8); H,W=a.shape
# the haft: pixels of the wood colour (warm brown), its centre line from the head down to its end
r,g,b=im[...,0],im[...,1],im[...,2]; wood=((r-b>30)&(a>0)).astype(np.uint8); wood=cv2.morphologyEx(wood,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
n,lab,st,_=cv2.connectedComponentsWithStats(wood,8); k=1+np.argmax(st[1:,4]); ys,xs=np.where(lab==k)
haft=[]
for y in range(ys.min(),ys.max()+1,20):
    row=xs[ys==y]
    if len(row): haft.append([round(float(row.mean()),1),int(y)])
# the head: the silhouette above the haft's top, without the haft
head=(a.astype(bool)&~(lab==k)); head=cv2.morphologyEx(head.astype(np.uint8),cv2.MORPH_OPEN,np.ones((9,9),np.uint8))
n2,lab2,st2,_=cv2.connectedComponentsWithStats(head,8); k2=1+np.argmax(st2[1:,4]); cs,_=cv2.findContours((lab2==k2).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
hd=[[int(p[0][0]),int(p[0][1])] for p in cv2.approxPolyDP(max(cs,key=cv2.contourArea),2.0,True)]
hy_,hx_=np.where(lab2==k2); m_=hx_<hx_.min()+60; face=[int(hx_[m_].mean()), int(hy_[m_].mean())]
grip=haft[int(len(haft)*0.86)]
F={'w':W,'h':H,'bands':[],'regions':{'head':hd},'lines':{'haft':haft},'points':{'face':face,'grip':grip,'top':haft[0],'end':haft[-1]}}
json.dump(F,open('or__'+id+'.json','w')); T.dbg('or__'+id,im,F); print(F['points'], len(haft))
