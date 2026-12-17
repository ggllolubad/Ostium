# the dark band (or_glimpse_ahead): the opening of its loop (the see-through region the band encloses; the nick in the
# band is bridged first so the opening is closed), that opening's fitted ellipse, the knot, and the lower chain of the
# whole silhouette (where it lies on a surface)
import json, numpy as np, cv2, trace as T
id='or_glimpse_ahead'; im=T.load(id); a=(im[...,3]>128).astype(np.uint8); H,W=a.shape
cl=cv2.morphologyEx(a,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61)))
inv=(1-cl).astype(np.uint8); n,lab=cv2.connectedComponents(inv,connectivity=4); l=lab[200,420]
if l==0: raise SystemExit('seed not in the opening')
hole=(lab==l).astype(np.uint8); hole=cv2.dilate(hole,np.ones((3,3),np.uint8))&(1-a)   # back to the band's real inner edge
hole=cv2.morphologyEx(hole,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); n2,lab2=cv2.connectedComponents(hole,connectivity=4); hole=(lab2==lab2[200,420]).astype(np.uint8)
cs,_=cv2.findContours(hole,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea); op=[[int(p[0][0]),int(p[0][1])] for p in cv2.approxPolyDP(c,1.5,True)]
ell=T.ellipse_of(op)
under=[]
for x in range(0,W,10):
    col=np.where(a[:,x])[0]
    if len(col): under.append([x,int(col.max())])
F={'w':W,'h':H,'bands':[],'regions':{'opening':op,'ell':ell},'lines':{'under':under},'points':{'knot':[852,160]}}
json.dump(F,open('or__'+id+'.json','w')); T.dbg('or__'+id,im,F); xs=[p[0] for p in op]; ys=[p[1] for p in op]; print(len(op),min(xs),max(xs),min(ys),max(ys))
