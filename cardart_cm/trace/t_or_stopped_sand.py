# the sundial (or_stopped_sand): its bronze face (flood fill of the bronze from a seed on the open face, the gnomon's
# ink outline keeps it out; then the best-fit ellipse of the face for the rim), the gnomon (fill from a seed inside the
# triangle), the gnomon's foot line on the face (where its shadow starts), and the stone drum's lower edge (where it
# stands on the floor)
import json, numpy as np, cv2, trace as T
from PIL import Image
id='or_stopped_sand'; im=np.array(Image.open('or_fix/'+id+'.png').convert('RGBA')).astype(int); a=(im[...,3]>128).astype(np.uint8); H,W=a.shape
bronze=lambda im:(im[...,0]-im[...,2]>55)&(im[...,0]>105)&(im[...,3]>128)
face=T.region_e(im,[150,300],bronze,erode=3)
ell=T.ellipse_of(face,64)
gn=T.region_e(im,[560,120],bronze,erode=2)
under=[]
for x in range(0,W,10):
    col=np.where(a[:,x])[0]
    if len(col): under.append([x,int(col.max())])
F={'w':W,'h':H,'bands':[],'regions':{'face':face,'ell':ell,'gnomon':gn},'lines':{'under':under},'points':{}}
json.dump(F,open('or__'+id+'.json','w')); T.dbg('or__'+id,im,F)
for k in ('face','gnomon'): xs=[p[0] for p in F['regions'][k]]; ys=[p[1] for p in F['regions'][k]]; print(k,len(xs),min(xs),max(xs),min(ys),max(ys))
# the gnomon's own painted shadow on the face (a dark streak left of its foot): its dark pixels' centre line, so it can
# be painted out when the light comes from the other side; and the bronze colour of the open face round it
d=(im[...,0]<95)&(im[...,3]>128); sub=np.zeros_like(d); sub[262:330,180:520]=d[262:330,180:520]
ys_,xs_=np.where(sub); co=np.polyfit(xs_,ys_,1); F['lines']['gshadow']=[[int(x),round(float(np.polyval(co,x)),1)] for x in range(int(xs_.min()),int(xs_.max())+1,20)]
m=np.zeros(a.shape,bool); cv2.fillPoly(m.view(np.uint8),[np.array(face,np.int32)],1); F['bronze']=np.median(im[m&~d][:,:3],axis=0).astype(int).tolist()
json.dump(F,open('or__'+id+'.json','w')); T.dbg('or__'+id,im,F); print('gshadow',F['lines']['gshadow'][0],F['lines']['gshadow'][-1],F['bronze'])
