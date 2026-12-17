import json, numpy as np, cv2, trace as T
id='sour_milk'; im=T.load(id)
imb=im.copy(); imb[...,:3]=cv2.GaussianBlur(im[...,:3].astype(np.uint8),(0,0),3)
# the sour milk lying in the bowl: the green face (the ladle's spoon and handle cut a notch in it)
green=lambda im: (im[...,1]>im[...,2]+30)&(abs(im[...,1]-im[...,0])<14)&(im[...,1]>105)&(im[...,3]>200)
pool=T.region_e(imb,(870,600),green,erode=4)
# its own ellipse (so the ladle's notch does not show): fitted to the part of its edge away from the ladle
poolE=T.ellipse_of([q for q in pool if not (480<q[0]<1500 and q[1]<300)])
# the bowl itself without the ladle's handle: the alpha opened wide enough to drop the thin handle
body,thin=T.body(im,60)
xs=[q[0] for q in body]; ys=[q[1] for q in body]
i=int(np.argmin(xs)); j=int(np.argmax(xs)); k=int(np.argmax(ys))
P={'rimL':body[i],'rimR':body[j],'foot':[float(np.mean([q[0] for q in body if q[1]>max(ys)-30])),max(ys)]}
print(P, 'poolE c', np.mean(poolE,axis=0))
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'pool':pool,'poolE':poolE,'body':body},'lines':{},'points':P}
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
