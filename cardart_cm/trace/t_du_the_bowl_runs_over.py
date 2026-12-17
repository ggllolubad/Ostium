import json, numpy as np, cv2, trace as T
id='du_the_bowl_runs_over'; im=T.load(id)
blue=lambda im: ((im[...,2]-im[...,0])>20)&(im[...,3]>200)
liquid=T.ellipse_of(T.region_e(im,(480,90),blue,erode=3))
a=(im[...,3]>128).astype(np.uint8); cs,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea)
sil=[[int(p[0][0]),int(p[0][1])] for p in cv2.approxPolyDP(c,2.5,True)]
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'liquid':liquid,'sil':sil}}
json.dump(F,open(id+'.json','w')); T.dbg(id,im,F)
