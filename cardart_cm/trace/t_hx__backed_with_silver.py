import json, numpy as np, cv2, trace as T
from PIL import Image
# Silvered Shield's kite shield: the outer outline, the face inside the iron rim (the wooden boards: closed and filled),
# and the rim's centre line (between the two)
id='backed_with_silver'; im=np.array(Image.open('../party/cards/rd/hx_obj/'+id+'.png').convert('RGBA')).astype(int)
a=(im[...,3]>128).astype(np.uint8); H,W=a.shape; r,g,b=im[...,0],im[...,1],im[...,2]
cs,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); oc=max(cs,key=cv2.contourArea); out=cv2.approxPolyDP(oc,2.0,True).reshape(-1,2).tolist()
# the rim: grey iron (low saturation) near the outline; the face = the outline eroded past the rim
grey=((a>0)&(abs(r-g)<18)&(abs(g-b)<22)).astype(np.uint8)
dist=cv2.distanceTransform(a,cv2.DIST_L2,5)
rimw=float(np.median(dist[(grey>0)&(dist<60)]))*2+4
face=(dist>rimw).astype(np.uint8); fc,_=cv2.findContours(face,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); fc=max(fc,key=cv2.contourArea)
facep=cv2.approxPolyDP(fc,2.0,True).reshape(-1,2).tolist()
mid=(dist>rimw/2).astype(np.uint8); mc,_=cv2.findContours(mid,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); mc=max(mc,key=cv2.contourArea)
rim=cv2.approxPolyDP(mc,2.0,True).reshape(-1,2).tolist()
M=cv2.moments(fc); cx,cy=int(M['m10']/M['m00']),int(M['m01']/M['m00'])
F={'w':W,'h':H,'bands':[],'regions':{'out':out,'face':facep,'rim':rim},'lines':{},'points':{'c':[cx,cy]},'rimw':rimw}
print('rim width',rimw,'centre',cx,cy,len(rim))
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
