#!/bin/bash
# a small test copy of the game: only some figures, no card pictures
cd "$(dirname "$0")/../../.."; export SRC=$PWD PLAY=${PLAY:-~/play}
KEEP="$(ls assets/art/rigs_li | grep -E "^(bulwark|duelist|hexweaver|vessel|elementalist|alchemist|oracle|pursuivant|billman)") barrow_thane barrow_draugr thrall barnacle_knight thorn_knight eelkin bellringer $MORE"   # MORE="key key": other foes to bring along
python3 - "$KEEP" <<'P'
import os,sys,shutil,filecmp
S=os.environ['SRC']+'/';D=os.environ['PLAY'].rstrip('/')+'/';keep=set(sys.argv[1].split());n=0
skip=('.git','.godot','art','docs','tools','builds','node_modules','addons_src')
mode=lambda p:[l for l in open(p) if l.startswith('compress/mode')]
for r,ds,fs in os.walk(S):
    q=os.path.relpath(r,S);q='' if q=='.' else q+'/'
    if q=='': ds[:]=[d for d in ds if d not in skip]
    if q=='assets/art/': ds[:]=[d for d in ds if d not in ('cards',)]
    if q=='assets/art/rigs_li/': ds[:]=[d for d in ds if d in keep]
    os.makedirs(D+q,exist_ok=True)
    for f in fs:
        a,b=S+q+f,D+q+f
        if f.endswith('.import'):
            if not os.path.exists(b) or (f.endswith('_n.webp.import') and mode(a)!=mode(b)): shutil.copy2(a,b)   # rig_out.py sets these to be kept without loss
            continue
        if not os.path.exists(b) or os.path.getmtime(a)>os.path.getmtime(b)+.01 or os.path.getsize(a)!=os.path.getsize(b): shutil.copy2(a,b);n+=1
# what was taken away from the game goes from the copy too
for k in keep:
    d=S+'assets/art/rigs_li/'+k;e=D+'assets/art/rigs_li/'+k
    if os.path.isdir(d) and os.path.isdir(e):
        h=set(os.listdir(d))
        for f in os.listdir(e):
            if f.removesuffix('.import') not in h: os.remove(e+'/'+f)
print('copied',n)
P
