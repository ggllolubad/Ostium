import json, numpy as np, cv2, trace as T
id='ve_heavy_air'; im=T.load(id)
body,cords=T.body(im,60)
a=(im[...,3]>128)
H,W=a.shape
ys,xs=np.where(a)
print('cords',len(cords),[ (c[0],c[-1]) for c in cords])
bx=[p[0] for p in body]; by=[p[1] for p in body]
print('body bbox',min(bx),min(by),max(bx),max(by))
# rows: width profile of the body to find the lid seam (the band) and the foot
prof=[]
for y in range(min(by),max(by),20):
    row=xs[ys==y]; prof.append((y,int(row.min()),int(row.max())))
print(prof)
# dark piercings in the zigzag band: pixels much darker than the silver, inside the body between y 560..700
F={'w':W,'h':H,'bands':[],'regions':{'body':body},'lines':{f'cord{i}':L for i,L in enumerate(cords)}}
json.dump(F,open('ey__'+id+'.json','w')); T.dbg('ey__'+id,im,F)
# the piercings: small dark triangles in the lid's band
sub=im[640:705,60:370,:3].sum(axis=2); m=(sub<150).astype(np.uint8)
n,lab,st,cen=cv2.connectedComponentsWithStats(m,8)
holes=[[round(float(cen[i][0]+60),1),round(float(cen[i][1]+640),1)] for i in range(1,n) if 40<st[i,cv2.CC_STAT_AREA]<1200]
holes.sort(); print('holes',holes)
F['points']={'holes':holes,'cordTops':[[119,0],[211.5,1],[298.5,1]],'lidTop':[212,424],'foot':[212,1086],'seam':[[2,772],[424,772]]}
json.dump(F,open('ey__'+id+'.json','w'))
d=cv2.imread('ey__'+id+'_dbg.jpg')
for h in holes: cv2.circle(d,(int(h[0]),int(h[1])),7,(0,140,255),2)
cv2.imwrite('ey__'+id+'_dbg.jpg',d)
