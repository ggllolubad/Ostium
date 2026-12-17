# the hangman's noose (or_knot): the standing end's centre line above the coils, the coils' top and bottom (the knot:
# where the silhouette widens past the rope's own width), and the loop below them; colours of the hemp for drawing
# the rope that continues from it
import json, numpy as np, cv2, trace as T
from PIL import Image
id='or_knot'; im=np.array(Image.open('or_fix/'+id+'.png').convert('RGBA')).astype(int); a=(im[...,3]>128); H,W=a.shape
wid=[]; 
for y in range(H):
    row=np.where(a[y])[0]; wid.append((row.max()-row.min()+1, row.mean()) if len(row) else (0,0))
rw=np.median([w for w,_ in wid[20:200]])
ct=next(y for y in range(60,H) if wid[y][0]>rw*1.8); cb=next(y for y in range(ct+10,H) if wid[y][0]<rw*1.6 and wid[y+6][0]>rw*2.5 or wid[y][0]>rw*4)
stand=[[round(float(wid[y][1]),1),y] for y in range(4,ct,12)]
cols=im[a][:,:3]; lite=np.percentile(cols,90,axis=0).astype(int).tolist(); mid=np.percentile(cols,50,axis=0).astype(int).tolist(); dark=np.percentile(cols,12,axis=0).astype(int).tolist()
# the coils and loop below the standing end: their outline and the loop's opening (even-odd), for a clip
lo=(im[...,3]>40).astype(np.uint8); lo[:ct-6]=0; lo=cv2.dilate(lo,np.ones((9,9),np.uint8)); cs,_=cv2.findContours(lo,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
lower=[[[int(p[0][0]),int(p[0][1])] for p in cv2.approxPolyDP(c,1.5,True)] for c in cs if cv2.contourArea(c)>200]
F={'w':W,'h':H,'bands':[],'regions':{'lower':lower},'lines':{'stand':stand},'points':{'coilTop':[int(wid[ct][1]),ct],'coilBot':[int(wid[cb][1]),cb]},'rope':{'w':float(rw),'lite':lite,'mid':mid,'dark':dark}}
json.dump(F,open('or__'+id+'.json','w')); T.dbg('or__'+id,im,{'lines':F['lines'],'regions':{('lower%d'%i):c for i,c in enumerate(lower)}}); print(F['points'],rw,lite,mid,dark)
