# the candle on its dish (corpse_candle, used on or_bind_fate): the flame's centre (its bright yellow pixels) and the
# dish's foot (the lowest row of the silhouette), so the candle stands on the desk and the light comes from the flame
import json, numpy as np, trace as T
from PIL import Image
id='corpse_candle'; im=np.array(Image.open(T.OBJ+id+'.png').convert('RGBA')).astype(int); a=im[...,3]>128; H,W=a.shape
fl=a&(im[...,0]>200)&(im[...,1]>140)&(im[...,2]<140); ys,xs=np.where(fl); flame=[round(float(xs.mean()),1),round(float(ys.mean()),1)]
ys2,xs2=np.where(a); foot=[round(float(xs2[ys2>ys2.max()-4].mean()),1),int(ys2.max())]
F={'w':W,'h':H,'bands':[],'regions':{},'lines':{},'points':{'flame':flame,'foot':foot}}
json.dump(F,open('or__'+id+'.json','w')); print(F['points'], int(fl.sum()))
