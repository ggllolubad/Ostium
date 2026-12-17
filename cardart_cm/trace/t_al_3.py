# batch 3 traces: the alembic's pot body, its foot and its beak (pipe) centre line and tip
import json, numpy as np, cv2, trace as T
def save(id, im, regions, lines=None):
    F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':regions,'lines':lines or {}}
    json.dump(F,open('al__'+id+'.json','w')); T.dbg('al__'+id,im,F)
id='al_alembic'; im=T.load(id)
a=(im[...,3]>128).astype(np.uint8); o=cv2.morphologyEx(a,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61)))
cs,_=cv2.findContours(o,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea); c=cv2.approxPolyDP(c,2.0,True)
body=[[int(p[0][0]),int(p[0][1])] for p in c]
thin=cv2.morphologyEx(a-o,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); n,lab,st,_=cv2.connectedComponentsWithStats(thin,8)
i=1+int(np.argmax(st[1:,cv2.CC_STAT_AREA])); ys,xs=np.where(lab==i)
pipe=[]
for x in range(xs.min(),xs.max()+1,10):
    col=ys[xs==x]
    if len(col): pipe.append([int(x),round(float(col.mean()),1)])
# the beak's tip: the far end of the pipe (its last column), and its direction from 6 columns before
bx=np.array([p[0] for p in body]); by=np.array([p[1] for p in body])
foot=[p for p in body if p[1]>by.max()-30]
print('body x',bx.min(),bx.max(),'y',by.min(),by.max(),'pipe',pipe[0],pipe[-1],len(pipe),'foot x',min(p[0] for p in foot),max(p[0] for p in foot))
save(id,im,{'body':body},{'pipe':pipe})
# the wassail cup: its bowl body, the two handles (thin parts opened away) and the liquid's surface
id='al_round_of_tonic'; im=T.load(id)
bd,lines=T.body(im,k=71)
red=lambda im:((im[...,0]-im[...,2])>80)&(im[...,0]>110)&(im[...,3]>200)
liq=T.ellipse_of(T.region_e(im,(600,150),red,erode=3))
L={('h%d'%i):l for i,l in enumerate(lines)}
print('handles',[(l[0],l[-1],len(l)) for l in lines]); xs=[p[0] for p in liq]; ys=[p[1] for p in liq]; print('liq x',min(xs),max(xs),'y',min(ys),max(ys))
save(id,im,{'body':bd,'liquid':liq},L)
