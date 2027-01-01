import cv2,sys,numpy as np
F=sys.argv[1]; out=sys.argv[2]; cap=cv2.VideoCapture(F); rows=[]
for s in sys.argv[3:]:
    fr,x0,y0,x1,y1,k=s.split(':'); row=[]
    for f in fr.split(','):
        cap.set(1,int(f)); im=cap.read()[1][int(y0):int(y1),int(x0):int(x1)]; im=cv2.resize(im,None,fx=float(k),fy=float(k),interpolation=cv2.INTER_CUBIC); cv2.putText(im,f,(4,16),0,.5,(0,255,255),1); row.append(im)
    rows.append(np.hstack(row))
w=max(r.shape[1] for r in rows); cv2.imwrite(out,np.vstack([np.pad(r,((0,4),(0,w-r.shape[1]),(0,0))) for r in rows]))
