"""info.py foe ... : its moves (kind, target, effects), bones with pivots, and the settings of its set."""
import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")); DESK = os.environ.get("DESK", "/tmp/ostium_desk"); os.makedirs(DESK + "/p", exist_ok=True); os.chdir(ROOT)
import json,sys,os
sys.path.insert(0,'tools/anim')
E=json.load(open('data/enemies.json'))
for k in sys.argv[1:]:
    p=f'data/motions/foe_{k}.json'; d=json.load(open(p)) if os.path.exists(p) else {}
    j=json.load(open(f'data/rigs_li/{k}.json')); B=j['bones']
    print('##',k,E[k]['name'],'canvas',j['canvas'],'ground',round(j['ground']),'base',d.get('base'))
    print('  ',' | '.join(f"{v['name']} ({v['kind']} {v.get('target')}: {', '.join(str(f['t'])+(' '+str(f.get('e',f.get('s','')) or '') if f.get('e') or f.get('s') else '') for f in v.get('fx',[]))})" for v in E[k]['intents'].values()))
    leg=('thigh','shin','foot','pelvis')
    print('  ',' '.join(f"{b}<{v['parent']}@{round(v['pivot'][0])},{round(v['pivot'][1])}" for b,v in B.items() if not b.startswith(leg)), '+legs' if any(b.startswith('thigh') for b in B) else '')
    print('  ',{x:d[x] for x in d if x in('dyn','grips','level','weapon','upright','planted','lift_in','tips','hands','kneels','floor_lift','tether','no_lean')})
