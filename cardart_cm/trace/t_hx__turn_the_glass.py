import json, numpy as np, cv2, trace as T
from PIL import Image
# Glamour's red mask: its outline, its two eye holes (the black openings; their centres), the ribbon roots (where the
# gold ribbons leave the mask's sides)
id='turn_the_glass'; im=np.array(Image.open('../party/cards/rd/hx_obj/'+id+'.png').convert('RGBA')).astype(int)
a=(im[...,3]>128).astype(np.uint8); H,W=a.shape; r,g,b=im[...,0],im[...,1],im[...,2]
cs,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); out=cv2.approxPolyDP(max(cs,key=cv2.contourArea),2.0,True).reshape(-1,2).tolist()
dark=((a>0)&(r+g+b<80)).astype(np.uint8); dark=cv2.morphologyEx(dark,cv2.MORPH_OPEN,np.ones((7,7),np.uint8))
n,lab,st,cen=cv2.connectedComponentsWithStats(dark,8); idx=sorted(range(1,n),key=lambda i:-st[i][4])[:2]; idx=sorted(idx,key=lambda i:cen[i][0])
eyes=[[int(cen[i][0]),int(cen[i][1])] for i in idx]
holes=[]
for i in idx:
    c2,_=cv2.findContours((lab==i).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); holes.append(cv2.approxPolyDP(max(c2,key=cv2.contourArea),1.5,True).reshape(-1,2).tolist())
# red face: the mask body without ribbons (red pixels)
red=((a>0)&(r>g+40)).astype(np.uint8); red=cv2.morphologyEx(red,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
c3,_=cv2.findContours(red,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); face=cv2.approxPolyDP(max(c3,key=cv2.contourArea),2.0,True).reshape(-1,2)
fx0,fx1=int(face[:,0].min()),int(face[:,0].max())
F={'w':W,'h':H,'bands':[],'regions':{'out':out,'face':face.tolist(),'eyeL':holes[0],'eyeR':holes[1]},'lines':{},'points':{'eyeL':eyes[0],'eyeR':eyes[1],'faceL':[fx0,int(face[np.argmin(face[:,0])][1])],'faceR':[fx1,int(face[np.argmax(face[:,0])][1])]}}
print(F['points'],[st[i][4] for i in idx])
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
