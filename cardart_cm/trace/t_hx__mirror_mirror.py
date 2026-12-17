import json, numpy as np, cv2, trace as T
from PIL import Image
# the oval wall mirror (hole filled: rd/hx_obj/mirror_mirror.png): its glass (flood-filled from the middle: the grey
# upper glass and the dark lower reflection, not the brown frame, the gold beads or the ink), fitted to an ellipse; the
# two hanging cords' upper tips (where they go up round the wearer's neck)
id='mirror_mirror'; im=np.array(Image.open('../party/cards/rd/hx_obj/mirror_mirror.png').convert('RGBA')).astype(int)
r,g,b,a=[im[...,k] for k in range(4)]; lum=(r+g+b)/3
pred=lambda im: (a>200)&((r-b)<22)&(lum>30)
glass=T.region_e(im,(330,420),pred,erode=4); ell=T.ellipse_of(glass)
# the cord tips: the opaque pixels in the top 40 rows, split left and right of the middle
ys,xs=np.where(a[:60]>128); L=xs[xs<im.shape[1]/2]; R_=xs[xs>=im.shape[1]/2]
tips=[[float(L.mean()),float(ys[xs<im.shape[1]/2].min())],[float(R_.mean()),float(ys[xs>=im.shape[1]/2].min())]]
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'glass':glass,'ell':ell},'lines':{},'points':{'tipL':tips[0],'tipR':tips[1],'gc':[round(float(np.mean([q[0] for q in ell])),1),round(float(np.mean([q[1] for q in ell])),1)]}}
print(F['points'], len(glass))
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
