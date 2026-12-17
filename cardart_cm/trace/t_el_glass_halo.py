import json, numpy as np, trace as T
id='el_glass_halo'; im=T.load(id)
print(im[300,300], im[600,300], im[200,250])
glass=T.region_e(im,(300,320),lambda im:(im[...,3]>200)&(im[...,0]-im[...,2]<45)&(im[...,0]+im[...,1]+im[...,2]<400),erode=3)
body,lines=T.body(im,k=61)
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'glass':glass,'glassE':T.ellipse_of(glass),'body':body},'lines':{('handle%d'%i):L for i,L in enumerate(lines)}}
json.dump(F,open('el__'+id+'.json','w')); T.dbg('el__'+id,im,F); print({k:(v[0],v[-1]) for k,v in F['lines'].items()})
