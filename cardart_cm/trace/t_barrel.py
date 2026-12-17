import json, numpy as np, trace as T
id='bw_pine_and_iron'; im=T.load(id)
B=[T.extend(im,b) for b in T.bands(T.iron_mask(im))]
wood=lambda im: ((im[...,0]-im[...,2])>18)&(im[...,3]>200)
lid=T.region_e(im,(385,110),wood,erode=7)
F={'w':im.shape[1],'h':im.shape[0],'bands':B,'regions':{'lid':lid}}
json.dump(F,open(id+'.json','w')); T.dbg(id,im,F)
