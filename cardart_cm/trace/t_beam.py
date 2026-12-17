import json, numpy as np, trace as T
id='bw_shed_the_rime'; im=T.load(id)
body,_=T.body(im,25)
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'body':body},'lines':{}}
json.dump(F,open(id+'.json','w')); T.dbg(id,im,F)
