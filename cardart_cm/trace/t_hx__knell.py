import json, numpy as np, cv2, trace as T
from PIL import Image
id='knell'; im=np.array(Image.open('../party/cards/rd/hx_obj/knell.png').convert('RGBA')).astype(int)
a=im[...,3]>128
# the bell rope: the thin tan line hanging from the bell's mouth down through the foot of the cote
tan=(im[...,0]>120)&(im[...,0]-im[...,2]>35)&a
rope=[]
for y in range(790,im.shape[0]-2,12):
    xs=np.where(tan[y,300:460])[0]
    if len(xs): rope.append([round(float(xs.mean()+300),1),int(y)])
# the cote's foot: the lowest opaque pixel in each column
bot=[]
for x in range(0,im.shape[1],8):
    r=np.where(a[:,x])[0]
    if len(r): bot.append([x,int(r.max())])
# the bell's mouth: the lowest gold pixels
gold=(im[...,0]>150)&(im[...,1]>100)&(im[...,2]<110)&a; ys,xs=np.where(gold[:, 200:550]); mouth=[round(float(xs[ys>ys.max()-30].mean()+200),1),int(ys.max())]
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{},'lines':{'rope':rope,'foot':bot},'points':{'ropeEnd':rope[-1],'mouth':mouth,'footL':bot[0],'footR':bot[-1]}}
print(F['points'],rope[:3])
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
