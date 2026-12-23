"""rooms_sheet.py out.jpg room [room ...] [--w 1000]: the three layers of each room laid together, two across, as the fight shows them (without fighters)"""
import os, sys
from PIL import Image
A = sys.argv[1:]; W = int(A.pop(A.index('--w') + 1)) if '--w' in A else 1000; A = [a for a in A if a != '--w']; R = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../../..') + '/assets/art/rooms/'
def comp(r):
    a = Image.open(R + r + '_far.webp').convert('RGBA')
    for l in ('mid', 'fore'):
        if os.path.exists(R + f'{r}_{l}.webp'): b = Image.open(R + f'{r}_{l}.webp').convert('RGBA'); a = Image.alpha_composite(a, b if b.size == a.size else b.resize(a.size))
    return a.convert('RGB')
if __name__ == '__main__':
    H = W * 480 // 1480; rs = A[1:]; o = Image.new('RGB', (2 * W, (len(rs) + 1) // 2 * H))
    for i, r in enumerate(rs): o.paste(comp(r).resize((W, H), Image.LANCZOS), ((i % 2) * W, (i // 2) * H))
    o.save(A[0], quality=88)
