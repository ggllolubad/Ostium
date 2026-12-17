# the bound scroll (or_bind): its three red bindings (each one's outline, and its centre line from where it comes
# over the top of the roll to where it goes under), the wax seal and its thread, the roll's two long edges
import json, numpy as np, cv2, trace as T
id='or_bind'; im=T.load(id); a=(im[...,3]>128); H,W=a.shape
red=((im[...,0]-im[...,1])>60)&((im[...,0]-im[...,2])>60)&(im[...,0]>110)&(im[...,3]>200)
m=cv2.morphologyEx(red.astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(27,27)))
n,lab,st,cen=cv2.connectedComponentsWithStats(m,8); comps=sorted([i for i in range(1,n) if st[i,cv2.CC_STAT_AREA]>1500],key=lambda i:cen[i][0])
print([(int(cen[i][0]),int(cen[i][1]),int(st[i,cv2.CC_STAT_AREA])) for i in comps])
regions={}; lines={}; points={}
k=0
for i in comps:
    c,_=cv2.findContours((lab==i).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(c,key=cv2.contourArea); poly=[[int(p[0][0]),int(p[0][1])] for p in cv2.approxPolyDP(c,2.0,True)]
    ys,xs=np.where(lab==i); h=ys.max()-ys.min(); w=xs.max()-xs.min()
    # the middle binding carries the seal below it: split it at the roll's lower edge (the seal is the round part)
    L=[]
    for y in range(ys.min(),ys.max()+1,8):
        row=xs[ys==y]; L.append([round(float(row.mean()),1),int(y)])
    regions[f'band{k}']=poly; lines[f'band{k}']=L; k+=1
# the seal: the red disc at the bottom (largest roundish blob below y=320)
sm=red.copy(); sm[:338]=False; sm[:,:400]=False; sm[:,500:]=False; ys,xs=np.where(sm); (sx,sy),sr=cv2.minEnclosingCircle(np.stack([xs,ys],1).astype(np.float32)); points['seal']=[float(sx),float(sy)]
for j in range(k): points[f'top{j}']=lines[f'band{j}'][0]
F={'w':W,'h':H,'bands':[],'regions':regions,'lines':lines,'points':points,'rad':{'seal':float(sr)}}
json.dump(F,open('or__'+id+'.json','w')); T.dbg('or__'+id,im,F); print(points,sr,[ (lines[f'band{j}'][0],lines[f'band{j}'][-1]) for j in range(k)])
