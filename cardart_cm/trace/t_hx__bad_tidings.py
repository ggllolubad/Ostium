import json, numpy as np, cv2, trace as T
from PIL import Image
id='bad_tidings'; im=np.array(Image.open('../party/cards/rd/hx_obj/bad_tidings.png').convert('RGBA')).astype(int)
a=(im[...,3]>128).astype(np.uint8)
# the sheet is a near-rectangle: its four corners from the outline's min-area box, snapped to the outline
cs,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea)
ap=cv2.approxPolyDP(c,0.02*cv2.arcLength(c,True),True).reshape(-1,2)
pts=ap.tolist(); s=np.array(pts)
tl=pts[int(np.argmin(s[:,0]+s[:,1]))]; br=pts[int(np.argmax(s[:,0]+s[:,1]))]; tr=pts[int(np.argmax(s[:,0]-s[:,1]))]; bl=pts[int(np.argmin(s[:,0]-s[:,1]))]
# the written lines: dark ink rows inside the sheet (y of each line's middle)
ink=(im[...,:3].max(axis=2)<90)&(a>0); rows=ink[:,150:750].sum(axis=1); lines=[]
y=0
while y<im.shape[0]:
    if rows[y]>40:
        y0=y
        while y<im.shape[0] and rows[y]>40: y+=1
        lines.append(int((y0+y)//2))
    y+=1
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'sheet':[tl,tr,br,bl]},'lines':{},'points':{'tl':tl,'tr':tr,'br':br,'bl':bl},'inkRows':lines}
print(F['points'],lines)
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
