# the palmist's wooden hand (or_foretelling): the palm's lit face, the hole through it, the foot of its stand, and the
# life line: from the web of the thumb down round the thumb's mound, inside the palm's right edge (measured per row
# from the silhouette and the hole), over the wrist joint and on down the neck of the stand
import json, numpy as np, cv2, trace as T
id='or_foretelling'; im=T.load(id); a=(im[...,3]>128); H,W=a.shape
lit=lambda im:(im[...,0]>150)&(im[...,1]>115)&(im[...,3]>200)
m=cv2.morphologyEx(lit(im).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); m[:236]=0; m[476:]=0; cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); palm=[[int(p[0][0]),int(p[0][1])] for p in cv2.approxPolyDP(max(cs,key=cv2.contourArea),2.0,True)]
# the hole: the transparent region enclosed by the palm
inv=(~a).astype(np.uint8); n,lab=cv2.connectedComponents(inv,connectivity=4); l=lab[340,170]; cs,_=cv2.findContours((lab==l).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); hole=[[int(p[0][0]),int(p[0][1])] for p in cv2.approxPolyDP(max(cs,key=cv2.contourArea),2.0,True)]
hx=max(p[0] for p in hole)
foot=[]
for x in range(0,W,8):
    col=np.where(a[560:,x])[0]
    if len(col): foot.append([x,int(560+col.max())])
# the life line the carver gave it: the pale arc on the thumb's mound (paler than the shaded wood round it), row by row
g=im[...,:3].mean(axis=2); old=[]
for y in range(300,425,6):
    xs=np.where((g[y,244:300]>120)&a[y,244:300])[0]
    if len(xs): old.append([round(float(244+xs.mean()),1),y])
old=T.smooth([[p[1],p[0]] for p in old],2); old=[[p[1],p[0]] for p in old]
# and where it runs if it is cut longer: on from the arc's lower end along its own slope there, easing toward the
# upright, over the wrist joint and down the neck of the stand
old=[p for p in old if p[1]>=318]
x0,y0=old[-1]; sl=(old[-1][0]-old[-4][0])/(old[-1][1]-old[-4][1]); ext=[[round(float(x0+sl*(y-y0)+0.0012*(y-y0)**2),1),int(y)] for y in range(int(y0),532,8)]
line=old
F={'w':W,'h':H,'bands':[],'regions':{'palm':palm,'hole':hole},'lines':{'life':old,'more':ext,'foot':foot}}
json.dump(F,open('or__'+id+'.json','w')); T.dbg('or__'+id,im,F); print(old, ext, foot[0], foot[-1])
