import json, numpy as np, cv2, trace as T
id='du_bloodmist'; im=T.load(id)
# the cup's mouth: the pale inside seen through its rim; the cup's body outline with its waist (narrowest row)
pale=lambda im:(np.min(im[...,:3],axis=2)>150)&(im[...,3]>200)
mouth=T.ellipse_of(T.region_e(im,(380,110),pale,erode=3))
# the waist: the narrowest row of the cup above its foot (rows 780..900)
a=im[...,3]>128; rows=[]
for y in range(780,900,2):
    xs=np.where(a[y])[0]
    if len(xs): rows.append((int(xs.max()-xs.min()),y,int(xs.min()),int(xs.max())))
w,y,x0,x1=min(rows); print('waist',w,y,x0,x1)
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'mouth':mouth},'lines':{'waist':[[x0,y],[x1,y]]}}
json.dump(F,open(id+'.json','w')); T.dbg(id,im,F)
xs=[p[0] for p in mouth]; ys=[p[1] for p in mouth]; print(min(xs),max(xs),min(ys),max(ys))
