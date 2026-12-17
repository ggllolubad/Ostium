import json, numpy as np, cv2, trace as T
id='corpse_candle'; im=T.load(id)
a=im[...,3]>128
# the flame: bright warm pixels at the top (its glow included), its outline and its base (the wick)
warm=lambda im: (im[...,0]>170)&(im[...,1]>90)&(im[...,2]<150)&(im[...,0]-im[...,2]>60)&(im[...,3]>60)
fl=T.region_e(im,(347,40),warm,erode=2); fy=np.array(fl)
flameBase=[int(np.median(fy[:,0])),int(fy[:,1].max())]
# the dish's underside: the lowest opaque pixel of each column across it
bot=[]
for x in range(0,im.shape[1],6):
    r=np.where(a[:,x])[0]
    if len(r) and r.max()>im.shape[0]-140: bot.append([x,int(r.max())])
# the dish's rim ends (its widest opaque row in the lower part)
lowrows=[(y,np.where(a[y])[0]) for y in range(im.shape[0]-200,im.shape[0])]
y,xs=max(lowrows,key=lambda t:(t[1].max()-t[1].min()) if len(t[1]) else 0)
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'flame':fl},'lines':{'dishBot':bot},'points':{'flameBase':flameBase,'rimL':[int(xs.min()),int(y)],'rimR':[int(xs.max()),int(y)],'foot':[int(np.mean([p[0] for p in bot])),int(max(p[1] for p in bot))]}}
print(F['points'], len(fl))
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
