"""copies every file the render changed or made (not what .gitignore names) to <out>, at its place in the repo"""
import os, shutil, subprocess as s, sys
o = sys.argv[1]; os.makedirs(o, exist_ok=True)
L = s.run(['git', 'status', '--porcelain', '-z', '-uall'], capture_output=True, text=True).stdout.split('\0')
gone = []
for l in filter(None, L):
    f = l[3:]
    if os.path.isfile(f): os.makedirs(os.path.dirname(f'{o}/{f}'), exist_ok=True); shutil.copy2(f, f'{o}/{f}'); print(f, os.path.getsize(f))
    elif l[:2].strip() == 'D': gone.append(f)
if gone: open(o + '/REMOVED.txt', 'w').write('\n'.join(gone) + '\n')
if os.path.isdir('/tmp/shots'): shutil.copytree('/tmp/shots', o + '/art/process/shots', dirs_exist_ok=True)
