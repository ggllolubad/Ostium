# the bird skull (or_bird_bone_ward): where a thread is tied (the top of the cranium, its highest point), the skull's
# centre of mass (its silhouette's centroid, so it hangs with that plumb below the thread), and the beak's tip
import json, numpy as np, cv2, trace as T
from PIL import Image
id='or_bird_bone_ward'; im=np.array(Image.open('or_fix/'+id+'.png').convert('RGBA')).astype(int); a=(im[...,3]>128).astype(np.uint8); H,W=a.shape
ys,xs=np.where(a); top=[int(xs[ys<ys.min()+4].mean()),int(ys.min())]
M=cv2.moments(a); cen=[round(M['m10']/M['m00'],1),round(M['m01']/M['m00'],1)]; tip=[int(xs.max()),int(ys[xs>xs.max()-4].mean())]
cx=int(round(cen[0])); tie=[cx,int(np.where(a[:,cx])[0].min())]   # the thread goes round the skull over its centre of mass, so it hangs level
F={'w':W,'h':H,'bands':[],'regions':{},'lines':{},'points':{'top':top,'cen':cen,'tip':tip,'tie':tie}}
json.dump(F,open('or__'+id+'.json','w')); print(F['points'])
