# edit.py : careful edits in the long lines of the scenes. Every old text must stand there exactly once, or nothing is written.
#   import sys; sys.path.insert(0,'kit2'); from edit import *
#   ed('scenes/x.cpp', [("old", "new"), ...])        cut('scenes/x.cpp', "from here", "up to here (stays)", "new text")
def ed(p,L):
    s=open(p).read()
    for o,n in L:
        assert s.count(o)==1,(s.count(o),o[:90]); s=s.replace(o,n)
    open(p,'w').write(s)
def cut(p,a,b,new):
    s=open(p).read(); assert s.count(a)==1,(s.count(a),a[:80]); i=s.index(a); j=s.index(b,i); open(p,'w').write(s[:i]+new+s[j:])
