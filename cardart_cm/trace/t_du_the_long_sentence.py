import json, numpy as np, cv2, trace as T
id='du_the_long_sentence'; im=T.load(id)
a=(im[...,3]>128).astype(np.uint8); cs,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea)
sil=[[int(p[0][0]),int(p[0][1])] for p in cv2.approxPolyDP(c,2.5,True)]
ys,xs=np.where(a>0); top=[[int(x),int(ys[xs==x].min())] for x in range(xs.min(),xs.max(),8) if ys[xs==x].min()<ys.min()+150]
bot=[[int(x),int(ys[xs==x].max())] for x in range(xs.min(),xs.max(),8) if ys[xs==x].max()>ys.max()-120]
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'sil':sil},'lines':{'top':top,'bottom':bot}}
json.dump(F,open(id+'.json','w')); T.dbg(id,im,F); print(top[0],top[-1],bot[0],bot[-1])
