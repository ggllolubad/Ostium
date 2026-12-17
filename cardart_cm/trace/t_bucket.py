import json, numpy as np, trace as T
id='bw_k_bank_the_cold'; im=T.load(id)
B=[T.extend(im,b) for b in T.bands(T.iron_mask(im), min_area=6000)]
print(len(B))
blue=lambda im: ((im[...,2]-im[...,0])>25)&(im[...,3]>200)
water=T.region_e(im,(430,290),blue,erode=3)
F={'w':im.shape[1],'h':im.shape[0],'bands':B,'regions':{'water':water}}
json.dump(F,open(id+'.json','w')); T.dbg(id,im,F)
