import json, numpy as np, cv2, trace as T
id='du_drain_the_bowl'; im=T.load(id)
print(im[215,1160], im[150,1160], im[260,900])
c=im[215,1160][:3]
inside=lambda im:(np.abs(im[...,:3]-c).sum(axis=2)<70)&(im[...,3]>200)
face=T.ellipse_of(T.region_e(im,(1160,215),inside,erode=3))
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'inside':face}}
json.dump(F,open(id+'.json','w')); T.dbg(id,im,F)
