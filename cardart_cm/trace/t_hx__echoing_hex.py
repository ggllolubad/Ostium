import json, numpy as np, cv2, trace as T
from PIL import Image
# the echo shell (hole filled: rd/hx_obj/echoing_hex.png): the shell's own outline (its foot plate opened away), the
# hinge (the fan's lowest point, where its ribs meet), the top of the rim (where a hand can rest on it), the foot's
# underside (the floor line), and the rim's leftmost and rightmost points
id='echoing_hex'; im=np.array(Image.open('../party/cards/rd/hx_obj/echoing_hex.png').convert('RGBA')).astype(int)
body,thin=T.body(im,61); b=np.array(body)  # hinge is reset after by the rib convergence (lowest light rib pixel), see below
a=im[...,3]; ys,xs=np.where(a>128); fy=int(ys.max())
hinge=b[b[:,1].argmax()].tolist(); top=b[b[:,1].argmin()].tolist(); left=b[b[:,0].argmin()].tolist(); right=b[b[:,0].argmax()].tolist()
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'body':body},'lines':{'floor':[[int(xs.min()),fy],[int(xs.max()),fy]]},'points':{'hinge':hinge,'top':top,'left':left,'right':right,'foot':[float(xs[ys>fy-4].mean()),fy]}}
print(F['points'])
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
# the hinge: where the light rib lines meet (the lowest light rib pixel below y 800), not the outline's lowest point
r,g,b=im[...,0],im[...,1],im[...,2]; lum=(r+g+b)/3; ys2,xs2=np.where((lum>205)&(a>200)&(np.arange(im.shape[0])[:,None]>800)); i=ys2.argmax()
F['points']['hinge']=[int(xs2[i]),int(ys2[i])]; json.dump(F,open('hx__'+id+'.json','w')); print('hinge',F['points']['hinge'])
