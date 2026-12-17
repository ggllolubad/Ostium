# the hand bell (or_stutter): its mouth (the dark opening, as a fitted ellipse), the handle's centre line (grip), and
# the bell's axis from the handle's end through the middle of the mouth
import json, numpy as np, cv2, trace as T
id='or_stutter'; im=T.load(id); a=(im[...,3]>128); H,W=a.shape
dark=lambda im:(np.max(im[...,:3],axis=2)<70)&(im[...,3]>200)
m=dark(im).astype(np.uint8); m[:700]=0; m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((15,15),np.uint8)); n,lab,st,cen=cv2.connectedComponentsWithStats(m,8); i=1+np.argmax(st[1:,cv2.CC_STAT_AREA])
cs,_=cv2.findContours((lab==i).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea); mouth=T.ellipse_of([[int(p[0][0]),int(p[0][1])] for p in c[::6]]); (mx,my),(MA,ma),ang=cv2.fitEllipse(c)
# the handle: brown wood; its centre line by slices across the bell's axis
brown=((im[...,0]-im[...,2])>35)&(im[...,0]>90)&(im[...,3]>200); brown[420:]=False
ys,xs=np.where(brown); pts=np.stack([xs,ys],1).astype(np.float32); vx,vy,x0,y0=cv2.fitLine(pts,cv2.DIST_L2,0,0.01,0.01).flatten()
if vy<0: vx,vy=-vx,-vy
t=(pts-[x0,y0])@np.array([vx,vy]); h0=[float(x0+vx*t.min()),float(y0+vy*t.min())]; h1=[float(x0+vx*t.max()),float(y0+vy*t.max())]
F={'w':W,'h':H,'bands':[],'regions':{'mouth':mouth},'lines':{'handle':[h0,h1]},'points':{'mouthC':[float(mx),float(my)],'handleTop':h0,'handleEnd':h1,'mouthDark':[float(cen[i][0]),float(cen[i][1])],'grip':[float(x0+vx*(t.min()*0.45+t.max()*0.55)),float(y0+vy*(t.min()*0.45+t.max()*0.55))]},'ell':{'MA':float(MA),'ma':float(ma),'ang':float(ang)}}
json.dump(F,open('or__'+id+'.json','w')); T.dbg('or__'+id,im,F); print(F['points'],F['ell'])
