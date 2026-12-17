import json, numpy as np, cv2, trace as T
id='ring_the_bell'; im=T.load(id)
b=cv2.GaussianBlur(im[...,:3].astype(np.uint8),(0,0),2.5).astype(int); lum=b.mean(axis=2); al=im[...,3]>128
# the bell's mouth: the dark inside seen from below. Its far edge is where the lit band of the lip gives way to the dark
# (read down each column from the lip's band); its near edge is the bell's own lower outline, less the ink line.
far=[]; near=[]
for x in range(60,800,12):
    col=lum[940:1150,x]; lit=np.where(col>70)[0]
    if not len(lit): continue
    y0=940+lit.max()   # the last lit row: below it the mouth is dark
    rows=np.where(al[:,x])[0]
    if y0<1090: far.append([x,int(y0)+3]); near.append([x,int(rows.max())-9])
mouth=far+near[::-1]
mouthE=T.ellipse_of(mouth,64)
ys,xs=np.where(al); top=[int(xs[ys<70].mean()),46]
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'mouth':mouth,'mouthE':mouthE},'lines':{},'points':{'ring':top}}
print('ring',top,'far',far[0],far[len(far)//2],far[-1],'near',near[len(near)//2])
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
