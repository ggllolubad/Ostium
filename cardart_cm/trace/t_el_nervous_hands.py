import json, numpy as np, trace as T
id='el_nervous_hands'; im=T.load(id)
lum=lambda im: (im[...,0]+im[...,1]+im[...,2]>250)&(im[...,3]>200)
def cand(im):
    m=lum(im); m[700:,:]=False; return m
body=T.region(im,(300,300),cand)
# the candle's left and right edges per row (the light body between its ink outlines), and its top face
m=np.zeros(im.shape[:2],bool); import cv2
cv2.fillPoly(m.view(np.uint8),[np.array(body,np.int32)],1)
L=[];R=[]
for y in range(60,690,15):
    xs=np.where(m[y])[0]
    if len(xs): L.append([int(xs.min()),y]); R.append([int(xs.max()),y])
top=T.region_e(im,(262,44),lambda im:(im[...,0]+im[...,1]+im[...,2]>600)&(im[...,3]>200),erode=1)
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'body':body,'top':top},'lines':{'left':L,'right':R}}
json.dump(F,open('el__'+id+'.json','w')); T.dbg('el__'+id,im,F); print(top[:6], L[0], R[0], L[-1], R[-1])
