"""mv.py foe[:clip,clip] ... : its part of the generator (revamp_*.py), helpers and those moves only."""
import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")); DESK = os.environ.get("DESK", "/tmp/ostium_desk"); os.makedirs(DESK + "/p", exist_ok=True); os.chdir(ROOT)
import sys,glob,re
for a in sys.argv[1:]:
    k,_,c=a.partition(':'); c=c.split(',') if c else []
    for f in sorted(glob.glob('tools/anim/revamp_*.py')):
        s=open(f).read()
        if f"\ndef {k}(" not in s: continue
        i=s.index(f"\ndef {k}(")+1; j=s.find("\ndef ",i+5); j2=s.find("\nNEW",i+5); e=min([x for x in(j,j2) if x>0]); b=s[i:e].split("\n")
        print("###",k,f.split('/')[-1])
        for l in b[2:]:
            m=re.search(r's\.move\("[^"]*", "([a-z_0-9]+)"',l)
            if m:
                if m[1] in c or not c: print(re.sub(r'\n.*','',l)[:1700])
            elif not l.lstrip().startswith(('[','#','"')) and 'return s.d' not in l and l.strip(): print(l[:600])
