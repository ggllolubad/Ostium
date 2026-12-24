import sys,cv2,numpy as np
# raw.py out room...: the floors as they are, stage part, 3 a row
o,*R=sys.argv[1:]; T=[]
for r in R:
    im=cv2.imread(f'/home/claude/ostium/assets/art/spoils/{r}/floor.webp'); h,w=im.shape[:2]; top=h*2800//w-1250 if 0 else round(h/(w/2800))-1125; k=w/2800
    st=im[int(top*k):int((top+1000)*k),int(400*k):int(2000*k)]; st=cv2.resize(st,(800,500),interpolation=cv2.INTER_AREA); cv2.putText(st,r,(8,24),0,.8,(255,255,255),2); T.append(st)
while len(T)%3: T.append(np.zeros_like(T[0]))
cv2.imwrite(o,np.vstack([np.hstack(T[i:i+3]) for i in range(0,len(T),3)]),[1,88])
