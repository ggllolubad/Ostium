# traces for the Alchemist batch: the mouths, rims and fills of the vessels his cards pour from, throw or fill
import json, numpy as np, cv2, trace as T
def save(id, im, regions, lines=None):
    F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':regions,'lines':lines or {}}
    # written under al__<id>: other batches trace the same cut-outs under <id>.json, with their own region names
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
blue=lambda im:((B(im)-R(im))>25)&(A(im)>200)
# the ladle: the brine lying in its bowl
id='al_brine_splash'; im=T.load(id); save(id,im,{'water':T.ellipse_of(T.region_e(im,(110,775),blue,erode=3))})
# the brine jar: its open mouth (the brine in it)
id='fl_brinejar'; im=T.load(id); save(id,im,{'mouth':T.ellipse_of(T.region_e(im,(520,70),blue,erode=3))})
# the posnet: the pitch lying in it
id='al_brew'; im=T.load(id); pitch=lambda im:((R(im)-B(im))>40)&(R(im)<150)&(G(im)<75)&(A(im)>200)
save(id,im,{'pitch':reg_any(im,[(450,120),(300,140),(600,140),(500,150),(350,110)],pitch,3,True)})
# the funnel: the inside of its bowl seen through its mouth
id='al_refill'; im=T.load(id); dark=lambda im:(np.max(im[...,:3],axis=2)<118)&(np.max(im[...,:3],axis=2)>30)&(A(im)>200)
save(id,im,{'mouth':reg_any(im,[(400,100),(300,90),(500,110),(450,130)],dark,4)})
# the linen basket: the heap of linen
id='al_clean_linen'; im=T.load(id); cream=lambda im:(np.min(im[...,:3],axis=2)>150)&((R(im)-B(im))<60)&(A(im)>200)
save(id,im,{'linen':reg_any(im,[(250,420),(520,400),(300,440),(450,420)],cream,3)})
# the fire pot: its mouth
id='fl_firepot'; im=T.load(id); orange=lambda im:(R(im)>150)&(B(im)<150)&((R(im)-B(im))>60)&(A(im)>200)
save(id,im,{'mouth':reg_any(im,[(430,250),(520,250),(380,255),(450,240)],orange,3,True)})
# the drinking horn: its mouth
id='fl_rage'; im=T.load(id); green=lambda im:((G(im)-R(im))>12)&(A(im)>200)
save(id,im,{'mouth':reg_any(im,[(200,150),(180,140),(230,160),(160,150)],green,3,True)})
# the hourglass: its two glass bulbs. The cut-out paints the glass see-through (alpha about 50, dithered) with the far
# post and the sand opaque inside it, so each bulb's outline is taken row by row: the leftmost and rightmost see-through
# pixel between the two plates, smoothed; the bulbs are split at the narrowest row (the neck)
id='fl_haste'; im=T.load(id); a=A(im); gl=((a>15)&(a<140))
rows=[]
for y in range(150,1000,4):
    xs=np.where(gl[y,90:575])[0]
    if len(xs)>12: rows.append([y,90+int(np.percentile(xs,1)),90+int(np.percentile(xs,99))])
rows=np.array(rows); wid=rows[:,2]-rows[:,1]; mid=np.where((rows[:,0]>450)&(rows[:,0]<720))[0]; ineck=mid[np.argmin(wid[mid])]; print('haste: rows',rows[0,0],rows[-1,0],'neck y',rows[ineck,0],'w',wid[ineck])
def outline(rr):
    k=5; L=np.convolve(np.pad(rr[:,1].astype(float),k//2,mode='edge'),np.ones(k)/k,'valid'); Rr=np.convolve(np.pad(rr[:,2].astype(float),k//2,mode='edge'),np.ones(k)/k,'valid')
    return [[round(float(L[i]),1),int(rr[i,0])] for i in range(len(rr))]+[[round(float(Rr[i]),1),int(rr[i,0])] for i in range(len(rr)-1,-1,-1)]
# the sand in the upper bulb hides the lower part of its glass wall, so below the sand line the upper bulb's wall is
# taken from the lower bulb's (the same blown shape, mirrored about the neck); above it, from its own pixels
yn=int(rows[ineck,0]); bot=rows[ineck:]; top=rows[:ineck+1].copy()
for i in range(len(top)):
    y=int(top[i,0]); j=np.argmin(np.abs(bot[:,0]-(2*yn-y)))
    if y>400 and abs(int(bot[j,0])-(2*yn-y))<=4: top[i,1]=bot[j,1]; top[i,2]=bot[j,2]
reg={'bulb_top':outline(top),'bulb_bot':outline(bot)}
sand=lambda im:(R(im)>150)&((R(im)-B(im))>45)&(A(im)>200)
for nm,sds in (('sand_top',[(330,430),(250,440),(400,440),(300,460)]),('sand_bot',[(330,960),(250,950),(400,950),(300,930)])):
    try: reg[nm]=reg_any(im,sds,sand,2)
    except RuntimeError as e: print('haste',nm,e)
save(id,im,reg)
# the wide bowl: what lies in it
id='du_drain_the_bowl'; im=T.load(id); print(id,[tuple(im[y,x]) for x,y in ((1150,200),(900,180),(1400,220))])
cream2=lambda im:(np.min(im[...,:3],axis=2)>120)&((R(im)-B(im))<70)&((R(im)-B(im))>35)&(A(im)>200)
save(id,im,{'fill':reg_any(im,[(1150,200),(900,180),(1400,220),(1000,220)],cream2,3,True)})
# the tankard: its body below the lid (for the open mouth once the lid is thrown back) is measured by eye from the grid
# the ewer: nothing to fill; its spout tip is the cut-out's leftmost point (meta.left)
# the crucible: what lies in its mouth
id='al_base_to_gold'; im=T.load(id); cr3=lambda im:(np.min(im[...,:3],axis=2)>125)&((R(im)-B(im))<80)&((R(im)-B(im))>30)&(A(im)>200)
save(id,im,{'mouth':reg_any(im,[(350,90),(200,80),(500,100),(300,110),(420,70)],cr3,1,True)})
