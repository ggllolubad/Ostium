import json, numpy as np, cv2, trace as T
id='take_the_rot'; im=T.load(id)
# the poultice: one lump of salve on its cloth. Its outline (for clipping the rot drawn into it) and the pores in it
# (the dark holes: where the rot is drawn in)
body,_=T.body(im,25)
a=im[...,3]>128; dark=(im[...,:3].max(axis=2)<70)&a
n,lab,st,cen=cv2.connectedComponentsWithStats(dark.astype(np.uint8),8)
pores=[[round(float(cen[i][0]),1),round(float(cen[i][1]),1)] for i in range(1,n) if 150<st[i,cv2.CC_STAT_AREA]<4000]
c=np.mean(np.array(body),axis=0)
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'body':body},'lines':{},'points':{'c':[round(float(c[0]),1),round(float(c[1]),1)]},'pores':pores}
print('c',c.round(1),'pores',pores)
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
