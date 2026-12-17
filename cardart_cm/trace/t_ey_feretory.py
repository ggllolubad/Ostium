import json, numpy as np, cv2, trace as T
id='ve_bear_it'; im=T.load(id)
a=(im[...,3]>128).astype(np.uint8); H,W=a.shape
cs,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea); c=cv2.approxPolyDP(c,2.0,True)
sil=[[int(p[0][0]),int(p[0][1])] for p in c]
# the eave line: the dark ink line between roof and body. Search each column between the roof's gold and the blue panels for the darkest row near the straight line left->right
L=(0,550); Rr=(994,356)
line=[]
for x in range(40,960,20):
    y0=int(L[1]+(Rr[1]-L[1])*(x-L[0])/(Rr[0]-L[0]))
    col=im[max(0,y0-60):y0+60,x,:3].sum(axis=1); k=int(np.argmin(col)); line.append([x,int(max(0,y0-60)+k)])
print(line)
F={'w':W,'h':H,'bands':[],'regions':{'sil':sil},'lines':{'eave':line,'guess':[list(L),list(Rr)]}}
json.dump(F,open('ey__'+id+'.json','w')); T.dbg('ey__'+id,im,F)
