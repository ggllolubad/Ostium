#!/usr/bin/env python3
"""inksdf runner.  run.py <file.cpp> [names|all] [--ss 2] [--size 384] [--mode 0|1] [--out dir] [--sheet x.jpg] [--jobs n]
Builds tools/art/inksdf/<file.cpp> (only when it or ink.h is newer), draws the named pictures and writes <out>/<name>.png."""
import sys,os,subprocess,argparse,struct
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageDraw
H=os.path.dirname(os.path.abspath(__file__))
def build(src):
    b=os.environ.get('INKSDF_BIN','/tmp/inksdf');os.makedirs(b,exist_ok=True);s=os.path.join(H,src);e=os.path.join(b,src.replace('.cpp',''))
    deps=[s]+[os.path.join(H,f) for f in os.listdir(H) if f.endswith('.h')]
    if not os.path.exists(e) or os.path.getmtime(e)<max(map(os.path.getmtime,deps)):
        subprocess.check_call(['g++','-O3','-march=native','-ffast-math','-std=c++17','-o',e,s])
    return e
def soften(i):
    """one ray a pixel leaves steps on the lines: a breath of blur, half a pixel wide"""
    import numpy as np,cv2;a=np.asarray(i).astype(np.float32)/255;q=a.copy();q[...,:3]*=a[...,3:];q=cv2.GaussianBlur(q,(0,0),.62);q[...,:3]/=np.maximum(q[...,3:],1e-4);return Image.fromarray((np.clip(q,0,1)*255+.5).astype(np.uint8),'RGBA')
def worn(i,at=(.36,.42),r=.62,dark=.42,sat=.80,dirt=.30,seed=3,gain=1.0):
    """the last hand over a still picture: the light stays round `at` (parts of the frame) and lets the rest go into the dark, colours lose their shop freshness, dirt lies in clouds and specks"""
    import numpy as np,cv2;a=np.asarray(i.convert('RGBA')).astype(np.float32)/255;H_,W=a.shape[:2];g=np.random.default_rng(seed);n=np.zeros((H_,W),np.float32)
    for k,w in((6,.34),(16,.28),(44,.22),(130,.16)): n+=w*cv2.resize(g.random((int(k*H_/W)+3,k+3),dtype=np.float32),(W,H_),interpolation=cv2.INTER_CUBIC)
    Y,X=np.mgrid[0:H_,0:W].astype(np.float32);d=np.hypot((X/W-at[0]),(Y/H_-at[1])*H_/W)/r;c=a[...,:3];l=c@np.float32([.3,.55,.15])
    c=l[...,None]+(c-l[...,None])*sat;c=c*(1-dirt*np.clip((n-.40)*3.2,0,1))[...,None];c=c*(gain*(1-(1-dark)*np.clip(d,0,1.25)**1.6*.8))[...,None];l=c@np.float32([.3,.55,.15]);t=np.clip(1-l/.30,0,1)[...,None]
    c=c*(1-.22*t)+l[...,None]*t*np.float32([.80,.95,1.30])*.16;return Image.fromarray((np.clip(np.dstack([c,a[...,3:]]),0,1)*255+.5).astype(np.uint8),'RGBA')
def load(p):
    d=open(p,'rb').read();w,h=struct.unpack('ii',d[:8]);return Image.frombytes('RGBA',(w,h),d[8:])
if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('src');a.add_argument('names',nargs='*');a.add_argument('--ss',type=int,default=2);a.add_argument('--size',default='384');a.add_argument('--mode',type=int,default=0);a.add_argument('--out',default='/tmp/inksdf/out');a.add_argument('--sheet');a.add_argument('--jobs',type=int,default=1);a.add_argument('--bg',default='112,100,84');a.add_argument('--cell',type=int,default=300)
    o=a.parse_args();e=build(o.src);os.makedirs(o.out,exist_ok=True);al=subprocess.check_output([e,'list'],text=True).split()
    names=al if not o.names or o.names==['all'] else [n for n in al if any(n==k or (k.endswith('*') and n.startswith(k[:-1])) for k in o.names)]
    def go(n):
        r=os.path.join(o.out,n+'.raw');subprocess.check_call([e,n,r,*(o.size.split('x')+[o.size.split('x')[0]])[:2],str(o.ss),str(o.mode)])
        if os.path.exists(r): load(r).save(os.path.join(o.out,n+'.png'),optimize=True);os.remove(r)
    with ThreadPoolExecutor(o.jobs) as x: list(x.map(go,names))
    if o.sheet:
        c=o.cell;k=min(len(names),1500//c);r=(len(names)+k-1)//k;S=Image.new('RGB',(k*c,r*(c+46)),tuple(map(int,o.bg.split(','))));d=ImageDraw.Draw(S)
        for i,n in enumerate(names):
            p=os.path.join(o.out,n+'.png')
            if not os.path.exists(p): continue
            m=Image.open(p);x,y=i%k*c,i//k*(c+46);t=m.resize((c,int(c*m.height/m.width)),Image.LANCZOS);S.paste(t,(x,y),t)
            z=x+6
            for q in (22,28,36): u=m.resize((q,int(q*m.height/m.width)),Image.LANCZOS);S.paste(u,(z,y+c+4),u);z+=q+8
            d.text((z+4,y+c+12),n,fill=(255,240,200))
        S.save(o.sheet,quality=92)
