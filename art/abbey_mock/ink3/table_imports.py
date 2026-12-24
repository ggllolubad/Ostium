"""table_imports.py <shop>: gives every picture of a table that has none yet its .import file, with the Almonry's options for the same kind (lossy .92, the move .85 without mipmaps, the flow lossless)."""
import glob, hashlib, os, random, re, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..'); D = 'assets/art/hub/tables/'; n = 0
like = lambda f: 'move/m03.webp' if re.match(r'move/m\d', f) else 'move/f03.webp' if re.match(r'move/f\d', f) else f if os.path.exists(os.path.join(R, D, 'almonry', f + '.import')) else 'table.webp'
for shop in sys.argv[1:]:
    for f in sorted(glob.glob(os.path.join(R, D, shop, '**/*.webp'), recursive=True) + glob.glob(os.path.join(R, D, shop, '**/*.png'), recursive=True)):
        if os.path.exists(f + '.import'): continue
        rel = os.path.relpath(f, os.path.join(R, D, shop)); t = like(rel); s = open(os.path.join(R, D, 'almonry', t + '.import')).read(); src = 'res://' + D + shop + '/' + rel; old = 'res://' + D + 'almonry/' + t
        s = s.replace(old, src).replace(os.path.basename(t) + '-' + hashlib.md5(old.encode()).hexdigest(), os.path.basename(rel) + '-' + hashlib.md5(src.encode()).hexdigest()); assert src in s and hashlib.md5(src.encode()).hexdigest() in s, rel
        s = re.sub(r'uid="uid://\w+"', 'uid="uid://%s"' % ''.join(random.choice('abcdefghijklmnopqrstuvwxy0123456789'[:34]) for _ in range(13)), s); open(f + '.import', 'w').write(s); n += 1
print(n, 'import files')
