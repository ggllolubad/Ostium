import sys,json,cv2,numpy as np
A='/home/claude/ostium/assets/art/spoils/'; o=sys.argv[1]; T=[]
for r in sys.argv[2:]:
    im=cv2.imread(A+r+'/floor.webp'); H,W=im.shape[:2]; k=W/2400; top=H-1250*k; im=im[int(top+125*k):int(top+1125*k),int(400*k):int(2000*k)]     # the stage itself
    im=cv2.resize(im,(620,388),interpolation=cv2.INTER_AREA); cv2.putText(im,r,(8,22),0,.7,(0,0,0),4); cv2.putText(im,r,(8,22),0,.7,(255,255,255),1); T.append(im)
while len(T)%3: T.append(T[0]*0)
cv2.imwrite(o,np.vstack([np.hstack(T[i:i+3]) for i in range(0,len(T),3)]),[1,88])
