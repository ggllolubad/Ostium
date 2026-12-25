P='/home/claude/ostium/tools/art/items3d/rulers_b.py'
s=open(P).read()
def rep(a,b,n=1):
    global s
    if a not in s: print('MISSING:',a[:90]); return
    s=s.replace(a,b) if n==0 else s.replace(a,b,n)
def line(start,new,end='\n',after=None):
    """replaces from `start` up to (not with) `end`"""
    global s
    if start not in s: print('MISSING LINE:',start[:90]); return
    a=s.index(start); e=s.index(end,a+len(start)); s=s[:a]+new+s[e:]
def done(): open(P,'w').write(s); import py_compile; py_compile.compile(P,doraise=True)
