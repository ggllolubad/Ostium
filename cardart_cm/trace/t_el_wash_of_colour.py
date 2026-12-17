import json, numpy as np, trace as T
id='el_wash_of_colour'; im=T.load(id)
blue=lambda im: ((im[...,2]-im[...,0])>40)&(im[...,3]>200)
water=T.region_e(im,(420,420),blue,erode=4)
face=T.ellipse_of(water)
body,thin=T.body(im,k=61)
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'water':water,'face':face,'body':body},'lines':{('thin%d'%i):L for i,L in enumerate(thin)}}
json.dump(F,open('el__'+id+'.json','w')); T.dbg(id,im,F)
print(im.shape, len(water), len(thin), [ (L[0],L[-1]) for L in thin])
import cv2; print(cv2.fitEllipse(np.array(water,np.float32)))
