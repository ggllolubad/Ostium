import json, numpy as np, cv2, trace as T
id='el_bright_margin'; im=T.load(id)
# the page: the cut-out's own silhouette
a=(im[...,3]>128).astype(np.uint8); cs,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea)
page=[[int(p[0][0]),int(p[0][1])] for p in cv2.approxPolyDP(c,3,True)]
# the initial's red box
red=lambda im:(im[...,0]>110)&(im[...,1]<60)&(im[...,2]<60)&(im[...,3]>200)
box=T.region_e(im,(150,300),red,erode=4)
# the vine: green pixels, its centre line row by row
g=(im[...,1]-im[...,0]>12)&(im[...,1]-im[...,2]>5)&(im[...,3]>200)&(im[...,1]<150)
vine=[]
for y in range(500,1060,20):
    xs=np.where(g[y,100:300])[0]
    if len(xs): vine.append([int(100+np.median(xs)),y])
# the text's left ends (the margin's inner edge): the first dark ink pixel right of the vine on each text row
dark=(im[...,0]+im[...,1]+im[...,2]<260)&(im[...,3]>200)
inner=[]
for y in range(540,1000,6):
    v=min(vine,key=lambda q:abs(q[1]-y))[0]
    xs=np.where(dark[y,v+25:v+200])[0]
    if len(xs): inner.append([int(v+25+xs[0]),y])
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'page':page,'box':box},'lines':{'vine':vine,'inner':inner}}
json.dump(F,open('el__'+id+'.json','w')); T.dbg('el__'+id,im,F)
print(len(vine), vine[0], vine[-1], len(inner), inner[:3], 'box', box[:4], 'page', page[:6])
