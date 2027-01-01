#!/usr/bin/env python3
"""grader_briefs.py <out folder> A=<piece>,<piece> B=<piece>,...: fills GRADER_BRIEF.md in for the menus, one file a grader (brief_A.md, ...), from grades/menus/LIST.md. Pieces are named as in the list's first column.
   What each grader was told besides (round 4): "Your brief is the file <brief>. Read it first and follow it word for word. Work in <clone> (all paths in the brief are relative to it; the anchor deck is at art/process/shots/menus_all/vulkan-1600x1000/anchor/deck.jpg).
   Films are 24 frames a second; take their frames out of the mp4 with ffmpeg or OpenCV. Look only: do not change any file in the repository, do not read git history, chat handovers or earlier rounds of grades (art/process/grades/menus/round*.md), and run no game.
   You may crop or enlarge pictures with Python into <folder>/A/. Write your full answer to <folder>/A.md in the brief's format, and end by replying with the grade line of each piece and the fault to mend first." """
import os, sys
R = os.path.dirname(os.path.abspath(__file__)) + '/../'; out = sys.argv[1]; os.makedirs(out, exist_ok=True)
q = '\n'.join(l[2:] if l.startswith('> ') else l[1:] for l in open(R + 'GRADER_BRIEF.md').read().split('\n') if l.startswith('>')); L = open(R + 'grades/menus/LIST.md').read()
rows = {r.split('|')[1].strip(): r for r in L.split('\n') if r.startswith('| ') and not r.startswith('| Piece')}; head = L[:L.index('| Piece')]; tail = L[L.index('Not graded here'):]; i = tail.index('Anchors:')
for a in sys.argv[2:]:
    g, n = a.split('=', 1); N = []
    for w in n.split(','): N.append(w.strip()) if not N or N[-1] in rows else N.__setitem__(-1, N[-1] + ', ' + w.strip())      # a piece's own name may hold a comma ("Great door, standing")
    assert all(x in rows for x in N), [x for x in N if x not in rows]
    t = q.replace('<list, each with the path of its picture or film and how it is reached in the game>', '\n' + head.split('\n', 1)[1].strip() + '\n\n| Piece | Files | What it is meant to be |\n|---|---|---|\n' + '\n'.join(rows[k] for k in N) + '\n\n' + tail[:i].strip() + '\n')
    open(f'{out}/brief_{g}.md', 'w').write(t.replace('<paths, from section 1 of GRADING.md>', tail[i + 9:].strip()).replace('<what it is meant to be, one line each>', 'the third column of the list')); print(g, N)
