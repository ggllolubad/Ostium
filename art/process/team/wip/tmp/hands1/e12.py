from ed import *
import re
def shift(k,name,dx,dy):
    s=open(W+k+'.js').read(); i=s.index("name: '%s'"%name); j=s.index("mouth: [[",i); e=s.index("]]",j)+2; q=eval(s[j+7:e]); q=[[round(x+dx,1),round(y+dy,1)] for x,y in q]; open(W+k+'.js','w').write(s[:j+7]+str(q)+s[e:])
shift('great_refractor','refractor n',-7,0)
shift('fleet_marine','marine f',4,-15)
ed('kit_fist',("p = add(W, mul(v, -fd * s)), q = add(W, mul(v, s * 0.02)), m","bk = o.back || 0, p = add(W, mul(v, -(bk + fd) * s)), q = add(W, mul(v, s * (0.02 - bk))), m"),("o.fade: 0 leaves it as drawn.","o.fade: 0 leaves it as drawn. o.back: it stays whole so far (in s) behind W first."))
ed('jotun_thane',("name: 'jotun n',","name: 'jotun n', back: 0.4,"))
s=open(W+'firstbreaker.js').read()
s=s.replace("add(add(w, [6, 6]), add(mul(d, t), mul(n, v)))","add(add(w, [20, -2]), add(mul(d, t), mul(n, v)))").replace("snowOn(f, [at(-104, 76), at(-130, 80), at(-146, 40), at(-146, 0)].sort((p, q) => p[0] - q[0]), 15);","snowOn(f, [at(-138, 70), at(-150, 34), at(-150, -10)].sort((p, q) => p[0] - q[0]), 13);")
open(W+'firstbreaker.js','w').write(s)
s=open(W+'mead_bearer.js').read().split('\n')
i=[k for k,l in enumerate(s) if l.startswith("  f.bone('hand_f'); FK.solid(f, [FK.cap([[490, 422]")][0]
body=s[i].replace("  f.bone('hand_f'); ","",1); a,rest=body.split(" f.bone('forearm_f');",1)
j=[k for k,l in enumerate(s) if l.startswith("  { const o = [[334, 312]")][0]
s[i]="  require('./kit_fist').aside(f, () => 0, farWrist); f.bone('forearm_f');"+rest.replace("op: 0.55","op: 0")
s.insert(j,"  const farWrist = () => { "+a+" }; f.bone('hand_f'); require('./kit_fist').aside(f, farWrist, 0);   // the wrist goes into the sleeve, not over it (2026-12-24)")
t='\n'.join(s); assert "p => p[0] < 352 || p[0] > 498" in t; t=t.replace("p => p[0] < 352 || p[0] > 498","p => p[0] < 352"); open(W+'mead_bearer.js','w').write(t)
print(rest[:200])
