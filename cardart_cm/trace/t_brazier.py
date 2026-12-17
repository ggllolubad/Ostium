import json, numpy as np, trace as T
id='bw_deep_winter'; im=T.load(id)
notdark=lambda im: (np.max(im[...,:3],axis=2)>40)&(im[...,3]>200)
ash=T.ellipse_of(T.region_e(im,(600,160),notdark,erode=3))
bowl,legs=T.body(im,60)
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'ash':ash,'bowl':bowl},'lines':{f'leg{i}':L for i,L in enumerate(legs)}}
print(len(legs))
json.dump(F,open(id+'.json','w')); T.dbg(id,im,F)
