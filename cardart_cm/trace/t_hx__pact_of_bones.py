import json, numpy as np, cv2, trace as T
from PIL import Image
# Crow Skull: the outline; the upper beak's centre line (per column, the first opaque run from the top: the upper
# mandible, the lower jaw being the run below it), its base and tip; the eye ring's centre (the dark ring's centroid)
id='pact_of_bones'; im=np.array(Image.open('../party/cards/rd/hx_obj/'+id+'.png').convert('RGBA')).astype(int)
a=(im[...,3]>128).astype(np.uint8); H,W=a.shape
cs,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); out=cv2.approxPolyDP(max(cs,key=cv2.contourArea),2.0,True).reshape(-1,2).tolist()
beak=[]; wid=[]
for x in range(470,W-6,24):
    col=a[:,x]; ys=np.where(col>0)[0]
    if not len(ys): continue
    y0=ys[0]; y1=y0
    while y1+1<H and col[y1+1]: y1+=1
    beak.append([x,int((y0+y1)//2)]); wid.append(int(y1-y0))
lum=im[...,:3].mean(2); dark=(lum<70)&(a>0); dark[:, :240]=0; dark[:, 560:]=0
ys,xs=np.where(dark); eye=[int(xs.mean()),int(ys.mean())]
F={'w':W,'h':H,'bands':[],'regions':{'out':out},'lines':{'beak':beak},'points':{'beakBase':beak[0],'beakTip':beak[-1],'eye':eye}}
print(F['points'], 'widths', wid[:3], wid[-3:])
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
