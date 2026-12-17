import json, numpy as np, cv2, trace as T
from PIL import Image
id='dirge'; im=np.array(Image.open('../party/cards/rd/hx_obj/dirge.png').convert('RGBA')).astype(int)
a=im[...,3]>128
# the wooden base: brown pixels low in the image
brown=lambda im: (im[...,0]>90)&(im[...,0]-im[...,2]>35)&(im[...,1]>50)&(im[...,3]>200)
base=T.region_e(im,(500,1050),brown,erode=3)
bys=np.array(base)
# the top of each pipe: the topmost opaque pixel per column, then its local peaks (the pipe ends)
top=np.array([np.where(a[:,x])[0].min() if a[:,x].any() else 9999 for x in range(im.shape[1])])
peaks=[]
for x in range(20,im.shape[1]-20):
    if top[x]<900 and top[x]==top[x-20:x+21].min() and (not peaks or x-peaks[-1][0]>40): peaks.append([int(x),int(top[x])])
# the pipes' mouths: the dark cut-outs low on each pipe, where the sound comes out
dk=((im[...,:3].max(axis=2)<60)&a).astype(np.uint8); dk=cv2.morphologyEx(dk,cv2.MORPH_OPEN,np.ones((9,9),np.uint8)); n,lab,st,cen=cv2.connectedComponentsWithStats(dk,8)
found=sorted([[float(cen[i][0]),float(cen[i][1])] for i in range(1,n) if 650<cen[i][1]<860 and st[i,cv2.CC_STAT_WIDTH]<90])
# two of the seven touch the pipes' outlines and are lost to the opening: they sit on the same straight row, at the same
# spacing, so they are taken from the line through the five that were found
fx=np.array([p[0] for p in found]); fy=np.array([p[1] for p in found]); co=np.polyfit(fx,fy,1); dx=np.median(np.diff(fx)[np.diff(fx)<130])
xs=[fx[0]+k*dx for k in range(7)]; mouths=[]
for x in xs:
    near=[p for p in found if abs(p[0]-x)<30]
    mouths.append([round(near[0][0],1),round(near[0][1],1)] if near else [round(float(x),1),round(float(np.polyval(co,x)),1)])
F={'mouths':mouths,'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'base':base},'lines':{},'points':{'baseTL':[int(bys[:,0].min()),int(bys[:,1].min())]},'pipeTops':peaks}
print(mouths, peaks, bys.min(0), bys.max(0))
json.dump(F,open('hx__'+id+'.json','w')); T.dbg('hx__'+id,im,F)
