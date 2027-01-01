#!/usr/bin/env python3
"""final_list.py: the closed list of faults of the menus (Cole, 2027-01-01: "use a fixed list"), drawn from grades/menus/round4.md -> grades/menus/FINAL_LIST.md. Every fault keeps its number (PREPARE 1 ...), as round 4 wrote it.
Run once; afterwards only the boxes are changed: python3 final_list.py <PIECE> <numbers> [x|~|-] ["why"]      x mended (by its maker), ~ left as it is (why), - open again."""
import os, re, sys
R = os.path.dirname(os.path.abspath(__file__)) + '/../grades/menus/'; F = R + 'FINAL_LIST.md'
P = {'Prepare for descent': 'PREPARE', 'Starting deck': 'DECK', 'Press on': 'PRESS', 'Endless table': 'ENDLESS', 'Great door, standing': 'DOOR', 'Path choice': 'PATH', 'Level-up': 'LEVEL', 'Event cards': 'CARDS', 'Strike a card': 'STRIKE', 'Upgrade a card': 'UPGRADE', 'Waystone': 'WAYSTONE', 'Homecoming': 'HOME', 'Defeat': 'DEFEAT', 'New cards': 'SEALS', 'Finds of the hidden cache': 'CACHE', 'Finds of the shrine': 'SHRINE', 'Great door, unlocking': 'UNLOCK'}
HEAD = """# The menus' closed list (Cole, 2027-01-01)
A screen is finished by this list and no other. It holds every fault round 4 named (rounds 1 to 3 were gone over before it). The next grader goes through it number by number, and adds **only what a player would notice at normal size**, in play. No fresh search.
A screen passes (A-) when everything on its list is mended or Cole has let it stand, and the grader has added nothing.
Boxes are the maker's own word, not a grade: `[x]` mended, `[~]` left as it is, with the reason, `[ ]` open. A grader gets the list without the boxes (`grader_briefs.py --final`).
Places are in the pictures of round 4 (1600 x 1000 unless a size is named).
"""
def make():
    cur, on, out = None, False, {}
    for l in open(R + 'round4.md').read().split('\n'):
        for n in P:
            if re.match(r'^(#+ \d+\. )?' + re.escape(n) + r'\b', l) and ('B' in l or 'C' in l or l.startswith('#')): cur, on = n, True
        if re.match(r'^#+ (Mend first|The one fault|Could not)', l): on = False
        m = re.match(r'^(\d+)\. (.*)', l)
        if on and m: out.setdefault(cur, []).append(re.sub(r'^(FAULT[.,]? ?|F\. )', '', m.group(2)))
    s = HEAD
    for n, k in P.items(): s += f'\n## {n} ({k})\n' + ''.join(f'- [ ] **{k} {i + 1}.** {t}\n' for i, t in enumerate(out[n]))
    open(F, 'w').write(s); print({P[k]: len(v) for k, v in out.items()})
def rows(bare=False):
    """the list by piece, for a grader: no boxes, no reasons"""
    D, cur = {}, None
    for l in open(F).read().split('\n'):
        m = re.match(r'^## (.*) \(', l)
        if m: cur = m.group(1); D[cur] = []
        elif cur and l.startswith('- ['): D[cur].append('- ' + re.sub(r' \*\(.*\)\*$', '', l[6:]))
    return D
if __name__ == '__main__':
    if len(sys.argv) == 1: make(); sys.exit()
    k, ns, b = sys.argv[1], sys.argv[2].split(','), (sys.argv[3] if len(sys.argv) > 3 else 'x'); why = sys.argv[4] if len(sys.argv) > 4 else ''; s = open(F).read()
    for n in ns: s, c = re.subn(r'^- \[.\] (\*\*%s %s\.\*\* .*?)( \*\(.*\)\*)?$' % (k, n), lambda m: '- [%s] %s%s' % (b if b != '-' else ' ', m.group(1), ' *(%s)*' % why if why else ''), s, flags=re.M); assert c == 1, (k, n, c)
    open(F, 'w').write(s)
