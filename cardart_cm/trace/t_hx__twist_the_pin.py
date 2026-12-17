import json, numpy as np, cv2, trace as T
id='twist_the_pin'; im=T.load(id)
# the wax heart itself: the red body (the threads that trail off its left side are thin and are opened away)
body,_=T.body(im,45)
# the heads of the pins already in it (brass studs): for keeping new marks clear of them
b=cv2.GaussianBlur(im[...,:3].astype(np.uint8),(0,0),2).astype(int)
brass=((b[...,0]>170)&(b[...,1]>130)&(b[...,2]<110)&(im[...,3]>200)).astype(np.uint8)
n,lab,st,cen=cv2.connectedComponentsWithStats(brass,8); pins=[[round(float(cen[i][0]),1),round(float(cen[i][1]),1)] for i in range(1,n) if st[i,cv2.CC_STAT_AREA]>150]
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'body':body},'lines':{},'points':{f'pin{i}':p for i,p in enumerate(pins)}}
print(pins)
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
