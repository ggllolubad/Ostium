#!/usr/bin/env python3
"""The wayside shrine into the game: renders shrine.cpp three times (as it stands, bled on, looked back from), cuts the
layers the screen fades in from what changed, and writes them with anchors.json to assets/art/shrine.
  shrine_install.py [--draft]   (full size takes some minutes: run it through the queue)"""
import os,sys,json,subprocess,numpy as np,cv2
from PIL import Image
sys.path.insert(0,os.path.dirname(__file__));import run
D='--draft' in sys.argv;W,H=(1200,900) if D else (2400,1800);ss='1' if D else '2'   # four rays a pixel, no steps on the pen lines (a draft: one, softened)
R=os.path.join(run.H,'..','..','..');OUT=os.environ.get('SHRINE_OUT') or os.path.join(R,'assets/art/shrine');T=os.environ.get('INKSDF_BIN','/tmp/inksdf');os.makedirs(OUT,exist_ok=True)
BOX=(.06,.56,.50,.96);e=run.build('shrine.cpp');im={}
for k in ('base','blood','eyes'):
    r=os.path.join(T,'shrine_%s.raw'%k);env=dict(os.environ,SHRINE=k);
    if k=='base': env['ANCHORS']=os.path.join(T,'a.json')
    else: env['SCBOX']='%f %f %f %f'%BOX   # blood and eyes change nothing but the font
    subprocess.check_call([e,'shrine',r,str(W),str(H),ss,'0'],env=env);im[k]=np.asarray((run.soften if D else (lambda i:i))(run.load(r)).resize((2400,1800),Image.LANCZOS)).astype(np.float32)/255;os.remove(r)
A=json.load(open(os.path.join(T,'a.json')));b=im['base']
A['frame']=[2400,1800];wx,wy=A['water'];rx=abs(A.pop('water_e')[0]-wx)*1.06;A['water_r']=[rx,rx*.42];ys,xs=np.where(b[...,3]>.6);A['bbox']=[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())]
old=json.load(open(os.path.join(R,'assets/art/shrine/anchors.json')));A['sprites']=old['sprites']
Y,X=np.mgrid[0:1800,0:2400];inw=((X-wx)/(rx*1.12))**2+((Y-wy)/(rx*.52))**2<1
def diff(k):
    d=np.abs(im[k][...,:3]-b[...,:3]).max(2)*np.minimum(im[k][...,3],b[...,3]);d[:int(1800*BOX[1])+18]=0;d[int(1800*BOX[3])-18:]=0;d[:,:int(2400*BOX[0])+18]=0;d[:,int(2400*BOX[2])-18:]=0;return np.clip(cv2.GaussianBlur((d>.02).astype(np.float32),(0,0),1.1)*1.6-.2,0,1)
def save(n,rgb,a): Image.fromarray((np.clip(np.dstack([rgb,a]),0,1)*255+.5).astype(np.uint8),'RGBA').save(os.path.join(OUT,n+'.webp'),quality=92,method=5);print(n)
z=np.zeros((1800,2400),np.float32);bl=diff('blood')
save('shrine',b[...,:3],b[...,3]);save('water_red',im['blood'][...,:3],bl*inw);save('spike_red',im['blood'][...,:3],bl*~inw);save('water',b[...,:3],bl*inw);save('eyes',im['eyes'][...,:3],diff('eyes')*inw)
for n in ('back','font','front'): save(n,np.zeros((1800,2400,3),np.float32),z)   # kept for the screen's stack: all of it now stands in one picture
json.dump(A,open(os.path.join(OUT,'anchors.json'),'w'),indent=1)
