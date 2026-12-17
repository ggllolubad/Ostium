import json, numpy as np, cv2, trace as T
from PIL import Image
# Sin-Eater's loaf: the outline; the pale cut face at its right end (crumb: light, low saturation) and its centre; the
# crust's top edge (the outline's upper chain); the bite point: where the top edge meets the left end (the upper-left
# shoulder of the loaf, the outline point furthest up-left)
id='sin_eater'; im=np.array(Image.open('../party/cards/rd/hx_obj/'+id+'.png').convert('RGBA')).astype(int)
a=(im[...,3]>128).astype(np.uint8); H,W=a.shape
cs,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); out=cv2.approxPolyDP(max(cs,key=cv2.contourArea),2.0,True).reshape(-1,2).tolist()
r,g,b=im[...,0],im[...,1],im[...,2]
crumb=((r>190)&(g>170)&(b>120)&(a>0)).astype(np.uint8); crumb=cv2.morphologyEx(crumb,cv2.MORPH_OPEN,np.ones((9,9),np.uint8))
n,lab,st,cen=cv2.connectedComponentsWithStats(crumb,8); ci=1+int(np.argmax(st[1:,4]))
cc,_=cv2.findContours((lab==ci).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); face=cv2.approxPolyDP(max(cc,key=cv2.contourArea),2.0,True).reshape(-1,2).tolist()
top=[]
for x in range(10,W-10,30):
    ys=np.where(a[:,x])[0]
    if len(ys): top.append([x,int(ys[0])])
o=np.array(out); bite=o[np.argmin(o[:,0]*1.0+o[:,1]*1.0)].tolist()
F={'w':W,'h':H,'bands':[],'regions':{'out':out,'face':face},'lines':{'top':top},'points':{'faceC':[int(cen[ci][0]),int(cen[ci][1])],'bite':bite}}
print(F['points'],len(face))
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
