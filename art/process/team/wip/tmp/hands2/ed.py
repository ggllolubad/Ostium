import re
W='/home/claude/ostium/art/party/worlds/'
def edit(k, reps, req=True):
    p=W+k+'.js'; s=open(p).read()
    for a,b in reps:
        n=s.count(a)
        if n!=1: print('!!',k,n,a[:90]); continue
        s=s.replace(a,b)
    if req and "kit_hand5'" not in s: s=s.replace("'use strict';","'use strict';\nconst H5 = require('./kit_hand5');",1)
    if req and "kit_hand5'" not in s: print('!! no use strict',k)
    open(p,'w').write(s)
def re5(old,new): return (old, f"H5.re(f, () => {old[:-1] if old.endswith(';') else old}, () => {new});")
