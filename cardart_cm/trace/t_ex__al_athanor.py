# al_athanor: the fire door's opening (the orange and the flat yellow flame in it, which the card paints over with a
# real fire), the top's flat face (an ellipse, where the flasks stand), and the floor line under its foot
import json, os, numpy as np, trace as T
id='al_athanor'; im=T.load(id); a=im[...,3]
hot=lambda im: (im[...,0]>200)&(im[...,1]>100)&(im[...,3]>200)
door=T.region(im,(345,880),hot)
# the top face: the copper-coloured region inside the dark ink ring at the top
cop=lambda im: (im[...,0]>150)&(im[...,0]<235)&(im[...,1]>90)&(im[...,3]>200)
topf=T.ellipse_of(T.region_e(im,(345,40),cop,erode=3))
# the foot: the lowest opaque row at each x
foot=[[x,int(np.where(a[:,x]>128)[0].max())] for x in range(10,690,20) if np.any(a[:,x]>128)]
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'door':door,'top':topf},'lines':{'foot':foot},'points':{}}
print('door', min(p[0] for p in door), max(p[0] for p in door), min(p[1] for p in door), max(p[1] for p in door))
print('top', min(p[0] for p in topf), max(p[0] for p in topf), min(p[1] for p in topf), max(p[1] for p in topf))
json.dump(F,open('ex__'+id+'.json','w')); T.dbg(id,im,F); os.replace(id+'_dbg.jpg','ex__'+id+'_dbg.jpg')
