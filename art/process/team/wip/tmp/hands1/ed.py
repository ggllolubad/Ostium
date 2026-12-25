import sys
W='/home/claude/ostium/art/party/worlds/'
def ed(k,*prs):
    p=W+k+'.js';s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(k,s.count(a),a[:80]); s=s.replace(a,b)
    open(p,'w').write(s)
R="require('./kit_fist').regrasp"
