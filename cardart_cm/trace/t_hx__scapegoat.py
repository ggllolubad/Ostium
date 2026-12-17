import json, numpy as np, cv2, trace as T
from PIL import Image
# Scapegoat's ram skull: the outline; the two eye sockets (the two largest solid dark blobs once the ink lines are
# opened away), the snout's tip (the lowest opaque point of the middle third), the crown (the skull's top middle)
id='scapegoat'; im=np.array(Image.open('../party/cards/rd/hx_obj/'+id+'.png').convert('RGBA')).astype(int)
a=(im[...,3]>128).astype(np.uint8); H,W=a.shape
cs,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); out=cv2.approxPolyDP(max(cs,key=cv2.contourArea),2.0,True).reshape(-1,2).tolist()
lum=im[...,:3].mean(2); d=((lum<45)&(a>0)).astype(np.uint8); d=cv2.morphologyEx(d,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
n,lab,st,cen=cv2.connectedComponentsWithStats(d,8); idx=sorted(range(1,n),key=lambda i:-st[i][4])[:4]
print([(int(st[i][4]),[int(v) for v in cen[i]]) for i in idx])
mid=[i for i in idx if W*0.25<cen[i][0]<W*0.75][:2]; eyes=sorted([[int(cen[i][0]),int(cen[i][1])] for i in mid])
m3=a[:, W//3:2*W//3]; ys,xs=np.where(m3>0); snout=[int(xs[np.argmax(ys)]+W//3),int(ys.max())]; crown=[int(xs[np.argmin(ys)]+W//3),int(ys.min())]
F={'w':W,'h':H,'bands':[],'regions':{'out':out},'lines':{},'points':{'eyeL':eyes[0],'eyeR':eyes[1],'snout':snout,'crown':crown}}
print(F['points'])
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
