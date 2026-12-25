#!/usr/bin/env python3
"""pz.py [-n frames_a_clip] [-s scale] [-p name,name] key ... : the game's own poses from the work tree's pictures, no import: tmp/pz_<key>.jpg"""
import sys,json,subprocess,os
import numpy as np
from PIL import Image,ImageDraw
A=sys.argv[1:];n='1';S=1.0;pk=None
while A[0][0]=='-':
    o,v=A[0],A[1];A=A[2:]
    if o=='-n':n=v
    if o=='-s':S=float(v)
    if o=='-p':pk=v.split(',')
R='/home/claude/ostium/';T='/home/claude/team/tmp/foefixA/'
j=f'/tmp/pz_{os.getpid()}.json'
r=subprocess.run(['/home/claude/godot/Godot_v4.3-stable_linux.x86_64','--headless','--path',T+'proj','--script',T+'proj/dump.gd','--',j]+A,capture_output=True,text=True,env={**os.environ,'FR':n})
D=json.load(open(j));os.remove(j)
def layer(k,l):
    p=R+f'assets/art/rigs_li/{k}/{l["name"]}';a=Image.open(p+'.webp').convert('RGBA');al=np.asarray(a).astype(np.float32)/255
    if os.path.exists(p+'_s.webp'):
        s=np.asarray(Image.open(p+'_s.webp').convert('RGB').resize(a.size)).astype(np.float32)/255
        m=s[...,2]*1.5+((s[...,0]-.5)*-1.2+(s[...,1]-.5)*-1.6)*.6;c=np.clip((al[...,:3]**2.2)*m[...,None],0,1)**(1/2.2);al=np.dstack([c,al[...,3]])
    a=Image.fromarray((al*255).astype(np.uint8),'RGBA');f=max(1,a.width/l['size'][0]/ (S*1.5));
    return a.resize((max(1,int(a.width/f)),max(1,int(a.height/f))),Image.LANCZOS) if f>1.3 else a
for k in A:
    d=json.load(open(R+f'data/rigs_li/{k}.json'));Q=D[k]['f'];L={l['name']:(l,layer(k,l)) for l in d['layers']};W,H=d['canvas'];pad=int(0.55*max(W,H)*.6);O=[]
    print(k,D[k]['set'],len(Q),'poses')
    for q in Q:
        if pk and not any(q['n'].startswith(p) for p in pk):continue
        out=Image.new('RGBA',(int((W+2*pad)*S),int((H+pad+40)*S)),(112,111,108,255));ImageDraw.Draw(out).line([(0,(d['ground']+pad)*S),(out.width,(d['ground']+pad)*S)],fill=(74,72,68,255),width=1)
        for nme in q['order']:
            if nme in q['hide']:continue
            l,i=L[nme];m=q['b'].get(l['bone'],[1,0,0,1,q['fx'],0]);sx=l['size'][0]/i.width;sy=l['size'][1]/i.height;x0,y0=l['pos'];a,b,c,e,tx,ty=m
            M=np.array([[S*a*sx,S*c*sy,S*(a*x0+c*y0+tx+pad)],[S*b*sx,S*e*sy,S*(b*x0+e*y0+ty+pad)],[0,0,1]])
            # only the part of the sheet the layer covers
            P=(M@np.array([[0,i.width,0,i.width],[0,0,i.height,i.height],[1,1,1,1]]))[:2];x1,y1=np.floor(P.min(1)).astype(int)-1;x2,y2=np.ceil(P.max(1)).astype(int)+1
            x1,y1=max(0,x1),max(0,y1);x2,y2=min(out.width,x2),min(out.height,y2)
            if x2<=x1 or y2<=y1:continue
            V=np.linalg.inv(M@np.eye(3));V=V@np.array([[1,0,x1],[0,1,y1],[0,0,1]]);out.alpha_composite(i.transform((int(x2-x1),int(y2-y1)),Image.AFFINE,V[:2].ravel(),Image.BILINEAR),(int(x1),int(y1)))
        t=np.asarray(out.convert('RGB')).astype(int);g=np.abs(t-np.array([112,111,108])).max(2)>20;gy=int((d['ground']+pad)*S);g[max(0,gy-1):gy+2]=False;ys,xs=np.where(g);b=(max(0,xs.min()-5),max(0,ys.min()-5),min(out.width,xs.max()+6),min(out.height,max(ys.max(),gy)+8));o=out.crop(b).convert('RGB');ImageDraw.Draw(o).text((4,3),q['n'],fill=(255,225,110));O.append(o)
    MW=2300;x=y=h=0;P=[]
    for o in O:
        if x+o.width>MW and x:x=0;y+=h+5;h=0
        P.append((o,x,y));x+=o.width+5;h=max(h,o.height)
    s=Image.new('RGB',(min(MW,max(p[1]+p[0].width for p in P)),y+h),(45,45,45))
    for o,a,b in P:s.paste(o,(a,b))
    s.save(T+f'pz_{k}.jpg',quality=88);print(T+f'pz_{k}.jpg',s.size)
