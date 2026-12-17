import json, numpy as np, cv2, trace as T
id='bloodletting'; im=T.load(id)
imb=im.copy(); imb[...,:3]=cv2.GaussianBlur(im[...,:3].astype(np.uint8),(0,0),3)
# the dark blood lying in the bowl (the part of it the bandage does not cover)
dark=lambda im: (np.max(im[...,:3],axis=2)<70)&(im[...,2]>im[...,1]+4)&(im[...,3]>200)
pool=T.region_e(imb,(500,470),dark,erode=4)
# the pool's own ellipse, fitted to the part of its edge the bandage does not hide (for ripples)
poolE=T.ellipse_of([q for q in pool if q[0]<840])
# the whole bowl (its rim's outer outline), bandage and all
body,_=T.body(im,45)
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'pool':pool,'poolE':poolE,'body':body},'lines':{},'points':{}}
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
