"""world_sweep.py: every world against a spread of companies at one door (Cole, 2026-12-02: worlds should demand
different approaches but sit close in overall difficulty across all teams).

  python3 balance/world_sweep.py run  [--door 1] [--runs 10] [--workers 2] [--out balance/sweeps/door1]
  python3 balance/world_sweep.py report [--out balance/sweeps/door1]

Each (company, world) pair is one balance/descent.gd process writing <out>/<company>__<world>.jsonl; finished pairs
are skipped on a rerun, so a sweep can be stopped and resumed. The report gives each world's clear rate averaged over
companies, the spread, and the weakest company-world pairs.
"""
import argparse, json, os, subprocess, sys, glob, statistics as st
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORLDS = list(json.load(open(os.path.join(ROOT, 'data', 'worlds.json'))).keys())
# Every calling at least three times, the Elementalist on four different courses, companies with and without one.
COMPANIES = {
    'A_bul_due_ele-fire': 'bulwark,duelist,elementalist:fire',
    'B_bul_ora_ele-frost': 'bulwark,oracle,elementalist:frost',
    'C_ves_due_ele-light': 'vessel,duelist,elementalist:lightning',
    'D_hex_alc_ele-void': 'hexweaver,alchemist,elementalist:void',
    'E_bul_due_hex': 'bulwark,duelist,hexweaver',
    'F_ves_alc_ora': 'vessel,alchemist,oracle',
    'G_due_hex_alc': 'duelist,hexweaver,alchemist',
    'H_bul_ves_ora': 'bulwark,vessel,oracle',
}


def run(a):
    os.makedirs(a.out, exist_ok=True)
    jobs = []
    for ck, party in COMPANIES.items():
        if a.only and ck not in a.only.split(','):
            continue
        for w in WORLDS:
            if a.worlds and w not in a.worlds.split(','):
                continue
            path = os.path.join(a.out, f'{ck}__{w}.jsonl')
            if os.path.exists(path) and sum(1 for _ in open(path)) >= a.runs:
                continue
            jobs.append((ck, party, w, path))
    print(f'{len(jobs)} pairs to run', flush=True)

    def one(job):
        ck, party, w, path = job
        cmd = [a.godot, '--headless', '--path', ROOT, '--script', 'res://balance/descent.gd', '--',
               f'door={a.door}', f'runs={a.runs}', f'party={party}', f'world={w}', f'out={path}', f'seed={a.seed}', f'adapt={a.adapt}'] + a.extra.split()
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=3600)
        print(f'done {ck} {w}', flush=True)

    with ThreadPoolExecutor(a.workers) as ex:
        list(ex.map(one, jobs))


def report(a):
    cells = {}
    for f in glob.glob(os.path.join(a.out, '*.jsonl')):
        ck, w = os.path.basename(f)[:-6].split('__')
        R = [json.loads(l) for l in open(f) if l.strip()]
        if R:
            cells[(ck, w)] = (sum(r['outcome'] == 'victory' for r in R), len(R))
    comps = sorted({c for c, _ in cells})
    worlds = sorted({w for _, w in cells}, key=WORLDS.index)
    print(f"{'world':<9}" + ''.join(f'{c[:1]:>5}' for c in comps) + '   mean')
    means = {}
    for w in worlds:
        rates = [cells[(c, w)][0] / cells[(c, w)][1] for c in comps if (c, w) in cells]
        means[w] = st.mean(rates)
        print(f'{w:<9}' + ''.join(f"{(cells[(c, w)][0] * 100 // cells[(c, w)][1]) if (c, w) in cells else '':>5}" for c in comps) + f'   {means[w] * 100:5.1f}')
    print(f"{'company':<9}" + ''.join(f"{st.mean(cells[(c, w)][0] / cells[(c, w)][1] for w in worlds if (c, w) in cells) * 100:5.0f}" for c in comps))
    allm = st.mean(means.values())
    print(f'\noverall {allm * 100:.1f}%  world spread {min(means.values()) * 100:.0f}..{max(means.values()) * 100:.0f}')
    for w in sorted(means, key=means.get):
        print(f'  {w:<9} {means[w] * 100:5.1f}  ({(means[w] - allm) * 100:+.1f})')
    weak = sorted(cells.items(), key=lambda kv: kv[1][0] / kv[1][1])[:12]
    print('\nweakest pairs:', ', '.join(f'{c[:1]}/{w} {v[0]}/{v[1]}' for (c, w), v in weak))
    print('companies:', ', '.join(f'{c[:1]}={c[2:]}' for c in comps))


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('mode', choices=['run', 'report'])
    p.add_argument('--door', type=int, default=1)
    p.add_argument('--runs', type=int, default=10)
    p.add_argument('--seed', type=int, default=100)
    p.add_argument('--workers', type=int, default=2)
    p.add_argument('--godot', default='godot', help='the Godot 4.3 executable (on Windows, the path to Godot_v4.3-stable_win64_console.exe)')
    p.add_argument('--adapt', type=int, default=0, help='1: the Elementalist starts on the ruler\'s weakness')
    p.add_argument('--extra', default='', help='more descent.gd args, space-separated (e.g. "dmg=1.15 foe=1.1" for lever tests)')
    p.add_argument('--worlds', default='', help='comma-separated world keys to sweep (default: all)')
    p.add_argument('--only', default='', help='comma-separated company keys (e.g. A_bul_due_ele-fire)')
    p.add_argument('--out', default=os.path.join(ROOT, 'balance', 'sweeps', 'door1'))
    a = p.parse_args()
    run(a) if a.mode == 'run' else report(a)
