import json, numpy as np, cv2, trace as T
from PIL import Image
# Curfew's copper bell: the loop's inner top (where the hook sits), the outline, the mouth (lower chain of the body)
id='toll_the_hour'; im=np.array(Image.open('../party/cards/rd/hx_obj/'+id+'.png').convert('RGBA')).astype(int)
a=(im[...,3]>128).astype(np.uint8); H,W=a.shape
cs,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea).reshape(-1,2)
out=cv2.approxPolyDP(c.reshape(-1,1,2),2.0,True).reshape(-1,2).tolist()
# the loop's hole: the transparent component inside the loop (top of the image)
m=(im[...,3]<60).astype(np.uint8); k,lab,st,cen=cv2.connectedComponentsWithStats(m,8)
li=[i for i in range(1,k) if st[i][1]<200 and st[i][4]>5000 and st[i][0]>0][0]
ys,xs=np.where(lab==li); cx=int(np.median(xs)); top=int(ys[xs==cx].min()) if (xs==cx).any() else int(ys.min())
hang=[cx,top]
# the mouth: for each column across the body, the lowest opaque pixel of the bell's body (ignore the loose beads: take
# the largest blob after an opening)
body=cv2.morphologyEx(a,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
n2,lab2,st2,_=cv2.connectedComponentsWithStats(body,8); bi=1+int(np.argmax(st2[1:,4])); B=(lab2==bi)
cols=np.where(B.any(axis=0))[0]; mouth=[]
for x in range(cols.min()+6,cols.max()-5,8): yy=np.where(B[:,x])[0]; mouth.append([int(x),int(yy.max())])
bc,_=cv2.findContours(B.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); bo=cv2.approxPolyDP(max(bc,key=cv2.contourArea),2.0,True).reshape(-1,2).tolist()
F={'w':W,'h':H,'bands':[],'regions':{'out':out,'body':bo},'lines':{'mouth':mouth},'points':{'hang':hang,'mouthL':mouth[0],'mouthR':mouth[-1],'mouthC':mouth[len(mouth)//2]}}
print(F['points'])
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
