import json, numpy as np, cv2, trace as T
id='al_cauterize'; im=T.load(id)
warm=lambda im: ((im[...,0]-im[...,2])>22)&(im[...,3]>200)
bed=T.region_e(im,(470,110),warm,erode=4)
coals=T.ellipse_of(bed)
bowl,legs=T.body(im,60)
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'coals':coals,'bed':bed,'bowl':bowl},'lines':{f'leg{i}':L for i,L in enumerate(legs)}}
print(len(legs), [ (min(p[0] for p in coals), max(p[0] for p in coals), min(p[1] for p in coals), max(p[1] for p in coals)) ])
json.dump(F,open('ex__'+id+'.json','w'))
T.dbg(id,im,F)
import os; os.replace(id+'_dbg.jpg','ex__'+id+'_dbg.jpg')
