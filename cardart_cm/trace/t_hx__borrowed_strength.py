import json, numpy as np, cv2, trace as T
from PIL import Image
# Borrowed Strength's copper ewer: the handle loop (its middle, where a fist closes on it), the mouth (the top opening:
# the rows of the neck's rim), the foot (its bottom middle), the spout's tip
id='borrowed_strength'; im=np.array(Image.open('../party/cards/rd/hx_obj/'+id+'.png').convert('RGBA')).astype(int)
a=(im[...,3]>128).astype(np.uint8); H,W=a.shape
cs,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); out=cv2.approxPolyDP(max(cs,key=cv2.contourArea),2.0,True).reshape(-1,2).tolist()
# the body: open away the thin handle and spout
body=cv2.morphologyEx(a,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61)))
n,lab,st,_=cv2.connectedComponentsWithStats(body,8); bi=1+int(np.argmax(st[1:,4])); B=(lab==bi)
bx=np.where(B.any(axis=0))[0]; by=np.where(B.any(axis=1))[0]
thin=(a>0)&~cv2.dilate(B.astype(np.uint8),np.ones((9,9),np.uint8)).astype(bool)
# handle: thin pixels right of the body; spout: thin pixels left of / above the body top
hy_,hx_=np.where(thin&(np.arange(W)[None,:]>bx.max()-10)); handle=[int(hx_.max()),int(np.median(hy_))]
sy,sx=np.where(a[:400]>0); spout=[int(sx.min()),int(sy[np.argmin(sx)])]
# mouth: the body's top rows
# the neck: opaque runs right of the spout (x > 280) in the top rows; the mouth is the first row where the neck is full width
top=None
for y in range(0,300):
    xs=np.where(a[y,280:700]>0)[0]
    if len(xs)>150: top=y; row=xs+280; break
mouth=[[int(row.min()),top+8],[int(row.max()),top+8]]
foot=[int((np.where(B[by.max()-4])[0].min()+np.where(B[by.max()-4])[0].max())//2),int(by.max())]
F={'w':W,'h':H,'bands':[],'regions':{'out':out},'lines':{'mouth':mouth},'points':{'handle':handle,'spout':spout,'mouthC':[(mouth[0][0]+mouth[1][0])//2,top+8],'foot':foot}}
print(F['points'],mouth)
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
