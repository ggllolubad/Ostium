import sys,json,os
sys.path.insert(0,'/home/claude/ostium/tools/audio')
import dsp,measure,numpy as np,soundfile as sf
W='/home/claude/audio_work/listen';A='/home/claude/ostium/assets/audio/'
E=json.load(open('/home/claude/ostium/data/audio_events.json'))['events']
M=json.load(open('out/meta.json'));T={}
for t in M['takes']:T.setdefault(t['event'],[]).append(t)
L47={'conj.fire+lightning':'conj_fire_lightning','conj.lightning+water':'conj_lightning_water','conj.lightning+toxin':'conj_lightning_toxin'}
r47={e['id']:e for r in json.load(open(W+'/rounds.json')) if r['id']=='47' for e in r['events']}
class Sprite:
    def __init__(s,name): s.p=[];s.n=0;s.name=name
    def add(s,x):
        t=s.n/48000;s.p+=[x,np.zeros((2,4800))];s.n+=x.shape[1]+4800;return f"{s.name}#{t:.5f},{x.shape[1]/48000:.5f}"
    def write(s): sf.write(W+'/'+s.name,np.concatenate(s.p,1).T,48000,format='FLAC',subtype='PCM_16')
def var(sp,name,text,path):
    x=dsp.load(path);q=measure.metrics(x)
    return dict(name=name,text=text,file=sp.add(x),dur=round(x.shape[1]/48000,3),lufs=q['lufs'],attack_ms=q['attack_ms'],centroid=q['centroid_hz'],ring=0)
def ev(id,desc,note,vs,part): return dict(id=id,desc=desc,note=note,bus='SFX',context='combat',pitch=[.96,1.04],vol_jitter_db=1.5,variants=vs,part=part)
els=['fire','frost','lightning','water','toxin','void'];cap=lambda s:s[0].upper()+s[1:]
notes={'cast':'Only the charge swelling in the hand. The release comes after it.','travel':'The spell leaving the hand and crossing. Today every spell shares one whoosh, so this part is new for each course.','hit':'Where the spell lands. Heard most often, so keep two or three.'}
sp=Sprite('audio/r48.flac');evs=[]
for el in els:
    for part in ('cast','travel','hit'):
        id=f'{part}.{el}';vs=[]
        if id in ('cast.lightning','hit.lightning'):
            k={'cast.lightning':('Take B','Your pick: a low electric rush of air with crackle riding on it'),'hit.lightning':('Take E','Your pick: the storm itself, short and close')}[id]
            vs=[var(sp,k[0],k[1],A+E[id]['files'][0])];note='Already chosen, here for comparison.'
        else:
            vs=[var(sp,'Take '+t['take'],t['text'],t['path']) for t in T[id]];note=notes[part]
            old=E['projectile']['files'] if part=='travel' else E[id]['files']
            vs+=[var(sp,'Now' if len(old)==1 else f'Now {i+1}','In the game now'+(' (the one shared whoosh)' if part=='travel' else ''),A+f) for i,f in enumerate(old)]
        evs.append(ev(id,f'{cap(el)} {part}',note,vs,el))
sp.write()
def bolt(el,t=0): return [[f'cast.{el}',t],[f'travel.{el}',t+(.54 if el=='lightning' else .46)],[f'hit.{el}',t+(.62 if el=='lightning' else .68)]]
f48=[dict(name=f'{cap(e)}: cast, travel, hit',parts=bolt(e)) for e in els]
f48+=[dict(name='All six spells in a row',parts=sum([bolt(e,i*1.6) for i,e in enumerate(els)],[])),dict(name='All six hits in a row',parts=[[f'hit.{e}',i*.7] for i,e in enumerate(els)]),dict(name='All six casts in a row',parts=[[f'cast.{e}',i*1.0] for i,e in enumerate(els)])]
nm={f'{p}.{e}':f'{cap(e)} {p}' for e in els for p in('cast','travel','hit')}
R48=dict(id='48',title='Courses: cast, travel, hit',date='2026-12-30',events=evs,extras={},fights=f48,names=nm,jump=True,brief='All six courses in the three parts of a spell. Your lightning cast and hit are here so you can weigh the others against them. "Now" is what the game plays today: keep it if you still like it best.')
sp=Sprite('audio/r49.flac');evs=[]
order=['fire+frost','fire+lightning','fire+water','fire+toxin','fire+void','frost+lightning','frost+water','frost+toxin','frost+void','lightning+water','lightning+toxin','lightning+void','toxin+water','void+water','toxin+void']
N=dict(M['names'],**{'fire+lightning':'Plasma','lightning+water':'Electrocute','lightning+toxin':'Neurotoxin'});nm={}
for k in order:
    id='conj.'+k;a,b=k.split('+');nm[id]=N[k]
    if id in L47:
        vs=[var(sp,v['name'],v['text'],W+'/'+v['file']) for v in r47[id]['variants']];note='The same five takes as round 47. The sound in the game now is left out, because it was cut from the video.'
    else:
        vs=[var(sp,'Take '+t['take'],t['text'],t['path']) for t in T[id]]+[var(sp,'Now','In the game now',A+f) for f in E[id]['files']];note='A Conjunction, so it should feel like an event.'
    evs.append(ev(id,f'{N[k]} ({a} and {b} meet)',note,vs,'conj'))
ex={};files={}
for e in els:
    ex['hit '+e]=sp.add(dsp.load(A+E['hit.'+e]['files'][0]));nm['hit '+e]=f'{cap(e)} hit'
sp.write()
f49=[dict(name=N[k],parts=[['hit '+k.split('+')[1],0],['conj.'+k,.28]]) for k in order]+[dict(name='All fifteen in a row',parts=[['conj.'+k,i*1.4] for i,k in enumerate(order)])]
R49=dict(id='49',title='Conjunctions: all fifteen',date='2026-12-30',events=evs,extras=ex,fights=f49,names=nm,jump=True,brief='All fifteen Conjunctions, with the three new lightning ones among them. Each button at the top plays a hit followed by its Conjunction, as in a fight. "Now" is what the game plays today.')
rs=[r for r in json.load(open(W+'/rounds.json')) if r['id'] not in('48','49')]+[R49,R48]
rs.sort(key=lambda r:r['id']);json.dump(rs,open(W+'/rounds.json','w'),indent=1,ensure_ascii=False)
for r in(R48,R49): print(r['id'],len(r['events']),'rows',sum(len(e['variants']) for e in r['events']),'takes',os.path.getsize(W+f"/audio/r{r['id']}.flac")/1e6,'MB')
