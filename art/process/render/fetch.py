#!/usr/bin/env python3
"""fetch.py [--wait] [--into <repo root>] [name part ...]: brings the finished pictures of the "Art renders" runs into the work tree and deletes their hand-over branches.
   Look at them at 1:1, then ship them. It can be called again and again while a run goes on.   fetch.py --list: what the newest run has done, is drawing, or failed."""
import json, os, re, subprocess as s, sys, time, fcntl
A = sys.argv[1:]; R = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../../..') + '/'; REPO = 'repos/ggllolubad/ostium/actions/'
into = A.pop(A.index('--into') + 1) if '--into' in A else R; wait, lst = '--wait' in A, '--list' in A; A = [a for a in A if not a.startswith('--')]
def api(p):
    for i in range(5):
        r = s.run(['gh', 'api', REPO + p], capture_output=True)
        if not r.returncode: return json.loads(r.stdout)
        time.sleep(4 * (i + 1))
    sys.exit(r.stderr.decode()[-400:])
def git(*c, ok=False, **k):
    r = s.run(['git', '-C', R, *c], capture_output=True, **k)
    if r.returncode and not ok: sys.exit(r.stderr.decode()[-600:])   # noqa
    return r.stdout
def jobs():
    runs = [x for x in api('runs?branch=sharp-4k&per_page=40')['workflow_runs'] if x['name'] == 'Art renders']; J = []
    for x in [r for r in runs if r['status'] != 'completed'] or runs[:1]:
        n = 1
        while True:
            d = api(f'runs/{x["id"]}/jobs?per_page=100&page={n}')['jobs']; J += d; n += 1
            if len(d) < 100: break
    return [j for j in J if j['name'] != 'list']
def bring():
    with open('/tmp/art_fetch.lock', 'w') as L:
        fcntl.flock(L, fcntl.LOCK_EX)
        for l in git('ls-remote', '--heads', 'origin', 'art-renders/*').decode().splitlines():
            ref = l.split('\t')[1]; name = ref.split('/')[-1]
            if A and not any(x in name for x in A): continue
            git('fetch', '-q', '--depth', '1', 'origin', f'+{ref}:refs/art-fetch/x')
            files = [x for x in git('ls-tree', '-r', '-z', '--name-only', 'refs/art-fetch/x').decode().split('\0') if x]
            for x in files:
                assert '..' not in x.split('/') and x.split('/')[0] in ('assets', 'data', 'art', 'REMOVED.txt'), x
                b = git('cat-file', 'blob', f'refs/art-fetch/x:{x}')
                if x == 'REMOVED.txt': [os.remove(os.path.join(into, g)) for g in b.decode().split('\n') if g.startswith(('assets/', 'data/')) and '..' not in g and os.path.exists(os.path.join(into, g))]; continue
                os.makedirs(os.path.dirname(os.path.join(into, x)), exist_ok=True); open(os.path.join(into, x), 'wb').write(b)
            git('push', '-q', 'origin', f':{ref}'); print('fetched', name, len(files), 'files', flush=True)
while True:
    J = jobs(); [j.update(name=re.sub(r'[^A-Za-z0-9_-]+', '-', j['name'])[:80]) for j in J]; J = [j for j in J if not A or any(x in j['name'] for x in A)]; left = [j['name'] for j in J if j['status'] != 'completed']; bad = [f"{j['name']} ({j['html_url']})" for j in J if j['conclusion'] not in (None, 'success')]
    if not lst: bring()
    if not wait or not left: break
    time.sleep(45)
print(f'{len(J)} jobs, {len(J) - len(left)} finished, {len(left)} to go', '| FAILED: ' + ', '.join(bad) if bad else '')
if lst: print('drawing:', ', '.join(j['name'] for j in J if j['status'] == 'in_progress'), '\nwaiting:', ', '.join(j['name'] for j in J if j['status'] not in ('in_progress', 'completed')))
