import json, numpy as np, cv2, trace as T
id='du_bowl_passed_round'; im=T.load(id)
red=lambda im:(im[...,0]>70)&(im[...,1]<50)&(im[...,2]<50)&(im[...,3]>200)
blood=T.ellipse_of(T.region_e(im,(700,300),red,erode=4))
bowl,thin=T.body(im,70)   # the bowl's own silhouette, the ladle's handle opened away
# the opening leaves a stub of the handle standing on the far rim (x 1265..1365, above y 170): take it off the outline
bowl=[p for p in bowl if not (1265<p[0]<1365 and p[1]<170)]
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'blood':blood,'bowl':bowl},'lines':{f'thin{i}':L for i,L in enumerate(thin)}}
json.dump(F,open(id+'.json','w')); T.dbg(id,im,F)
