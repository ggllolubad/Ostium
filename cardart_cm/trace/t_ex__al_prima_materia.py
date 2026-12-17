import json, numpy as np, cv2, trace as T
id='al_prima_materia'; im=T.load(id)
grey=lambda im: (im[...,0]>105)&(np.abs(im[...,0]-im[...,2])<34)&(im[...,3]>200)
face=T.region_e(im,(330,430),grey,erode=4)
face2=T.region_e(im,(640,345),grey,erode=4)
mouth=T.ellipse_of(face+face2)
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'ash':mouth,'face':face,'face2':face2},'lines':{}}
print([(min(p[0] for p in mouth), max(p[0] for p in mouth), min(p[1] for p in mouth), max(p[1] for p in mouth))])
json.dump(F,open('ex__'+id+'.json','w'))
T.dbg(id,im,F)
import os; os.replace(id+'_dbg.jpg','ex__'+id+'_dbg.jpg')
