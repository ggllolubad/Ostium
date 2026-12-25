"""sheet.py out.jpg cols width base_dir room..."""
import sys,cv2,numpy as np
o,c,w,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]; T=[]
for r in sys.argv[5:]:
    im=cv2.imread(f'{b}/{r}/floor.webp')
    h=round(w*im.shape[0]/im.shape[1]); im=cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA)
    H=round(w*.68); im=im[max(0,h-H):] if h>H else np.vstack([im,np.zeros((H-h,w,3),np.uint8)])
    cv2.putText(im,r,(8,24),0,.8,(0,0,0),4); cv2.putText(im,r,(8,24),0,.8,(255,255,255),2); T.append(im)
while len(T)%c: T.append(np.zeros_like(T[0]))
cv2.imwrite(o,np.vstack([np.hstack(T[i:i+c]) for i in range(0,len(T),c)]),[1,88])
