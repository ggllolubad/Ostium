import json, numpy as np, cv2, trace as T
id='du_full_letting'; im=T.load(id)
red=lambda im:(im[...,0]>70)&(im[...,1]<50)&(im[...,2]<50)&(im[...,3]>200)
blood=T.ellipse_of(T.region_e(im,(670,440),red,erode=4))
body,thin=T.body(im,90)
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'blood':blood,'body':body}}
json.dump(F,open(id+'.json','w')); T.dbg(id,im,F)
