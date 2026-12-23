#!/usr/bin/env python3
"""The hidden cache into the game: renders cache.cpp's five parts and writes assets/art/cache/*.webp with anchors.json.
  cache_install.py [--draft]   (full size through the queue)"""
import os,sys,json,subprocess,numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(__file__));import run
D='--draft' in sys.argv;q=.5 if D else 1;R=os.path.join(run.H,'..','..','..');OUT=os.environ.get('CACHE_OUT') or os.path.join(R,'assets/art/cache');T=os.environ.get('INKSDF_BIN','/tmp/inksdf');os.makedirs(OUT,exist_ok=True);e=run.build('cache.cpp');A={}
for k in ('back','closed','open','front','bar'):
    w,h=(3800,3200) if k=='bar' else (2400,1800);r=os.path.join(T,'cache_%s.raw'%k);env=dict(os.environ,CACHE=k)
    if k=='closed': env['ANCHORS']=os.path.join(T,'c.json')
    subprocess.check_call([e,'cache',r,*(str(int(v*(1 if k=='bar' and not D else q))) for v in(w,h)),'1','0'],env=env);i=run.soften(run.load(r));os.remove(r)
    if D: i=i.resize((w,h),Image.LANCZOS)
    i.save(os.path.join(OUT,k+'.webp'),quality=92,method=5);print(k)
    if k in('closed','open'): b=i.getchannel('A').point(lambda v:255 if v>150 else 0).getbbox();A['bbox_'+k]=list(b)
A.update(json.load(open(os.path.join(T,'c.json'))));A['fulcrum']=A['seam'];A['frame']=[2400,1800];A['bar_frame']=[-1400,0,3800,3200];json.dump(A,open(os.path.join(OUT,'anchors.json'),'w'),indent=1)
