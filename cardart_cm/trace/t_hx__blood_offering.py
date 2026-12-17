import json, numpy as np, cv2, trace as T
id='blood_offering'; im=T.load(id)
a=im[...,3]>128
imb=im.copy(); imb[...,:3]=cv2.GaussianBlur(im[...,:3].astype(np.uint8),(0,0),3)
# the blood filling the cup: dark red, inside the rim
red=lambda im: (im[...,0]>im[...,1]+40)&(im[...,0]>60)&(im[...,3]>200)
blood=T.region_e(imb,(360,60),red,erode=3)
m=red(imb).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,41)))
cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea)
bloodE=T.ellipse_of([[int(p[0][0]),int(p[0][1])] for p in c])   # the surface only: the runs down the cup opened away
# the foot's underside: the lowest opaque pixel in each column across the foot
foot=[]
for x in range(30,700,8):
    r=np.where(a[:,x])[0]
    if len(r) and r.max()>900: foot.append([x,int(r.max())])
# the rim: the topmost opaque pixel in each column across the cup
rim=[]
for x in range(10,715,8):
    r=np.where(a[:,x])[0]
    if len(r) and r.min()<160: rim.append([x,int(r.min())])
body,thin=T.body(im,45)
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'blood':blood,'bloodE':bloodE,'body':body},'lines':{'foot':foot,'rim':rim},'points':{'footL':foot[0],'footR':foot[-1]}}
print('blood c',np.mean(blood,axis=0).round(1),'foot',foot[0],foot[-1],'rim',rim[0],rim[-1])
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
