import json, numpy as np, cv2, trace as T
id='whispered_name'; im=T.load(id)
b=cv2.GaussianBlur(im[...,:3].astype(np.uint8),(0,0),2).astype(int)
# the red tick the scribe set against one name, and the wax seal: the two reds, by size
red=((b[...,0]>120)&(b[...,1]<70)&(b[...,2]<70)&(im[...,3]>200)).astype(np.uint8)
n,lab,st,cen=cv2.connectedComponentsWithStats(red,8); comps=sorted([(st[i,cv2.CC_STAT_AREA],[round(float(cen[i][0]),1),round(float(cen[i][1]),1)]) for i in range(1,n) if st[i,cv2.CC_STAT_AREA]>60])
print(comps)
tick=min(comps,key=lambda c:c[1][0])[1]; seal=comps[-1][1]   # the tick is the red mark at the sheet's head; the seal the largest red
# the sheet's outline (rollers and all)
body,_=T.body(im,25)
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'body':body},'lines':{},'points':{'tick':tick,'seal':seal}}
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
