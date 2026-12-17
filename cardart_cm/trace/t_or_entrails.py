# (reads or_fix/or_entrails_patched.png: t_or_fix.py's patched basin, kept under that name because t_or_fix.py writes
# or_fix/or_entrails.png, which this script overwrites with the mirrored basin; run this AFTER t_or_fix.py)
# the stone basin (or_entrails), third attempt: the library copy has a cloth draped over its right side, which read as a
# towel. The basin is drawn as an ellipse seen from the front, so its left half (left of the widest row's centre,
# x = 663, measured: row 400 runs 13..1313) is mirrored onto its right to give a basin with no cloth
# (or_fix/or_entrails.png; the blot on the left rim was already patched). Then: the liquid in its bowl (flood fill of the
# dark purple from a seed in the open liquid), the liquid's fitted ellipse, the outer rim's top chain (the basin's
# silhouette top), and the under edge (where it stands on the floor).
import json, numpy as np, cv2, trace as T
from PIL import Image
id='or_entrails'; src=np.array(Image.open('or_fix/or_entrails_patched.png').convert('RGBA'))
H,W=src.shape[:2]; ax=663
pad=80   # transparent margin all round: the mirrored basin fills its image edge to edge, and its halo was cut off square there
out=np.zeros((H+2*pad,2*ax+2*pad,4),np.uint8); out[pad:pad+H,pad:pad+ax]=src[:,:ax]; out[pad:pad+H,pad+ax:pad+2*ax]=src[:,:ax][:,::-1]
Image.fromarray(out).save('or_fix/'+id+'.png')
im=out.astype(int); a=(im[...,3]>128).astype(np.uint8); H,W=a.shape
dark=lambda im:(im[...,0]<90)&(im[...,1]<70)&(im[...,2]<110)&(im[...,2]>im[...,1])&(im[...,3]>128)
liq=T.region_e(im,[420+pad,470+pad],dark,erode=3)
ell=T.ellipse_of(liq,72)
under=[];top=[]
for x in range(0,W,12):
    col=np.where(a[:,x])[0]
    if len(col): under.append([x,int(col.max())]); top.append([x,int(col.min())])
F={'w':W,'h':H,'bands':[],'regions':{'liquid':liq,'ell':ell},'lines':{'under':under,'top':top},'points':{'axis':[ax+pad,0]}}
json.dump(F,open('or__'+id+'.json','w')); T.dbg('or__'+id,im,F); xs=[p[0] for p in liq]; ys=[p[1] for p in liq]; print(len(liq),min(xs),max(xs),min(ys),max(ys),W,H)
# the well's opening: everything inside the rim's inner ink line (the inner wall and the liquid). The rim is the light
# beige stone; the fill runs through anything that is not, from a seed in the liquid, and stops at the rim. Its fitted
# ellipse is the opening's edge (where a thing lying over the rim goes in)
rim=lambda im:~((im[...,0]>140)&(im[...,1]>135)&(im[...,3]>128))&(im[...,3]>128)
well=T.region_e(im,[660+pad,500+pad],rim,erode=4)
F['regions']['well']=well; F['regions']['well_ell']=T.ellipse_of(well,72)
json.dump(F,open('or__'+id+'.json','w')); T.dbg('or__'+id,im,F); xs=[p[0] for p in well]; ys=[p[1] for p in well]; print('well',min(xs),max(xs),min(ys),max(ys))
