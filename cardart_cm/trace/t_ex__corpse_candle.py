# corpse_candle: the candle's top face (an ellipse), its two side edges (the silhouette, inside the ink), its foot on the
# dish, and the dish's upper face, so the hour marks can wrap the candle and the wick can stand in the top face
import json, os, numpy as np, trace as T
id='corpse_candle'; im=T.load(id)
cream=lambda im: (im[...,0]>200)&(im[...,1]>190)&(im[...,3]>200)
L,R=[],[]
for y in range(200,744,8):
    row=np.where(im[y,:,3]>128)[0]; L.append([int(row.min())+9,y]); R.append([int(row.max())-9,y])
# the top face: the cream region round the wick is only the melt pool, so the face is built from the measured side edges
# (its width) and the ink rim above and below the pool at the centre line (its height)
col=np.where(im[150:200,343,0]<60)[0]+150; y0,y1=int(col.min()),int(col.max()); cx=(L[0][0]+R[0][0])/2; rx=(R[0][0]-L[0][0])/2; cy=(y0+y1)/2; ry=(y1-y0)/2
top=[[round(cx+rx*np.cos(t),1),round(cy+ry*np.sin(t),1)] for t in np.linspace(0,2*np.pi,48,endpoint=False)]
pool=T.ellipse_of(T.region_e(im,(343,178),cream,erode=2))
print('rim rows',y0,y1)
dishc=lambda im: (im[...,0]>150)&(im[...,0]<215)&(im[...,3]>200)&((im[...,0]-im[...,2])>40)
dish=T.region_e(im,(150,800),dishc,erode=3)
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'top':top,'pool':pool,'dish':dish},'lines':{'left':L,'right':R},'points':{'wick':[343,165]}}
print('top x', min(p[0] for p in top), max(p[0] for p in top), 'y', min(p[1] for p in top), max(p[1] for p in top))
json.dump(F,open('ex__'+id+'.json','w')); T.dbg(id,im,F); os.replace(id+'_dbg.jpg','ex__'+id+'_dbg.jpg')
