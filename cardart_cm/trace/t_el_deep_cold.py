import json, numpy as np, cv2, trace as T
id='el_deep_cold'; im=T.load(id)
# the plank's silhouette; its upper and lower long edges column by column (for snow on top, icicles beneath)
a=(im[...,3]>128).astype(np.uint8); top=[];bot=[]
for x in range(30,im.shape[1]-30,24):
    ys=np.where(a[:,x]>0)[0]
    if len(ys): top.append([x,int(ys.min())]); bot.append([x,int(ys.max())])
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{},'lines':{'top':top,'bot':bot}}
json.dump(F,open('el__'+id+'.json','w')); T.dbg(id,im,F); print(top[0],top[-1],bot[0],bot[-1],len(top))
