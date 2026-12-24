"""The small language the scripts in this folder are written in. Each of them writes or mends data/motions/foe_<key>.json of the foes it names,
reading what is there first, and leaves everything else in the file alone: run one again after changing a number in it and only that changes.
Not run by any generator. The sets they make are named in ../by_hand.txt, so the generators do not write over them.
    python3 tools/anim/hand/<script>.py          then look:  tests/foe_strip.gd
k(): one key; clip(), death(): clips; ik(): the arm's aim that puts a hand on a point of the rig; turn(): angles that point a chain of bones where wanted;
aims: 0 toward the heroes, 90 down, -90 up, 180 back."""
import json, os
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..')
OUT=os.path.join(ROOT,'data','motions','')

def k(t,e='io',pel=None,off=None,lean=None,sq=None,torso=None,head=None,w=None,o=None,b=None,g=None,s=None,drop=None):
    d={'t':t,'e':e}
    if pel is not None:d['pel']=list(pel)
    if off is not None:d['off']=[off,0] if isinstance(off,(int,float)) else list(off)
    if lean is not None:d['lean']=lean
    if sq is not None:d['sq']=sq
    if drop is not None:d['drop']=drop
    bb=dict(b or {})
    if torso is not None:bb['torso']=torso
    if head is not None:bb['head']=head
    if bb:d['b']=bb
    a={}
    if w is not None:a['w']=w
    if o is not None:a['o']=o
    if a:d['aim']=a
    if g:d['g']=g
    if s:d['s']={x:list(y) for x,y in s.items()}
    return d
def clip(dur,imp,*keys,fx='melee',still=.9,plant=True,**o):
    c={'dur':dur};
    if imp is not None:c['impact']=imp
    if fx:c['fx']=fx
    c['still']=still
    if plant:c['plant']=True
    c.update(o);c['keys']=list(keys);return c
def death(dur,*keys,plant=True,**o):
    c={'dur':dur,'hold':True,'still':1.0}
    if plant:c['plant']=True
    c.update(o);c['keys']=list(keys);return c
def num(x):
    if isinstance(x,float):
        x=round(x,2);return int(x) if x==int(x) else x
    if isinstance(x,dict):return {a:num(b) for a,b in x.items()}
    if isinstance(x,(list,tuple)):return [num(a) for a in x]
    return x
def dump(name,d,keep=()):
    """writes foe_<name>.json; keep: clips or options kept from the file that is there"""
    import os
    p=OUT+f'foe_{name}.json'
    if keep:
        old=json.load(open(p));d={**{a:old[a] for a in old if keep==True or a in keep},**d}
    L=[]
    for a,v in d.items():
        v=num(v)
        if isinstance(v,dict) and isinstance(v.get('keys'),list):
            h=', '.join(json.dumps(x)+': '+json.dumps(y) for x,y in v.items() if x!='keys')
            L.append(f' {json.dumps(a)}: {{{h}, "keys": [\n'+',\n'.join('  '+json.dumps(x) for x in v['keys'])+'\n ]}')
        else:L.append(f' {json.dumps(a)}: {json.dumps(v)}')
    open(p,'w',newline='\n').write('{\n'+',\n'.join(L)+'\n}\n');json.load(open(p))
    late(name)
def late(name):
    """a later correction of the same set (tools/anim/pose_fixes_*.py) goes on top again"""
    import glob,re,subprocess,sys
    A=os.path.join(ROOT,'tools','anim')
    for f in sorted(glob.glob(os.path.join(A,'pose_fixes_*.py'))):
        if re.search(rf'"{name}"',open(f,encoding='utf-8').read()):subprocess.run([sys.executable,f,name],cwd=A,check=True,stdout=subprocess.DEVNULL)
R='rest'
import math
def rig(key):return json.load(open(os.path.join(ROOT,'data','rigs_li',key+'.json')))
def au(a,b):return math.degrees(math.atan2(b[1]-a[1],-(b[0]-a[0])))   # foes face left: 0 toward the heroes, 90 down
def wr(x):return (x+180)%360-180
def ik(key,side,at,held=None,names=('upperarm','forearm','hand'),flip=False):
    """aim that puts the hand at a rig point (torso upright); held: direction of the held thing"""
    B=rig(key)['bones'];S,E,H=[B[f'{n}_{side}']['pivot'] for n in names]
    a=math.dist(S,E);c=math.dist(E,H);d=min(max(math.dist(S,at),abs(a-c)+1),a+c-.5)
    bend=1 if wr(au(E,H)-au(S,E))>0 else -1
    if flip:bend=-bend
    t=au(S,at);u=math.degrees(math.acos(max(-1,min(1,(a*a+d*d-c*c)/(2*a*d)))))
    U=t-bend*u;e=(S[0]-a*math.cos(math.radians(U)),S[1]+a*math.sin(math.radians(U)))
    p=(S[0]+(at[0]-S[0])*d/max(1e-6,math.dist(S,at)),S[1]+(at[1]-S[1])*d/max(1e-6,math.dist(S,at)))
    r=[round(wr(U),1),round(wr(au(e,p)),1)]
    return r+([held] if held is not None else [])
def turn(key,chain,want,carried=0):
    """bone angles (authored) that point each bone of a chain where wanted (0 to the foe, 90 down); chain: [(bone, tip point or next bone)]"""
    B=rig(key)['bones'];acc=carried;o={}
    for (b,t),w in zip(chain,want):
        if w is None: continue
        tip=B[t]['pivot'] if isinstance(t,str) else t
        r=wr(w-au(B[b]['pivot'],tip))   # authored direction and authored angle turn the same way on a foe
        o[b]=round(wr(r-acc),1);acc+=o[b]
    return o
