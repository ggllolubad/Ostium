"""Mending moves in the generators by exact text. Start a script with  from edit import *  (run it from tools/anim/desk, or put that folder on sys.path), then
  sub("foe", ("old", "new"), ("old", "new", times))      anywhere in that foe's function
  mv("foe", "clip", rep(("old", "new"), ...))            only in that move's text; mv("foe", "clip", STAND) keeps both feet down
  save()                                                 writes the files, each checked to compile; then  gen.sh foe ...
What is not found, or not as often as said, is printed with "!!": nothing is changed silently."""
import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..")); DESK = os.environ.get("DESK", "/tmp/ostium_desk"); os.makedirs(DESK + "/p", exist_ok=True); os.chdir(ROOT)
T = os.path.join(ROOT, "tools/anim/")
import re,glob
G={}
for f in glob.glob(T+'revamp_*.py'): G[f]=open(f).read()
def span(fn):
    for f,s in G.items():
        i=s.find(f"\ndef {fn}(")
        if i>=0:
            js=[x for x in (s.find("\ndef ",i+5),s.find("\nNEW",i+5),s.find("\nSETS",i+5)) if x>0]; return f,i,min(js or [len(s)])
def sub(fn,*prs):
    f,i,j=span(fn); b=G[f][i:j]
    for a,c,*n in prs:
        k=b.count(a); want=n[0] if n else 1
        if k!=want: print("!!",fn,k,a[:80])
        b=b.replace(a,c)
    G[f]=G[f][:i]+b+G[f][j:]
def mv(fn,clip,f2):      # change the text of one move
    f,i,j=span(fn); b=G[f][i:j]; a=re.search(r's\.move\((\[[^\]]*\]|"[^"]*"), "'+re.escape(clip)+'", ',b).end(); a=b.rindex("s.move(",0,a); e=b.find("s.move(",a+8); e=len(b) if e<0 else e
    n=f2(b[a:e]); 
    if n==b[a:e]: print("!! nothing changed",fn,clip)
    G[f]=G[f][:i]+b[:a]+n+b[e:]+G[f][j:]
def rep(*prs):
    def g(t):
        for a,c in prs:
            if a not in t: print("!! not there:",a[:80])
            t=t.replace(a,c)
        return t
    return g
STAND=lambda t: t.replace("impact=","stand=True, impact=",1) if "stand=True" not in t else t
def save():
    for f, s in G.items(): compile(s, f, "exec")
    for f, s in G.items():
        if open(f).read() != s: open(f, "w").write(s); print("wrote", os.path.basename(f))
