"""path_sweep.py: every deck-and-path pairing (Cole, 2026-12-09, design doc 'Ostium: paths that claim the deck').

  python3 balance/path_sweep.py run    [--doors 4,7,14] [--runs 20] [--workers 2] [--godot godot] [--out balance/sweeps/paths]
  python3 balance/path_sweep.py report [--out balance/sweeps/paths]

For each calling: its 3 paths walked on their own deck (mastery), on the standard deck, and the 6 crossings (hybrids),
plus the calling with paths switched off as a baseline. The tested hero goes down with a fixed company of two
(Bulwark and Oracle, or Duelist and Alchemist when the tested calling is one of those). Door IV and VII heroes are
level 4 and 6 (claim, riders, hybrids, passive tiers); Door XIV heroes are level 10 (masteries).

Each cell is one balance/descent.gd process writing <out>/d<door>__<cell>.jsonl; finished cells are skipped on a rerun.
The report gives each cell's clear rate and flags any cell more than 15 points off its calling's middle at that door.
"""
import argparse, json, os, subprocess, glob, statistics as st
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HEROES = json.load(open(os.path.join(ROOT, 'data', 'heroes.json')))
OFF = json.dumps({"path_claim": False, "path_riders": False, "path_masteries": False, "path_hybrids": False})


def company(cls):
    return ['duelist', 'alchemist'] if cls in ('bulwark', 'oracle') else ['bulwark', 'oracle']


def cells():
    out = []   # (name, hero spec, extra args)
    for cls, h in HEROES.items():
        subs = list(h['subclasses'])
        for a in subs:
            out.append((f'{cls}__{a}', f'{cls}@{a}', ''))
            out.append((f'{cls}__std-{a}', f'{cls}@std>{a}', ''))
            for b in subs:
                if a != b:
                    out.append((f'{cls}__{a}-{b}', f'{cls}@{a}>{b}', ''))
        out.append((f'{cls}__off', f'{cls}@{subs[0]}', f'rules={OFF}'))
    return out


def run(a):
    os.makedirs(a.out, exist_ok=True)
    jobs = []
    for door in [int(d) for d in a.doors.split(',')]:
        for name, spec, extra in cells():
            if a.only and not name.startswith(tuple(a.only.split(','))):
                continue
            path = os.path.join(a.out, f'd{door}__{name}.jsonl')
            if os.path.exists(path) and sum(1 for _ in open(path)) >= a.runs:
                continue
            party = ','.join([spec] + company(spec.split('@')[0]))
            jobs.append((door, name, party, extra, path))
    print(f'{len(jobs)} cells to run', flush=True)

    def one(job):
        door, name, party, extra, path = job
        cmd = [a.godot, '--headless', '--path', ROOT, '--script', 'res://balance/descent.gd', '--',
               f'door={door}', f'runs={a.runs}', f'party={party}', f'out={path}', f'seed={a.seed + door * 1000}']
        if extra:
            cmd.append(extra)
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=7200)
        print(f'done d{door} {name}', flush=True)

    with ThreadPoolExecutor(a.workers) as ex:
        list(ex.map(one, jobs))


def report(a):
    res = {}
    for f in glob.glob(os.path.join(a.out, 'd*__*.jsonl')):
        door, cls, cell = os.path.basename(f)[:-6].split('__')
        R = [json.loads(l) for l in open(f) if l.strip()]
        if R:
            res[(int(door[1:]), cls, cell)] = (sum(r['outcome'] == 'victory' for r in R), len(R))
    flagged = []
    for door in sorted({d for d, _, _ in res}):
        print(f'\nDoor {door}')
        for cls in HEROES:
            row = {c: v for (d, k, c), v in res.items() if d == door and k == cls}
            if not row:
                continue
            on = {c: v[0] / v[1] for c, v in row.items() if c != 'off'}
            mid = st.median(on.values()) if on else 0
            off = row.get('off')
            print(f'  {cls:<13} middle {mid * 100:5.1f}%' + (f'   paths off {off[0] * 100 // off[1]}%' if off else ''))
            for c in sorted(on, key=on.get):
                d = (on[c] - mid) * 100
                mark = '  <-- flag' if abs(d) > 15 else ''
                if mark:
                    flagged.append((door, cls, c, on[c], d))
                kind = 'standard' if c.startswith('std-') else ('hybrid' if '-' in c else 'match')
                print(f'    {c:<28} {kind:<8} {row[c][0]:>3}/{row[c][1]:<3} {on[c] * 100:5.1f}%  {d:+5.1f}{mark}')
    print(f'\n{len(flagged)} cells more than 15 points off their calling\'s middle')
    for door, cls, c, r, d in sorted(flagged, key=lambda x: -abs(x[4])):
        print(f'  Door {door} {cls} {c}: {r * 100:.0f}% ({d:+.0f})')


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('mode', choices=['run', 'report'])
    p.add_argument('--doors', default='4,7,14')
    p.add_argument('--runs', type=int, default=20)
    p.add_argument('--seed', type=int, default=900)
    p.add_argument('--workers', type=int, default=2)
    p.add_argument('--godot', default='godot', help='the Godot 4.3 executable (on Windows, Godot_v4.3-stable_win64_console.exe)')
    p.add_argument('--only', default='', help='comma-separated cell prefixes, e.g. duelist,vessel__hearth')
    p.add_argument('--out', default=os.path.join(ROOT, 'balance', 'sweeps', 'paths'))
    a = p.parse_args()
    run(a) if a.mode == 'run' else report(a)
