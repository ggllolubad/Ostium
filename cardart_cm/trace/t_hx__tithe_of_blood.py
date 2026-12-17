import json, numpy as np, cv2, trace as T
id='tithe_of_blood'; im=T.load(id)
a=im[...,3]>128; ys,xs=np.where(a); P=np.stack([xs,ys],1).astype(float); c=P.mean(0)
# the knife's long axis (first principal direction of its silhouette), pointing from the hilt to the point
u,s,vt=np.linalg.svd(P-c,full_matrices=False); ax=vt[0]; ax=ax if ax[1]>0 else -ax; nx=np.array([-ax[1],ax[0]])
t=(P-c)@ax; w=(P-c)@nx
# width of the knife at each station along the axis; the guard is the widest station, the grip lies before it
st=np.arange(t.min(),t.max(),8); prof=[]
for s0 in st:
    k=(t>=s0)&(t<s0+8); prof.append([s0, w[k].min() if k.any() else 0, w[k].max() if k.any() else 0])
prof=np.array(prof); wid=prof[:,2]-prof[:,1]; g=int(np.argmax(wid[:len(wid)//2])); tg=prof[g,0]
at=lambda tt,ww=0: [round(float(c[0]+ax[0]*tt+nx[0]*ww),1),round(float(c[1]+ax[1]*tt+nx[1]*ww),1)]
mid=lambda i: (prof[i,1]+prof[i,2])/2
pommel=at(t.min()+6); guard=at(tg,mid(g)); tip=at(t.max()-2,mid(len(prof)-1)); grip=at((t.min()+tg)/2)
# the blade's two edges from just past the guard to the point (for blood to follow)
e1=[at(p[0]+4,p[1]) for p in prof[g+4:]]; e2=[at(p[0]+4,p[2]) for p in prof[g+4:]]; cl=[at(p[0]+4,(p[1]+p[2])/2) for p in prof[g+4:]]
print('axis',ax,'pommel',pommel,'grip',grip,'guard',guard,'tip',tip,'len',t.max()-t.min(),'blade w',wid[g+6],wid[len(wid)//2])
# holes punched in it
m=(im[...,3]<60).astype(np.uint8); n,lab,stt,cen=cv2.connectedComponentsWithStats(m,8)
for i in range(1,n):
    x,y,ww,hh,ar=stt[i]
    if x>0 and y>0 and x+ww<a.shape[1] and y+hh<a.shape[0] and ar>100: print('hole',x,y,ww,hh,ar,cen[i])
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{},'lines':{'edgeA':e1,'edgeB':e2,'centre':cl},'points':{'pommel':pommel,'grip':grip,'guard':guard,'tip':tip}}
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
