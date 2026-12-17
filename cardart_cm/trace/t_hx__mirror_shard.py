import json, numpy as np, cv2, trace as T
from PIL import Image
id='mirror_shard'; im=np.array(Image.open('../party/cards/rd/hx_obj/mirror_shard.png').convert('RGBA')).astype(int)
# the shard's outline (frame strip and all), and its centre
body,_=T.body(im,9)
c=np.mean(np.array(body),axis=0)
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'body':body},'lines':{},'points':{'c':[round(float(c[0]),1),round(float(c[1]),1)]}}
print(F['points'],len(body))
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
