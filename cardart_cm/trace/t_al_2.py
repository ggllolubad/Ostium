# traces for the Alchemist batch, second file (run alone; t_al_vessels.py holds the first set)
import json, sys, numpy as np, cv2, trace as T
def save(id, im, regions, lines=None):
    F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':regions,'lines':lines or {}}
    json.dump(F,open('al__'+id+'.json','w')); T.dbg('al__'+id,im,F)
    for k,v in regions.items():
        xs=[p[0] for p in v]; ys=[p[1] for p in v]; print(id,k,'x',min(xs),max(xs),'y',min(ys),max(ys))
def reg_any(im,seeds,pred,erode=3,ell=False):
    for sd in seeds:
        try:
            r=T.region_e(im,sd,pred,erode=erode); return T.ellipse_of(r) if ell else r
        except SystemExit: pass
    raise RuntimeError('no seed inside')
R=lambda im:im[...,0]; G=lambda im:im[...,1]; B=lambda im:im[...,2]; A=lambda im:im[...,3]
want=set(sys.argv[1:])
def on(id): return not want or id in want
# the long ladle (w_baths_ladle): what lies in its bowl, and its handle's centre line (knob end to the bowl)
id='w_baths_ladle'
if on(id):
    im=T.load(id); orange=lambda im:(R(im)>150)&(G(im)<140)&((R(im)-B(im))>80)&(A(im)>200)
    fill=reg_any(im,[(660,640),(640,620),(690,660)],orange,2,True)
    # the dark inside of the bowl round the fill: everything opaque within the bowl's blob that is not handle
    a=(A(im)>200).astype(np.uint8); k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61)); bowl=cv2.morphologyEx(a,cv2.MORPH_OPEN,k)
    cs,_=cv2.findContours(bowl,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE); c=max(cs,key=cv2.contourArea); bowlp=[[int(p[0][0]),int(p[0][1])] for p in cv2.approxPolyDP(c,2.0,True)]
    # handle centre line: columns of the opaque mask outside the bowl, mid of each row's run
    hm=a.copy(); hm[cv2.dilate(bowl,np.ones((9,9),np.uint8))>0]=0; pts=[]
    for y in range(20,560,20):
        xs=np.where(hm[y]>0)[0]
        if len(xs)>3: pts.append([float(xs.mean()),y])
    save(id,im,{'fill':fill,'bowl':bowlp},{'handle':pts})
    print('handle',pts[0],pts[-1])
# the foul basin: the green water lying in it
id='al_infect_the_wound'
if on(id):
    im=T.load(id); green=lambda im:((G(im)-R(im))>4)&((G(im)-B(im))>35)&(A(im)>200)
    save(id,im,{'water':reg_any(im,[(500,400),(400,420),(600,380),(450,350)],green,3)})
# the bucket (bw_k_bank_the_cold): the water in it
id='bw_k_bank_the_cold'
if on(id):
    im=T.load(id); blue=lambda im:((B(im)-R(im))>25)&(A(im)>200)
    save(id,im,{'water':reg_any(im,[(480,300),(400,280),(560,320),(500,260)],blue,3,True)})
# the brazier: its bed of coals
id='al_cauterize'
if on(id):
    im=T.load(id); print(id,[tuple(im[y,x]) for x,y in ((450,150),(300,120),(600,180))])
    coal=lambda im:(R(im)>G(im)+12)&(R(im)<140)&(B(im)<60)&(A(im)>200)
    save(id,im,{'coals':reg_any(im,[(450,150),(300,120),(600,180),(400,200),(500,120)],coal,2,True)})
# the mortar: the mash in its mouth
id='al_poultice'
if on(id):
    im=T.load(id); print(id,[tuple(im[y,x]) for x,y in ((250,330),(400,360),(750,330))])
    mash=lambda im:(np.max(im[...,:3],axis=2)<130)&(np.max(im[...,:3],axis=2)>40)&(A(im)>200)
    save(id,im,{'mash':reg_any(im,[(250,330),(400,360),(750,330),(300,350)],mash,2,True)})
