import sys,numpy as np,os
from PIL import Image,ImageDraw
import cv2
R='/home/claude/ostium/assets/art/rigs_li/';I=[]
for k in sys.argv[2:]:
    a=Image.open(f'base/{k}.webp').convert('RGBA');b=Image.open(R+k+'/full.webp').convert('RGBA')
    if a.size!=b.size: print(k,'SIZE',a.size,b.size);continue
    g=lambda i:np.asarray(Image.alpha_composite(Image.new('RGBA',i.size,'#96948e'),i).convert('RGB')).astype(int)
    A,B=g(a),g(b);d=(np.abs(A-B).max(2)>60).astype('uint8');d=cv2.morphologyEx(d,cv2.MORPH_OPEN,np.ones((2,2)));d=cv2.dilate(d,np.ones((9,9)))
    n,l,s,c=cv2.connectedComponentsWithStats(d);im=Image.fromarray(B.astype('uint8'));D=ImageDraw.Draw(im);t=[]
    for x,y,w,h,ar in s[1:]:
        if ar>150: D.rectangle((x,y,x+w,y+h),outline='red',width=2);t.append((int(x),int(y),int(w),int(h)))
    print(k,a.size,len(t),t[:8]);I.append(im)
c=600;n=3;r=-(-len(I)//n);S=Image.new('RGB',(n*c,r*c),'#222')
for i,im in enumerate(I): im.thumbnail((c,c));S.paste(im,(i%n*c,i//n*c))
S.save(sys.argv[1],quality=85)
