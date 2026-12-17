import json, numpy as np, cv2, trace as T
id='blood_price'; im=T.load(id)
al=im[...,3]>128
# the jar's top edge (its mouth, seen side-on): the topmost row of the glass in each column, between its shoulders
top=[]
for x in range(150,640,10):
    rows=np.where(al[:,x])[0]
    if len(rows): top.append([x,int(rows.min())])
# keep the flat part only: drop the columns where the shoulder falls away at either end
ys=np.array([p[1] for p in top]); co=np.polyfit([p[0] for p in top[6:-6]],ys[6:-6],1); top=[p for p in top if abs(p[1]-np.polyval(co,p[0]))<12]
# the old blood lying in the bottom of the jar, and its surface (the region's upper chain)
imb=im.copy(); imb[...,:3]=cv2.GaussianBlur(im[...,:3].astype(np.uint8),(0,0),3)
dark=lambda im: (np.max(im[...,:3],axis=2)<80)&(im[...,2]>im[...,1]+4)&(im[...,3]>200)
blood=T.region_e(imb,(300,820),dark,erode=4)
# the paper label
pale=lambda im: (im[...,0]>170)&(im[...,0]-im[...,2]>30)&(im[...,3]>200)
label=T.region_e(imb,(200,600),pale,erode=3)
body,_=T.body(im,25)
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'blood':blood,'label':label,'body':body},'lines':{'top':top},'points':{}}
print('top',top[0],top[-1],len(top))
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
