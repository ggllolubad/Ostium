import cv2,numpy as np,sys
S='/home/claude/ostium/art/process/shots/script/'; W='drowned rime foundry baths pits pyre spire fleet barrow silence coast hive sky mire garden'.split()
w,h=640,400; R=[]
for r in range(5): R.append(np.hstack([cv2.copyMakeBorder(cv2.resize(cv2.imread(S+n+'_first.jpg'),(w,h),interpolation=cv2.INTER_AREA),3,3,3,3,cv2.BORDER_CONSTANT) for n in W[r*3:r*3+3]]))
cv2.imwrite(sys.argv[1],np.vstack(R),[1,90])
