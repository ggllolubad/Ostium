# the orrery (or_hasten): its ring as a fitted ellipse (centre line), the amber planet's disc, the stalk that carries
# it, the blue planet, the sun, and the base's foot
import json, numpy as np, cv2, trace as T
id='or_hasten'; im=T.load(id); a=im[...,3]>128; H,W=a.shape
R,G,B=im[...,0],im[...,1],im[...,2]
# the ring: for each column, the first and the last opaque run above y=420 (far arc, near arc); keep the columns where
# that run is thin (the ring alone, not the sun, a planet or the stem), take the run's middle
pts=[]
for x in range(4,W-4,6):
    col=np.where(a[:420,x])[0]
    if not len(col): continue
    runs=np.split(col,np.where(np.diff(col)>1)[0]+1)
    for r in (runs[0],runs[-1]):
        if 14<=len(r)<=46: pts.append([x,float(r.mean())])
pts=np.array(pts,np.float32)
# two passes: fit, drop the points far from the fit (rays of the sun, planet arms), fit again
def fit(p):
    (cx,cy),(MA,ma),ang=cv2.fitEllipse(p); return cx,cy,MA/2,ma/2,np.deg2rad(ang)
def dist(p,e):
    cx,cy,A,Bb,t=e; d=p-[cx,cy]; x=d[:,0]*np.cos(t)+d[:,1]*np.sin(t); y=-d[:,0]*np.sin(t)+d[:,1]*np.cos(t); return np.abs(np.hypot(x/A,y/Bb)-1)
e=fit(pts); keep=dist(pts,e)<0.06; e=fit(pts[keep]); keep=dist(pts,e)<0.04; e=fit(pts[keep])
cx,cy,A,Bb,t=e
ring=[[round(float(cx+A*np.cos(u)*np.cos(t)-Bb*np.sin(u)*np.sin(t)),1),round(float(cy+A*np.cos(u)*np.sin(t)+Bb*np.sin(u)*np.cos(t)),1)] for u in np.linspace(0,2*np.pi,97)[:-1]]
# discs by colour: amber planet (pale tan), blue planet, sun (yellow)
def disc(pred,seed):
    r=T.region_e(im,seed,pred,erode=3); (x,y),rad=cv2.minEnclosingCircle(np.array(r,np.float32)); return r,[round(float(x),1),round(float(y),1)],round(float(rad),1)
tan=lambda im:(im[...,0]>170)&(im[...,1]>130)&(im[...,1]<200)&(im[...,2]>70)&(im[...,2]<150)&(im[...,3]>200)
blue=lambda im:((im[...,2]-im[...,0])>30)&(im[...,3]>200)
yel=lambda im:(im[...,0]>200)&(im[...,1]>150)&(im[...,2]<90)&(im[...,3]>200)
pr,pc,prad=disc(tan,(705,115)); br,bc,brad=disc(blue,(405,250)); sr,sc,srad=disc(yel,(400,90))
# the stalk under the amber planet: the opaque columns between the planet's foot and the arm, their middle per row
stalk=[]
for y in range(int(pc[1]+prad+6),222,4):
    row=np.where(a[y,660:760])[0]
    if len(row): stalk.append([660+float(row.mean()),y])
# the base's foot: the lower chain of the silhouette below y=640
foot=[]
for x in range(0,W,8):
    col=np.where(a[640:,x])[0]
    if len(col): foot.append([x,int(640+col.max())])
F={'w':W,'h':H,'bands':[],'regions':{'planet':pr,'blue':br,'sun':sr},'lines':{'ring':ring,'stalk':stalk,'foot':foot},
   'points':{'ringC':[float(cx),float(cy)],'planetC':pc,'blueC':bc,'sunC':sc},'ell':{'cx':float(cx),'cy':float(cy),'A':float(A),'B':float(Bb),'t':float(t)},'rad':{'planet':prad,'blue':brad,'sun':srad}}
json.dump(F,open('or__'+id+'.json','w')); T.dbg('or__'+id,im,F)
print(e, pc, prad, bc, brad, sc, srad, stalk[0], stalk[-1], foot[0], foot[-1], len(pts), int(keep.sum()))
