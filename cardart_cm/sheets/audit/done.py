#!/usr/bin/env python3
# done.py <source dir, e.g. out/pv> <id>...: point ship_rerender.json at the passed renders and drop their rows from QUEUE.tsv
import sys, json
CM = '/home/claude/cardart_cm/'; src, ids = sys.argv[1], sys.argv[2:]
R = json.load(open(CM + 'ship_rerender.json')); R.update({k: f'{src}/{k}.jpg' for k in ids}); json.dump(R, open(CM + 'ship_rerender.json', 'w'), indent=0)
q = CM + 'sheets/audit/QUEUE.tsv'; L = open(q).read().split('\n'); K = [l for l in L if l.startswith('#') or not l or l.split('\t')[1] not in ids]; open(q, 'w').write('\n'.join(K))
print('queue', len(L) - 1, '->', len(K) - 1)
