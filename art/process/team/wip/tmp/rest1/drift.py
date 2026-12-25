# how far a held point drifts between figure and fixed prop, in stage px, at every key: the hands' joints against rest
import sys,json,math
R='/home/claude/ostium/'
for k in sys.argv[1:]:
    B=json.load(open(R+f'data/rigs_li/{k}.json'))['bones'];d=json.load(open(R+f'data/motions/{k}.json'));o=[]
    for c in ('idle','gesture'):
        cur={};m=0
        for q in d[c]['keys']:
            cur.update(q['b'])
            for h in ('hand_n','hand_f'):
                p=B[h]['pivot'];x,y=p;b=B[h]['parent']
                while b:
                    a=math.radians(cur.get(b,0));px,py=B[b]['pivot'];x,y=px+math.cos(a)*(x-px)-math.sin(a)*(y-py),py+math.sin(a)*(x-px)+math.cos(a)*(y-py);b=B[b]['parent']
                m=max(m,math.hypot(x-p[0],y-p[1]))
        o.append(f'{c} {m:.1f}')
    print(k,o)
