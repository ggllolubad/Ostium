#!/usr/bin/env python3
"""Writes board/repo.json: a snapshot of the repository for the hub's Project tab."""
import collections, datetime, json, os, re, subprocess
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def git(*a): return subprocess.run(['git', '-C', R, *a], capture_output=True, text=True, timeout=120).stdout.strip()
MAIN = 'origin/living-ink'
URL = 'https://github.com/ggllolubad/ostium'

heads = [l.split('refs/heads/')[1] for l in git('ls-remote', '--heads', 'origin').splitlines()]
renders = sum(h.startswith('art-renders/') for h in heads)
WHAT = {'living-ink': 'The live game. Every push becomes a playtest build.',
        'sharp-4k': 'Art work at the sharp 4K standard.',
        'coop-names': 'Co-op: join by name and the party sign.',
        'cardart-workspace': 'Card art working branch, already merged into sharp-4k.',
        'lore-pass': 'Story and lore pass. Do not merge.',
        'eos-probe': 'Test of Epic Online Services.',
        'main': 'Older content generators.'}
branches = []
for h in heads:
    if h.startswith('art-renders/'): continue
    ref = 'origin/' + h
    if not git('rev-parse', '-q', '--verify', ref):  # not in this clone; fetching can pull gigabytes of renders
        branches.append({'name': h, 'what': WHAT.get(h, ''), 'date': '', 'last': '', 'ahead': None, 'behind': None}); continue
    d, _, s = git('log', '-1', '--format=%ad|%s', '--date=short', ref).partition('|')
    branches.append({'name': h, 'what': WHAT.get(h, ''), 'date': d, 'last': s,
                     'ahead': int(git('rev-list', '--count', f'{MAIN}..{ref}') or 0),
                     'behind': int(git('rev-list', '--count', f'{ref}..{MAIN}') or 0)})
branches.sort(key=lambda b: (b['name'] != 'living-ink', b['date']), reverse=False)
branches = branches[:1] + sorted(branches[1:], key=lambda b: b['date'], reverse=True)

per = collections.Counter(git('log', MAIN, '--format=%ad', '--date=short').split())
first, last = min(per), max(per)
day = datetime.date.fromisoformat(first); days = []
while day <= datetime.date.fromisoformat(last):
    days.append([day.isoformat(), per.get(day.isoformat(), 0)]); day += datetime.timedelta(1)

DIRS = {'assets': 'Art and sound the game loads', 'art': 'Art generators, sources and process guides',
        'scripts': 'Game code', 'data': 'Cards, foes, worlds, events and other numbers', 'tools': 'Build and helper scripts',
        'tests': 'Automated checks', 'docs': 'Design and release documents', 'balance': 'Balance simulator and reports',
        'scenes': 'Godot scenes', 'shaders': 'Drawing effects', '.github': 'Automated builds', 'build': 'Build files',
        '.claude': 'Claude settings'}
size = collections.Counter(); count = collections.Counter(); code = collections.defaultdict(lambda: [0, 0])
LANG = {'.gd': 'GDScript (game)', '.py': 'Python (art and tools)', '.js': 'JavaScript', '.gdshader': 'Shaders',
        '.md': 'Written docs', '.sh': 'Shell'}
for line in git('ls-tree', '-r', '-l', MAIN).splitlines():
    meta, path = line.split('\t', 1); n = int(meta.split()[3]) if meta.split()[3] != '-' else 0
    top = path.split('/')[0] if '/' in path else '(top level)'
    size[top] += n; count[top] += 1
    ext = os.path.splitext(path)[1]
    if ext in LANG and os.path.exists(os.path.join(R, path)):
        code[LANG[ext]][0] += 1
        with open(os.path.join(R, path), 'rb') as f: code[LANG[ext]][1] += f.read().count(b'\n')
folders = [{'name': k, 'what': DIRS.get(k, ''), 'files': count[k], 'mb': round(size[k] / 1e6, 1)}
           for k in sorted(size, key=size.get, reverse=True)]

changes = []
for rec in git('log', MAIN, '-200', '--grep=^Patch-Note: [^n]', '--format=%H%x01%ad%x01%s%x01%(trailers:key=Patch-Note,valueonly,separator=%x03)%x02', '--date=short').split('\x02'):
    if not rec.strip(): continue
    h, d, s, notes = rec.strip('\n').split('\x01')
    notes = [x.strip() for x in notes.split('\x03') if x.strip() and x.strip().lower() != 'none']
    if notes: changes.append({'date': d, 'title': s, 'notes': notes, 'url': f'{URL}/commit/{h}'})
    if len(changes) == 14: break

docs = []
for path in git('ls-tree', '-r', '--name-only', MAIN).splitlines():
    if not path.endswith('.md'): continue
    if path.startswith('docs/') or path in ('README.md', 'CLAUDE.md') or re.match(r'art/process/[A-Z_]+\.md$', path):
        group = 'Art process' if path.startswith('art/') else 'Design specs' if path.startswith('docs/design/') else 'Project'
        docs.append({'group': group, 'name': os.path.basename(path)[:-3].replace('_', ' '), 'url': f'{URL}/blob/living-ink/{path}'})

ver = re.search(r'application/short_version="([^"]+)"', open(R + '/export_presets.cfg').read())
json.dump({'taken': datetime.date.today().isoformat(), 'url': URL, 'version': ver.group(1) if ver else '',
           'commits': sum(per.values()), 'first': first, 'last': last, 'renders': renders, 'days': days,
           'branches': branches, 'folders': folders,
           'code': sorted([{'name': k, 'files': v[0], 'lines': v[1]} for k, v in code.items()], key=lambda x: -x['lines']),
           'changes': changes, 'docs': docs}, open(R + '/board/repo.json', 'w'), separators=(',', ':'), ensure_ascii=False)
