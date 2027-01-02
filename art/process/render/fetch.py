#!/usr/bin/env python3
"""fetch.py [--wait] [--into <repo root>] [name part ...]: brings the finished pictures of the "Art renders" runs into the work tree (from the branch art-hand-over: one commit a job, its tree holds only that job's files).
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
        if x['status'] != 'completed' and not any(j['name'] != 'list' for j in J): J.append({'name': '-'.join(A) or 'a run still in the queue', 'status': 'queued', 'conclusion': None})   # its jobs are not listed yet
    return [j for j in J if j['name'] != 'list']
MEM = '/home/claude/team/fetched.txt'; BR = 'art-hand-over'
RUNS = '/home/claude/team/fetched_runs.json'   # file -> the run it last came from: an older render that ends late never overwrites a newer one
def take(c, name):
    """one job's commit: its tree holds that job's files and nothing else"""
    files = [x for x in git('ls-tree', '-r', '-z', '--name-only', c).decode().split('\0') if x]
    name, _, run = name.partition(' @'); run = int(run or 0); seen = json.load(open(RUNS)) if os.path.exists(RUNS) else {}; late = [x for x in files if run and seen.get(x, 0) > run]
    if late: print(f'{name}: run {run} is older than what is here, left {len(late)} files'); open(MEM, 'a').write(c + '\n'); return
    if run: seen.update({x: run for x in files if x != 'REMOVED.txt'}); json.dump(seen, open(RUNS, 'w'))
    for x in files:
        assert '..' not in x.split('/') and (x.split('/')[0] in ('assets', 'data', 'art', 'REMOVED.txt') or x.startswith('tools/art/events/poked/')), x
        b = git('cat-file', 'blob', f'{c}:{x}')
        if x == 'REMOVED.txt': [os.remove(os.path.join(into, g)) for g in b.decode().split('\n') if g.startswith(('assets/', 'data/')) and '..' not in g and os.path.exists(os.path.join(into, g))]; continue
        os.makedirs(os.path.dirname(os.path.join(into, x)), exist_ok=True); open(os.path.join(into, x), 'wb').write(b)
    open(MEM, 'a').write(c + '\n'); print('fetched', name, len(files), 'files', flush=True)
def bring():
    with open('/tmp/art_fetch.lock', 'w') as L:
        fcntl.flock(L, fcntl.LOCK_EX); mem = set(open(MEM).read().split()) if os.path.exists(MEM) else set()
        for l in git('ls-remote', '--heads', 'origin', 'art-renders/*').decode().splitlines():   # the first big run handed over on a branch per job
            c, ref = l.split('\t'); name = ref.split('/')[-1]
            if c in mem or (A and not any(x in name for x in A)): continue
            git('fetch', '-q', '--depth', '1', 'origin', f'+{ref}:refs/art-fetch/x'); take(c, name)
        if not git('ls-remote', '--heads', 'origin', BR).strip(): return
        git('fetch', '-q', 'origin', f'+refs/heads/{BR}:refs/art-fetch/hand')
        for l in git('log', '--reverse', '--format=%H %s', 'refs/art-fetch/hand').decode().splitlines():
            c, name = l.split(' ', 1)
            if c not in mem and (not name.startswith('look') or not A or 'look' in A) and (not A or any(x in name for x in A)): take(c, name)
while True:
    J = jobs(); [j.update(name=re.sub(r'[^A-Za-z0-9_-]+', '-', j['name'])[:80]) for j in J]; J = [j for j in J if not A or any(x in j['name'] for x in A)]; left = [j['name'] for j in J if j['status'] != 'completed']; bad = [f"{j['name']} ({j['html_url']})" for j in J if j['conclusion'] not in (None, 'success')]
    if not lst: bring()
    if not wait or not left: break
    time.sleep(45)
print(f'{len(J)} jobs, {len(J) - len(left)} finished, {len(left)} to go', '| FAILED: ' + ', '.join(bad) if bad else '')
if lst: print('drawing:', ', '.join(j['name'] for j in J if j['status'] == 'in_progress'), '\nwaiting:', ', '.join(j['name'] for j in J if j['status'] not in ('in_progress', 'completed')))
