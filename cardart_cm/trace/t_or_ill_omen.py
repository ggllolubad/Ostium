# the magpie on its perch (or_ill_omen): the bird alone (silhouette less the perch's brown wood; the outline and its
# holes for a clip), where its feet stand (the lowest pixels of the legs, just above the perch), its beak tip; and the
# perch stick as a centre line (to be held on its own)
import json, numpy as np, cv2, trace as T
from PIL import Image
id='or_ill_omen'; im=np.array(Image.open('or_fix/'+id+'.png').convert('RGBA')).astype(int); a=(im[...,3]>128).astype(np.uint8); H,W=a.shape
r,g,b=im[...,0],im[...,1],im[...,2]; wood=((r-b>35)&(r>90)&(a>0)).astype(np.uint8); wood=cv2.morphologyEx(wood,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
n,lab,st,_=cv2.connectedComponentsWithStats(wood,8); per=np.isin(lab,[i for i in range(1,n) if st[i,4]>1500])   # every long piece of the stick (the legs split it)
per=cv2.dilate(per.astype(np.uint8),np.ones((15,15),np.uint8)).astype(bool)   # the perch with its ink outline
py,px=np.where(np.isin(lab,[i for i in range(1,n) if st[i,4]>1500])); perch=[]
for x in range(px.min(),px.max()+1,24):
    col=py[px==x]
    if len(col): perch.append([x,round(float(col.mean()),1)])
# the bird: its outer outline, less a strip over the perch (clip even-odd); the strip is the perch line +-19 px carried
# to both ends of the stick, so the legs stop on the stick's top edge
cs,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); outer=[[int(p[0][0]),int(p[0][1])] for p in cv2.approxPolyDP(max(cs,key=cv2.contourArea),1.5,True)]
pl=[[perch[0][0]-20,perch[0][1]]]+perch+[[perch[-1][0]+26,perch[-1][1]]]
strip=[[x,y-31] for x,y in pl]+[[x,y+25] for x,y in pl[::-1]]
ptop=lambda x: float(np.interp(x,[q[0] for q in perch],[q[1] for q in perch]))-25
# the legs: thin dark columns between the body and the stick; each foot where its leg meets the stick's top
band=a[int(ptop(560))-14:int(ptop(560))-2].min(0); xs_=np.where(band>0)[0]; xs_=xs_[(xs_>300)&(xs_<900)]
groups=np.split(xs_,np.where(np.diff(xs_)>20)[0]+1); feet=[[int(g_.mean()),int(ptop(g_.mean()))] for g_ in groups if 0<len(g_)<30]   # thin columns only: legs, not the body
ys,xs=np.where(a&~cv2.dilate(per.astype(np.uint8),np.ones((31,31),np.uint8)).astype(bool)); beak=[int(xs.min()),int(ys[xs<xs.min()+5].mean())]
out=[outer,strip]
F={'w':W,'h':H,'bands':[],'regions':{'outer':outer,'strip':strip},'lines':{'perch':perch},'points':{'feet0':feet[0],'feet1':feet[-1],'beak':beak},'clip':out}
json.dump(F,open('or__'+id+'.json','w')); T.dbg('or__'+id,im,{'regions':F['regions'],'lines':F['lines']}); print(F['points'],len(out),perch[0],perch[-1])
