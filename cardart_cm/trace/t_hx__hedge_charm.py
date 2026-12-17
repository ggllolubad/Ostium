import json, numpy as np, trace as T
from PIL import Image
# the hag stone on its string (hole filled: rd/hx_obj/hedge_charm.png): the natural hole through the stone (the black
# region, flood-filled from its middle), the string's top end (where it is held), and the stone's outline (the opaque
# body below the string)
id='hedge_charm'; im=np.array(Image.open('../party/cards/rd/hx_obj/hedge_charm.png').convert('RGBA')).astype(int)
r,g,b,a=[im[...,k] for k in range(4)]; lum=(r+g+b)/3
hole=T.region_e(im,(215,735),lambda im:(a>200)&(lum<45),erode=1)
ys,xs=np.where(a[:40]>128); top=[float(xs.mean()),float(ys.min())]
stone=T.region_e(im,(330,900),lambda im:(a>128),erode=0)
hc=[round(float(np.mean([q[0] for q in hole])),1),round(float(np.mean([q[1] for q in hole])),1)]
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'hole':hole,'stone':stone},'lines':{},'points':{'top':top,'hole':hc}}
print(F['points'], len(hole), len(stone))
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
