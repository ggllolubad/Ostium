import json, numpy as np, cv2, trace as T
id='glint'; im=T.load(id)
# the two lenses: the see-through glass inside each rim (the right one has the void hole in it, so each lens is taken
# as the ellipse fitted to the glass's outer edge, where it meets the rim)
glass=lambda im: (im[...,3]>60)&(im[...,3]<250)|((im[...,3]>200)&(np.abs(im[...,0]-im[...,2])<26)&(im[...,0]>70)&(im[...,0]<150))
L=[]
for seed in ((200,300),(560,300)):
    r=T.region_e(im,seed,glass,erode=3); L.append(T.ellipse_of(r,48))
# the rivet that joins the two handles: the bright stud at the top of the V
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'lensL':L[0],'lensR':L[1]},'lines':{},'points':{'rivet':[546,76]}}
for k in ('lensL','lensR'):
    c=np.mean(F['regions'][k],axis=0); print(k,c.round(1), np.ptp(np.array(F['regions'][k]),axis=0))
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
