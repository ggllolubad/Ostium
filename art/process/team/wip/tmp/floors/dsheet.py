import sys,cv2,numpy as np
T=[]
for r in sys.argv[2:]:
    im=cv2.imread(f'dr/{r}/floor.webp'); H,W=im.shape[:2]; k=W/2400; top=H-1250*k; im=im[int(top+125*k):int(top+1125*k),int(400*k):int(2000*k)]; T.append(cv2.resize(im,(1000,625),interpolation=cv2.INTER_AREA))
if len(T)%2: T.append(T[0]*0)
cv2.imwrite(sys.argv[1],np.vstack([np.hstack(T[i:i+2]) for i in range(0,len(T),2)]),[1,88])
