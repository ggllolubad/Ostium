import sys, os, math, json; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hero_poses import Poses
P=Poses('duelist__executioner'); d=json.load(open(R + '/data/motions/hero_duelist__executioner.json'))
n0=P.piv('hand_n');f0=P.piv('hand_f')
L=math.dist(P.piv('upperarm_f'),P.piv('forearm_f'))+math.dist(P.piv('forearm_f'),f0)
for c in d:
    if isinstance(d[c],dict) and 'keys' in d[c] and c!='death':
        o=[]
        for k in d[c]['keys']:
            if 'hand_n' not in k.get('b',{}): continue
            a=P.at(k['b'],'rapier',f0); s=P.at(k['b'],'upperarm_f'); o.append(round(math.dist(a,s)-L))
        print(c,o)
