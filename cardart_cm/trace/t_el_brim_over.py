import json, numpy as np, cv2, trace as T
id='el_brim_over'; im=T.load(id)
blue=lambda im:(im[...,2]-im[...,0]>40)&(im[...,3]>200)
water=T.region_e(im,(500,100),blue,erode=3)
al=(im[...,3]>128).astype(np.uint8); cs,_=cv2.findContours(al,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea)
body=[[int(p[0][0]),int(p[0][1])] for p in cv2.approxPolyDP(c,3,True)]
# the bowl's outer silhouette per row (left, right) from the top down to the stem
L=[];R=[]
for y in range(20,1200,15):
    xs=np.where(al[y])[0]
    if len(xs): L.append([int(xs.min()),y]); R.append([int(xs.max()),y])
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'water':water,'waterE':T.ellipse_of(water),'body':body},'lines':{'left':L,'right':R}}
json.dump(F,open('el__'+id+'.json','w')); T.dbg('el__'+id,im,F)
xs=[q[0] for q in water]; ys=[q[1] for q in water]; print('water x',min(xs),max(xs),'y',min(ys),max(ys)); print('L',L[:4],L[20:24],'R',R[:4])
for y in range(0,1200,100): print(y, [q for q in L if q[1]==y+20 or abs(q[1]-y)<8][:1], [q for q in R if abs(q[1]-y)<8][:1])
