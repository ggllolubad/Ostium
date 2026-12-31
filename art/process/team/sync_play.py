"""work tree -> test copy: newer or different files of the game (no art sources), without .import of files whose import is unchanged"""
import os,shutil,filecmp
S='/home/claude/ostium/';D='/home/claude/play/';n=0;seen=set()
for d,ds,fs in os.walk(S):
    r=os.path.relpath(d,S)
    if r=='.': ds[:]=[x for x in ds if x not in ('.git','.godot','art','node_modules')]
    for f in fs:
        p=os.path.normpath(os.path.join(r,f));seen.add(p);a,b=S+p,D+p
        if p.endswith('.import') and os.path.exists(b): continue
        if os.path.exists(b) and os.path.getsize(a)==os.path.getsize(b) and (os.path.getsize(a)>400000 and int(os.path.getmtime(a))<=int(os.path.getmtime(b)) or filecmp.cmp(a,b,False)): continue
        os.makedirs(os.path.dirname(b),exist_ok=True);shutil.copy2(a,b);n+=1
print('copied',n)
