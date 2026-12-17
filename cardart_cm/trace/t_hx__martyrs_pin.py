import json, numpy as np, cv2, trace as T
from PIL import Image
id='martyrs_pin'; im=np.array(Image.open('../party/cards/rd/hx_obj/martyrs_pin.png').convert('RGBA')).astype(int)   # the cleaned cut-out
a=im[...,3]>128
# the wound: the dark round hole ringed in red, in the palm
dark=(im[...,:3].max(axis=2)<60)&a
n,lab,st,cen=cv2.connectedComponentsWithStats(dark.astype(np.uint8),8)
best=None
for i in range(1,n):
    x,y,w,h,ar=st[i]
    if 300<ar<6000 and 0.6<w/max(h,1)<1.6 and 280<cen[i][1]<420:
        if best is None or ar>best[1]: best=(i,ar)
wc=[round(float(cen[best[0]][0]),1),round(float(cen[best[0]][1]),1)]; wr=float(np.sqrt(best[1]/np.pi))
# the cuff's open end: the bottom of the glove, the lowest opaque pixel in each column
bot=[]
for x in range(0,im.shape[1],6):
    r=np.where(a[:,x])[0]
    if len(r) and r.max()>im.shape[0]-80: bot.append([x,int(r.max())])
bc=np.mean(np.array(bot),axis=0)
# the middle finger's tip: the topmost pixel of the glove
ys,xs=np.where(a); i=np.argmin(ys); tipM=[int(xs[i]),int(ys[i])]
body,_=T.body(im,15)
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'body':body},'lines':{'cuff':bot},'points':{'wound':wc,'cuff':[round(float(bc[0]),1),round(float(bc[1]),1)],'tip':tipM},'woundR':round(wr,1)}
print(F['points'],F['woundR'])
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
