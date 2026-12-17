# Blood Debt: the Pactbound's near forearm as drawn on the card (rendered alone on flat grey by cards_ey/zz_probe),
# its real upper and lower edges at stations from elbow to wrist. Output trace/ey__debt_arm.json + overlay.
import json, numpy as np
from PIL import Image, ImageDraw
CM='/home/claude/cardart_cm'
im=np.asarray(Image.open(f'{CM}/out/ey/_full/zz_probe.png').convert('RGB')).astype(int)
mask=~((im[:,:,1]-np.maximum(im[:,:,0],im[:,:,2]))>50)
J=json.load(open(f'{CM}/ey_tmp/debt_arm.json')); E=np.array(J['E']); W=np.array(J['W'])
u=(W-E)/np.linalg.norm(W-E); n=np.array([u[1],-u[0]])   # n points up-ish (screen)
if n[1]>0: n=-n
L=np.linalg.norm(W-E); top=[]; bot=[]
for t in np.linspace(0.04,1.0,25):
    c=E+u*L*t
    def walk(d):
        gap=0; last=0
        for k in range(1,260):
            p=c+d*k; x,y=int(round(p[0])),int(round(p[1]))
            if not(0<=x<im.shape[1] and 0<=y<im.shape[0]): break
            if mask[y,x]: last=k; gap=0
            else:
                gap+=1
                if gap>3: break
        return last
    a=walk(n); b=walk(-n)
    top.append((c+n*a).tolist()); bot.append((c-n*b).tolist())
out={'E':E.tolist(),'W':W.tolist(),'top':top,'bot':bot}
json.dump(out,open(f'{CM}/trace/ey__debt_arm.json','w'))
o=Image.open(f'{CM}/out/ey/_full/zz_probe.png').convert('RGB'); d=ImageDraw.Draw(o)
d.line([tuple(p) for p in top],fill=(0,255,0),width=3); d.line([tuple(p) for p in bot],fill=(255,0,255),width=3)
o.save(f'{CM}/trace/ey__debt_arm_dbg.jpg',quality=85); print(len(top), top[0], bot[0], top[-1], bot[-1])
