#!/usr/bin/env python3
"""Render at full size and put into assets/art.  install.py icons|marks|scenes [names...]"""
import sys,os,shutil,subprocess
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import run
A=os.path.join(run.H,'..','..','..','assets','art');T=os.environ.get('INKSDF_OUT','/tmp/inksdf/fin');what=sys.argv[1];names=sys.argv[2:]
SC={'field_camp':('camp','1500x750','ui/vignettes/field_camp.png'),'crypt_offer':('crypt','1280x800','ui/vignettes/crypt_offer.png'),'ground':('ground','2880x1800','stage/ground.webp'),'table':('table','4320x2232','map/table.webp'),'desk':('table','4320x2700','ui/album/desk.webp'),'closed':('book','340x424','ui/album/closed.png')}
GRADE={'table':dict(at=(.24,.40),r=.80,dark=.42,sat=.66,dirt=.34,gain=.82),'desk':dict(at=(.24,.30),r=.85,dark=.42,sat=.66,dirt=.34,gain=.86),'ground':dict(at=(.40,.80),r=1.1,dark=.6,sat=.9,dirt=.30)}   # the last hand: run.worn
def r(*a): subprocess.check_call([sys.executable,os.path.join(run.H,'run.py'),*a])
if what in('icons','marks'):
    m=what=='marks'
    for f in ['nodes'] if m else ['gear_w','gear_a','gear_t','flasks','status','nodes','misc']:
        al=subprocess.check_output([run.build(f+'.cpp'),'list'],text=True).split();ns=[n for n in al if not names or n in names]
        if not ns: continue
        r(f+'.cpp',*ns,'--ss','2' if m else '3','--size','640' if m else '384','--mode','1' if m else '0','--out',T)
        for n in ns:
            if not m and n in('n_unknown','n_pennant'): continue
            shutil.move(os.path.join(T,n+'.png'),os.path.join(A,'map/ink_%s.png'%n[2:] if m else 'icons/%s.png'%n))
else:
    for n in names or SC:
        c,sz,o=SC[n];big=o.endswith('webp');w,h=map(int,sz.split('x'))   # the wide ones: one ray a pixel, softened
        r(c+'.cpp',n,'--size',sz,'--ss','1' if big else '3' if n=='closed' else '2','--out',T);i=Image.open(os.path.join(T,n+'.png'))
        if big: i=run.soften(i)
        if n in GRADE: i=run.worn(i,**GRADE[n])
        if n not in('closed',): i=i.convert('RGB')
        i.save(os.path.join(A,o),**(dict(quality=90,method=5) if o.endswith('webp') else dict(optimize=True)))
