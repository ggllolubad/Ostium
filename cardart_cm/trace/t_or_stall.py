# the plumb bob (or_stall): the top of its line, the line's run down to the bob, the bob's steel point
import json, numpy as np, cv2, trace as T
id='or_stall'; im=T.load(id); a=(im[...,3]>128); H,W=a.shape
line=[]
for y in range(2,H,10):
    row=np.where(a[y])[0]
    if len(row) and row.max()-row.min()<40: line.append([round(float(row.mean()),1),y])
    elif len(row): break
ys,xs=np.where(a); i=np.argmax(ys); point=[int(xs[ys==ys.max()].mean()),int(ys.max())]
cs,_=cv2.findContours(a[int(line[-1][1]):].astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea); bob=[[int(p[0][0]),int(p[0][1]+line[-1][1])] for p in cv2.approxPolyDP(c,2.0,True)]
F={'w':W,'h':H,'bands':[],'regions':{'bob':bob},'lines':{'line':line},'points':{'top':line[0],'knot':line[-1],'point':point}}
json.dump(F,open('or__'+id+'.json','w')); T.dbg('or__'+id,im,F); print(F['points'])
