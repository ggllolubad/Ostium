import json, numpy as np, cv2, trace as T
id='du_barbers_trade'; im=T.load(id)
# the blade: the grey steel region; its outline, and its two long sides (spine and edge)
steel=T.region_e(im,(520,220),lambda im: T.iron_mask(im,tol=14,vmin=90).astype(bool),erode=3)
handle=T.region_e(im,(150,720),lambda im:(im[...,3]>200)&~T.iron_mask(im,tol=14,vmin=90).astype(bool),erode=3)
# the blade's working edge: the lower-right chain of the traced blade outline, pivot end to tip
edge=[[391,425],[414,395],[506,297],[540,254],[560,231],[621,161],[662,121],[688,87],[721,54]]
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'blade':steel,'handle':handle},'lines':{'edge':edge}}
json.dump(F,open(id+'.json','w')); T.dbg(id,im,F)
print(len(steel),len(handle)); print(steel)
