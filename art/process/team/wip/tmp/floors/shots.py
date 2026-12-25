"""shots.py <prefix> <jobs> <case>...: the cases in the game with my unshipped change, on GitHub; the first job runs the test too"""
import subprocess as s,sys,os,tempfile,base64,lzma
O='/home/claude/ostium/'; F='scripts/main.gd scripts/spoils_hall.gd scripts/spoils_view.gd scripts/spoils_thing.gd tests/spoils_test.gd tests/spoils_shot.gd'.split()
Q='/home/claude/push/'; H=s.run(['git','-C',Q,'rev-parse','HEAD'],capture_output=True,text=True).stdout.strip()
T=tempfile.mkdtemp()
for f in F:
    for d in 'ab': os.makedirs(f'{T}/{d}/{os.path.dirname(f)}',exist_ok=True)
    r=s.run(['git','-C',Q,'show',f'{H}:{f}'],capture_output=True)
    if not r.returncode: open(f'{T}/a/{f}','wb').write(r.stdout)
    open(f'{T}/b/{f}','wb').write(open(O+f,'rb').read())
d=s.run('diff -ruN a b | grep -v "^diff "',shell=True,cwd=T,capture_output=True).stdout; b=base64.b64encode(lzma.compress(d,preset=9)).decode(); print('patch',len(d),len(b))
P=f'echo {b} | base64 -d | xz -d | patch -p1 && ' if d else ''
n,N,C=sys.argv[1],int(sys.argv[2]),sys.argv[3:]; L=[]
for i in range(N):
    c=C[i::N]; t=f'; G=$(ls ~/godot/Godot*64); timeout 900 $G --headless --path . --script res://tests/spoils_test.gd > /tmp/t.log 2>&1 || true; tail -60 /tmp/t.log > /tmp/shots/script/{n}_test.txt' if i==0 else ''
    L.append(f'cmd {n}{i+1} {P}(SHOT_FEW=1 bash art/process/render/look.sh script tests/spoils_shot.gd --all-floors {" ".join(c)} > /tmp/s.log 2>&1; mkdir -p /tmp/shots/script; grep -i "error\\|no floor\\|  at:" /tmp/s.log | grep -v "_set_size" > /tmp/shots/script/{n}{i+1}.log || true){t}')
r=s.run(['/home/claude/team/render']+L,capture_output=True,text=True); print(r.stdout[-60:],r.stderr[-300:])
