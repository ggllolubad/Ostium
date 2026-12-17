import json, numpy as np, trace as T
id='el_pressure'; im=T.load(id)
print(im[710,400], im[830,400], im[950,400], im[480,400])
wood=lambda im: ((im[...,0]-im[...,2])>18)&(im[...,3]>200)&(im[...,0]+im[...,1]+im[...,2]>150)
light=lambda im: (im[...,0]+im[...,1]+im[...,2]>450)&(im[...,3]>200)
platen=T.region_e(im,(400,705),wood,erode=6)
base=T.region_e(im,(400,950),wood,erode=6)
paper=T.region_e(im,(420,830),light,erode=3)
bar=T.region(im,(300,477),lambda im:(im[...,0]+im[...,1]+im[...,2]>140)&(im[...,3]>200)&((im[...,0]-im[...,2])>18))
def chain(poly, lower=True, x0=None, x1=None):
    # the lower (or upper) chain of a region: for each x column, the largest (smallest) y on its outline
    p=np.array(poly); xs=range(int(p[:,0].min())+4, int(p[:,0].max())-3, 8); out=[]
    import cv2
    m=np.zeros(im.shape[:2],np.uint8); cv2.fillPoly(m,[p.astype(np.int32)],1)
    for x in xs:
        ys=np.where(m[:,x])[0]
        if len(ys): out.append([int(x), int(ys.max() if lower else ys.min())])
    return out
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'platen':platen,'base':base,'paper':paper,'bar':bar},
   'lines':{'platenLow':chain(platen,True),'baseTop':chain(base,False),'baseLow':chain(base,True),'paperTop':chain(paper,False)}}
json.dump(F,open('el__'+id+'.json','w')); T.dbg('el__'+id,im,F)
for k,v in F['lines'].items(): print(k, v[0], v[len(v)//2], v[-1])
print('bar', min(q[0] for q in bar), max(q[0] for q in bar), min(q[1] for q in bar), max(q[1] for q in bar))
