#!/bin/bash
# Has a change of the shared kit (people.py, parts.py, rough.py, rig_out.py, show.py, pen.c ...) changed a finished figure? And do the game's files still come out of the code?
#   OUT=<dir> bash art/process/solid/same.sh kit <commit> <figure> ...    builds and exports each figure twice, with the kit of that commit and with the one in the working folder, and compares solids, big picture and every layer.
#                                                                         The figure's own file is taken from the working folder both times. Must say "same". About 5 minutes a figure. PX=.6 export size
#   OUT=<dir> bash art/process/solid/same.sh files <figure> ...           builds and exports each figure from the working folder at the game's size and compares with the files in assets/ and data/. Must say "same". About 4 minutes a figure
# Before every push that touches the kit: kit, with two finished figures at least. After the last export of a figure: files. Writes nothing into the repository.
set -e -o pipefail
R=$(cd "$(dirname "$0")/../../.." && pwd); export OUT=$(mkdir -p ${OUT:?set OUT}/same; cd $OUT/same && pwd); w=$1; shift
one() { # <root with the kit> <module> <figure> <pixels> -> OUT/<tag>
 mkdir -p $OUT/$5/assets/art/rigs_li $OUT/$5/data/rigs_li; (cd $1/art/party/solid; [ -f pen.so ] || bash mk.sh; OUT=$OUT/$5 python3 $2.py $3 1.2 > $OUT/$5/$3.log 2>&1 || { tail -2 $OUT/$5/$3.log; exit 1; }
  python3 - $3 $4 $OUT/$5/ <<'P'
import sys,pickle,os,rig_out
f,px,o=sys.argv[1:];k=rig_out.RIGS[f]['key'];os.makedirs(o+'assets/art/rigs_li/'+k,exist_ok=True);rig_out.write(pickle.load(open(o+f+'.pkl','rb')),f,float(px),root=o)
P
 ); }
cmp_() { python3 - "$@" <<'P'
import sys,os,glob,json,pickle,numpy as np,cv2
f,k,a,b,solid=sys.argv[1:];bad=[]
if solid=='1':
    p,q=(pickle.load(open(r+f+'.pkl','rb')) for r in(a,b));bad+=['solid: '+z for z in p if isinstance(p[z],np.ndarray) and p[z].dtype!=object and not(z in q and p[z].shape==q[z].shape and np.array_equal(p[z],q[z]))]
    x,y=(cv2.imread(r+f+'_g.png') for r in(a,b));bad+=[] if x.shape==y.shape and np.array_equal(x,y) else ['big picture']
L=lambda r:{os.path.basename(z) for z in glob.glob(r+f'assets/art/rigs_li/{k}/*.webp')}-{'full.webp'};bad+=['only in one: '+z for z in sorted(L(a)^L(b))]
for z in sorted(L(a)&L(b)):
    x,y=(cv2.imread(r+f'assets/art/rigs_li/{k}/'+z,-1) for r in(a,b))
    if x.shape!=y.shape: bad.append(z+' size')
    elif not np.array_equal(x,y): d=np.abs(x.astype(int)-y);bad.append(f'{z} by {d.max()} at most, {int((d.max(2)>6).sum())} pixels by more than 6')
ja,jb=(json.load(open(r+f'data/rigs_li/{k}.json')) for r in(a,b));bad+=['rig: '+z for z in set(ja)|set(jb) if ja.get(z)!=jb.get(z)]
print(f,len(L(a)),'pictures:','same' if not bad else 'DIFFERENT: '+'; '.join(bad[:30]),flush=True)
P
}
if [ $w = kit ]; then c=$1; shift; K=$OUT/kit_$c; if [ ! -d $K ]; then mkdir -p $K; git -C $R archive $c art/party/solid data/rigs_li | tar x -C $K; rm -f $K/art/party/solid/pen.so; fi
 for f in "$@"; do read m key pick < <(python3 $R/art/process/solid/figs.py $f); cp $R/art/party/solid/$m.py $K/art/party/solid/; one $K $m $f ${PX:-.6} then; one $R $m $f ${PX:-.6} now; cmp_ $f $key $OUT/then/ $OUT/now/ 1; rm -f $OUT/then/$f.pkl $OUT/now/$f.pkl; done
elif [ $w = files ]; then for f in "$@"; do read m key pick < <(python3 $R/art/process/solid/figs.py $f); (cd $R/art/party/solid; OUT=$OUT python3 $m.py $f 2 > $OUT/$f.log 2>&1); mkdir -p $OUT/files/data/rigs_li; python3 - $f $OUT/ $R <<'P'
import sys,pickle,os
f,o,R=sys.argv[1:];sys.path.insert(0,R+'/art/party/solid');import rig_out
k=rig_out.RIGS[f]['key'];os.makedirs(o+'files/assets/art/rigs_li/'+k,exist_ok=True);rig_out.write(pickle.load(open(o+f+'.pkl','rb')),f,.9,root=o+'files/')
P
 cmp_ $f $key $R/ $OUT/files/ 0; rm -f $OUT/$f.pkl; done
else echo "kit <commit> <figure> ... or files <figure> ..."; exit 1; fi; echo SAMEDONE
