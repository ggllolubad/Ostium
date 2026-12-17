import json, numpy as np, cv2, trace as T
id='pass_it_on'; im=T.load(id)
# the dark pool lying in the funnel's mouth
dark=lambda im: (np.max(im[...,:3],axis=2)<60)&(im[...,2]>im[...,1]+3)&(im[...,3]>200)
imb=im.copy(); imb[...,:3]=cv2.GaussianBlur(im[...,:3].astype(np.uint8),(0,0),3)
pool=T.region_e(imb,(450,160),dark,erode=4)
poolE=T.ellipse_of(pool)
# the spout: the thin part below the cone; its centre line, upper end to lower end (the tip)
body,_=T.body(im,90)
al=im[...,3]>128; spout=[]
for y in range(740,im.shape[0]-6,12):
    row=np.where(al[y])[0]
    if len(row): spout.append([round(float(row.mean()),1),int(y)])
# the rim's leftmost point (where a hand can take hold of it) and the hook on the right
a=im[...,3]>128; ys,xs=np.where(a); i=xs.argmin(); rimL=[int(xs[i]),int(ys[np.where(xs==xs[i])[0]].mean())]
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'pool':pool,'poolE':poolE,'body':body},'lines':{'spout':spout},'points':{'rimL':rimL,'tip':spout[-1]}}
print('spout',spout[0],spout[-1],'rimL',rimL)
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
