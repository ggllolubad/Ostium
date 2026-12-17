import json, numpy as np, trace as T
id='el_afterglow'; im=T.load(id)
ash=lambda im: (im[...,0]>100)&(im[...,0]<215)&(abs(im[...,0]-im[...,2])<25)&(im[...,3]>200)
face=T.region_e(im,(560,200),lambda im: ash(im) & (np.arange(im.shape[0])[:,None]<345),erode=4)
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'face':face,'faceE':T.ellipse_of(face)},'lines':{}}
json.dump(F,open('el__'+id+'.json','w')); T.dbg('el__'+id,im,F)
