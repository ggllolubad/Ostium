import json, numpy as np, cv2, trace as T
id='el_perpetual_working'; im=T.load(id)
body, _ = T.body(im, k=45)
a=(im[...,3]>128).astype(np.uint8); o=np.zeros_like(a); cv2.fillPoly(o,[np.array(body,np.int32)],1)
r,g,b=im[...,0],im[...,1],im[...,2]; grey=(np.abs(r-g)<22)&(np.abs(g-b)<22)&(r>85)&(r<220)&(im[...,3]>200)
od=cv2.dilate(o,np.ones((9,9),np.uint8))
thin=cv2.morphologyEx((grey&(od==0)).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3,3),np.uint8))
n,lab,st,_=cv2.connectedComponentsWithStats(thin,8)
loops=[]
for i in range(1,n):
    if st[i,cv2.CC_STAT_AREA]<800: continue
    ys,xs=np.where(lab==i)
    # least-squares circle through the tube's pixels, then the tube's centre line by angle round that circle
    A=np.c_[2*xs,2*ys,np.ones(len(xs))]; b=xs**2+ys**2; cx,cy,c=np.linalg.lstsq(A,b,rcond=None)[0]
    ang=np.degrees(np.arctan2(ys-cy,xs-cx)); r=np.hypot(xs-cx,ys-cy); L=[]
    for t in range(-180,180,4):
        sel=np.abs(((ang-t+540)%360)-180)<2
        if sel.sum()>20: L.append([t, round(float(cx+np.mean(r[sel])*np.cos(np.radians(t))),1), round(float(cy+np.mean(r[sel])*np.sin(np.radians(t))),1), round(float(np.ptp(r[sel])),1)])
    loops.append({'c':[float(cx),float(cy)],'pts':L,'x':float(xs.mean())})
loops.sort(key=lambda d:d['x'])
# order each loop's points from its upper end (at the neck) round to its lower end (at the body)
lines={}
for nm,d in zip(['loopL','loopR'],loops):
    P=d['pts']; angs=[p[0] for p in P]
    # find the gap in angle (where the tube is missing: inside the body) and start after it
    s=sorted(angs); gaps=[(s[(k+1)%len(s)]-s[k])%360 for k in range(len(s))]; k=int(np.argmax(gaps)); start=s[(k+1)%len(s)]
    order=sorted(P,key=lambda p:(p[0]-start)%360); pts=[[p[1],p[2]] for p in order]
    if pts[0][1]>pts[-1][1]: pts=pts[::-1]
    lines[nm]=pts; print(nm, pts[0], pts[-1], 'tube width ~', np.median([p[3] for p in P]))
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'body':body},'lines':lines}
json.dump(F,open('el__'+id+'.json','w')); T.dbg('el__'+id,im,F)
# the water's face: the lighter blue band where the surface is seen at a slant (left and right of the label); an
# ellipse fitted to it so the label's interruption does not show
r,g,b=im[...,0],im[...,1],im[...,2]
face=((b>150)&(b-r>40)&(r>90)&(im[...,3]>200)).astype(np.uint8); face[:560]=0; face[720:]=0
ys,xs=np.where(face); pts=np.c_[xs,ys].astype(np.float32)
hull=cv2.convexHull(pts).reshape(-1,2).tolist()
F['regions']['face']=T.ellipse_of(hull)
json.dump(F,open('el__'+id+'.json','w')); T.dbg('el__'+id,im,F); print('face', F['regions']['face'][:3], len(xs))
