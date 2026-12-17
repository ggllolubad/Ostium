import json, numpy as np, cv2, trace as T
id='ve_stoke'; im=T.load(id)
blade,thin=T.body(im,70)
print('thin',len(thin),[(L[0],L[-1],len(L)) for L in thin])
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'blade':blade},'lines':{f'handle{i}':L for i,L in enumerate(thin)}}
json.dump(F,open('ey__'+id+'.json','w')); T.dbg('ey__'+id,im,F)
print(blade)
