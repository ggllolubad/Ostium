import json, numpy as np, cv2, trace as T
id='du_haemorrhage'; im=T.load(id)
blue=lambda im: ((im[...,2]-im[...,0])>25)&(im[...,3]>200)
water=T.ellipse_of(T.region_e(im,(470,290),blue,erode=3))
B=[T.extend(im,b) for b in T.bands(T.iron_mask(im), min_area=6000)]
body,thin=T.body(im,60)
F={'w':im.shape[1],'h':im.shape[0],'bands':B,'regions':{'water':water,'body':body},'lines':{f'thin{i}':L for i,L in enumerate(thin)}}
json.dump(F,open(id+'.json','w')); T.dbg(id,im,F); print(len(B),len(thin))
