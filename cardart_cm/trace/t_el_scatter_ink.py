# Scroll: the written lines near the far roller (each as a centre line, left to right), the line where the sheet meets
# the far roller, and the far roller's outer edge (the silhouette's right side, the seal and the end caps left out)
import json, numpy as np, cv2, trace as T
id='el_scatter_ink'; im=T.load(id); H,W=im.shape[:2]
r,g,b,a=[im[...,i] for i in range(4)]
dark=((r<150)&(g<140)&(a>200)).astype(np.uint8); dark=cv2.dilate(dark,np.ones((5,5),np.uint8))
# the sheet's interior: between the two rollers (keep away from the outline): a polygon read off the grid, shrunk
sheet=np.zeros((H,W),np.uint8); cv2.fillPoly(sheet,[np.array([[215,380],[925,115],[1175,760],[430,1010]],np.int32)],1)
sheet=cv2.erode(sheet,np.ones((31,31),np.uint8))
m=dark&sheet; n,lab,st,_=cv2.connectedComponentsWithStats(m,8); lines={}
comps=[i for i in range(1,n) if st[i,cv2.CC_STAT_WIDTH]>400]
comps.sort(key=lambda i: st[i,cv2.CC_STAT_TOP]+st[i,cv2.CC_STAT_HEIGHT]/2 - 0.0*st[i,cv2.CC_STAT_LEFT])
def cl(i):
    ys,xs=np.where(lab==i); L=[]
    for x in range(xs.min(),xs.max()+1,10):
        col=ys[xs==x]
        if len(col): L.append([int(x),round(float(col.mean()),1)])
    return L
for k,i in enumerate(sorted(comps,key=lambda i: cl(i)[-1][1])): lines['w%d'%k]=cl(i)
# the far roller's outer edge: for each y the rightmost opaque pixel; drop the seal (its red) and the end caps
out=[]
for y in range(70,741,10):
    xs=np.where(a[y]>128)[0]; x=int(xs.max())
    if 340<=y<=520: continue
    out.append([x,y])
lines['outer']=out
lines['edge']=[[940,95],[1005,265],[1070,435],[1135,605],[1200,775]]   # where the sheet runs onto the far roller (read off the grid; checked on the overlay)
F={'w':W,'h':H,'lines':lines}; json.dump(F,open('el__'+id+'.json','w')); T.dbg('el__'+id,im,F); print({k:(v[0],v[-1],len(v)) for k,v in lines.items()})
