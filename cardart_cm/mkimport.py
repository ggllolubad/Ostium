#!/usr/bin/env python3
# mkimport.py: new card pictures get the .import file every other card has (lossy 0.92, its own uid), so the build imports them the same way.
import glob, hashlib, os, random, re
D = '/home/claude/ostium/assets/art/cards/'; T = open(D + 'el_spark_fire.jpg.import').read()
R = 'res://assets/art/cards/'; md = lambda n: hashlib.md5((R + n).encode()).hexdigest()
assert md('el_spark_fire.jpg') in T, 'hash rule changed'
used = set(re.findall(r'uid://(\w+)', ''.join(open(f).read() for f in glob.glob(D + '*.import'))))
for p in sorted(glob.glob(D + '*.jpg')):
    n = os.path.basename(p)
    if os.path.exists(p + '.import'): continue
    while True:
        u = 'c' + ''.join(random.choice('abcdefghijklmnopqrstuvwxy012345678') for _ in range(12))
        if u not in used: used.add(u); break
    t = T.replace(md('el_spark_fire.jpg'), md(n)).replace('el_spark_fire.jpg', n); t = re.sub(r'uid://\w+', 'uid://' + u, t); open(p + '.import', 'w').write(t); print('made', n)
