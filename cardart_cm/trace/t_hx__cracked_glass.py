import json, numpy as np, cv2, trace as T
from PIL import Image
# the cheval mirror (hole filled: rd/hx_obj/cracked_glass.png): the glass (flood-filled: grey-blue upper glass and the
# dark lower reflection, not the brown frame or the ink), the left post's grip point, and the floor line under the feet
id='cracked_glass'; im=np.array(Image.open('../party/cards/rd/hx_obj/cracked_glass.png').convert('RGBA')).astype(int)
r,g,b,a=[im[...,k] for k in range(4)]; lum=(r+g+b)/3
pred=lambda im: (a>200)&((r-b)<20)&(lum>32)
glass=T.region_e(im,(300,300),pred,erode=4)
gq=np.array(glass); print('glass bbox',gq.min(0),gq.max(0),len(glass))
# feet: the lowest opaque rows
ys,xs=np.where(a>128); fy=int(ys.max())
# the left post: opaque columns left of the glass at mid height
y=int((gq[:,1].min()+gq[:,1].max())/2); row=np.where(a[y]>128)[0]; post=[round(float(row[row<gq[:,0].min()].mean()),1),y]
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'glass':glass},'lines':{'floor':[[int(xs.min()),fy],[int(xs.max()),fy]]},'points':{'post':post,'gc':[round(float(gq[:,0].mean()),1),round(float(gq[:,1].mean()),1)]}}
print(F['points'],F['lines'])
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
