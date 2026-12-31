"""python3 figs.py <figure> : its module, the key of its rig, and hero:path as look.sh wants it. python3 figs.py : all of them"""
import sys,os,re,glob
K=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../../party/solid')+'/';sys.path.insert(0,K);sys.dont_write_bytecode=True
A={}
for f in sorted(glob.glob(K+'*.py')):
    if not re.search(r'^RIGS\s*=\s*\{.',open(f).read(),re.M) or f.endswith('rig_out.py'): continue
    m=os.path.basename(f)[:-3]
    for w,r in __import__(m).RIGS.items():
        A[w]=(m,r['key'],r['key'].replace('__',':'))
for w in sys.argv[1:] or A:
    if w not in A: sys.exit(f'no figure called {w}; there are: '+' '.join(A))
    print(*(A[w] if sys.argv[1:] else (w,)+A[w]))
