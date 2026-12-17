import json, numpy as np, cv2, trace as T
id='hags_finger'; im=T.load(id)
a=im[...,3]>128
# the finger and its string are one thin thing: its centre line, top (the string's cut end) to bottom (the nail's tip),
# and its width at each height
cl=[]; wd=[]
for y in range(4,im.shape[0]-2,10):
    row=np.where(a[y])[0]
    if len(row): cl.append([round(float(row.mean()),1),int(y)]); wd.append(int(row.max()-row.min()))
# where the string ends and the finger begins: the first height where it is wider than a string
fy=next(c[1] for c,w in zip(cl,wd) if w>30)
# the red binding: red pixels
red=(im[...,0]>130)&(im[...,1]<80)&(im[...,2]<80)&a
ys,xs=np.where(red); bind=[round(float(xs.mean()),1),round(float(ys.mean()),1)] if len(ys) else None
# the nail: the pale end
pale=(im[...,0]>190)&(im[...,1]>170)&(im[...,2]>110)&a
ys2,xs2=np.where(pale&(np.arange(im.shape[0])[:,None]>700)); nail=[round(float(xs2.mean()),1),round(float(ys2.min()),1)]
print('top',cl[0],'fingerTop',fy,'bind',bind,'nailTop',nail,'tip',cl[-1],'widths',wd[::8])
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{},'lines':{'centre':cl},'points':{'top':cl[0],'fingerTop':[next(c[0] for c in cl if c[1]>=fy),fy],'bind':bind,'nail':nail,'tip':cl[-1]}}
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
