# the weathervane (or_forewarn): the rod's centre line (rows where the silhouette is narrow, below the vane), the
# vane's own region (the cut metal on top, above the rod), and a clip that keeps the vane and the rod but leaves out the
# compass arms (their ends carry letters, which the brief does not allow)
import json, numpy as np, cv2, trace as T
from PIL import Image
id='or_forewarn'; im=np.array(Image.open(T.OBJ+id+'.png').convert('RGBA')).astype(int); a=(im[...,3]>128).astype(np.uint8); H,W=a.shape
runs=[]
for y in range(H):
    row=np.where(a[y])[0]; runs.append((row.min(),row.max()) if len(row) else None)
# the vane: rows from the top down to where the silhouette first narrows to the rod
yv=next(y for y in range(40,H) if runs[y] and runs[y][1]-runs[y][0]<40)
rod=[]
for y in range(yv,H-4,16):
    r=runs[y]
    if r and r[1]-r[0]<40: rod.append([round((r[0]+r[1])/2,1),y])
vane_mask=a.copy(); vane_mask[yv+4:]=0; cs,_=cv2.findContours(vane_mask,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
vane=[[int(p[0][0]),int(p[0][1])] for p in cv2.approxPolyDP(max(cs,key=cv2.contourArea),2.0,True)]
xs=[p[0] for p in rod]; ys=[p[1] for p in rod]; co=np.polyfit(ys,xs,1); rx=lambda y: float(np.polyval(co,y))
keep=[[0,0],[W,0],[W,yv+6]]+[[rx(y)+16,y] for y in range(yv+6,H+1,40)]+[[rx(H)+16,H],[rx(H)-16,H]]+[[rx(y)-16,y] for y in range(H,yv+5,-40)]+[[0,yv+6]]
F={'w':W,'h':H,'bands':[],'regions':{'vane':vane,'keep':keep},'lines':{'rod':rod},'points':{'foot':[round(rx(H-6),1),H-6],'vaneBase':[round(rx(yv),1),yv]}}
json.dump(F,open('or__'+id+'.json','w')); T.dbg('or__'+id,im,F); print(F['points'],len(rod))
