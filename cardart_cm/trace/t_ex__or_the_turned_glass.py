# or_the_turned_glass: the two glass bulbs' inner outlines (rows of the see-through glass between the frame posts), the
# sand in each, the middle post's strip behind the glass, the top cap's top face, and the neck point. The card redraws
# the bulbs' contents (the glass is tipped and poured out), so it needs the bulbs exactly.
import json, os, numpy as np, trace as T
id='or_the_turned_glass'; im=T.load(id); a=im[...,3]
# the bulb's edge: everything inside a bulb has some alpha (glass, sand, post, highlight); between the bulb and the frame
# posts the cut-out is fully clear. So from the centre line walk out each row until the alpha drops to nothing.
def bulb(y0,y1,step=4):
    L,R=[],[]
    for y in range(y0,y1+1,step):
        x=331
        while x>90 and a[y,x]>4: x-=1
        xl=x
        x=331
        while x<570 and a[y,x]>4: x+=1
        if xl<=92 or x>=568: continue          # the row runs into a cap: not the bulb
        L.append([xl+2,y]); R.append([x-2,y])
    return L,R
uL,uR=bulb(150,534); up=uL+uR[::-1]
cx=float(np.mean([(l[0]+r[0])/2 for l,r in zip(uL,uR)]))
# the lower bulb's right side is broken by a dark smudge in the cut-out: the bulb is mirror-symmetric, so its right side
# is its traced left side mirrored about the upper bulb's measured centre line
lL,_=bulb(534,900); lo=lL+[[round(2*cx-p[0],1),p[1]] for p in lL[::-1]]
print('centre x',round(cx,1))
# the neck: the narrowest row of glass between the two bulbs
ws=[(int(np.ptp(np.where((a[y,90:566]>8)&(a[y,90:566]<160))[0])) if np.any((a[y,90:566]>8)&(a[y,90:566]<160)) else 999,y) for y in range(480,640)]
neck_y=min(ws)[1]
tan=lambda im: (im[...,0]>170)&(im[...,1]>150)&(im[...,3]>200)
sandU=T.region_e(im,(331,420),tan,erode=2)
# the middle post's strip: opaque brown pixels inside the upper bulb's rows, around x 370
cols=[x for x in range(340,400) if a[250,x]>200]; px0,px1=min(cols),max(cols)
post=[[px0,150],[px1,150],[px1,900],[px0,900]]
# the top cap's top face (an ellipse, ink rim above and below the face at the centre line)
col=np.where(im[0:120,331,0]<60)[0]
F={'w':im.shape[1],'h':im.shape[0],'bands':[],'regions':{'up':up,'lo':lo,'sandU':sandU,'post':post},'lines':{},'points':{'neck':[331,neck_y],'capC':[331,int(np.median(col))] if len(col) else [331,40]}}
print('neck',neck_y,'post',px0,px1,'cap rows',col[:10] if len(col) else None)
json.dump(F,open('ex__'+id+'.json','w')); T.dbg(id,im,F); os.replace(id+'_dbg.jpg','ex__'+id+'_dbg.jpg')
