"""What turns behind the great door (shaders/door_swirl.gdshader) is made of the worlds it may lead to: one view of each, the same that lives behind its own door in the church (assets/art/hub/vistas), brought to one light and laid in a sheet, three across and five down.
    python3 door_worlds.py        -> assets/art/ui/setting_out/worlds.webp"""
import json, os
import numpy as np
from PIL import Image, ImageFilter
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); W, H = 1152, 372
PICK = dict(drowned=0, mire=0, baths=0, pits=1, foundry=0, coast=0, fleet=0, rime=0, barrow=0, hive=0, spire=0, silence=2, pyre=0, garden=0, sky=2)      # which of its rooms says most of it; none with a black sun, a great eye or a moon in it: bent round the turn they were ovals that read as eyes (round 4)
if __name__ == '__main__':
    J = json.load(open(ROOT + '/data/worlds.json')); J = J.get('worlds', J); order = json.load(open(ROOT + '/data/story.json'))['order']; S = Image.new('RGB', (W * 3, H * 5))
    for i, w in enumerate(order):
        rs = [r for r in J[w]['rooms'] if os.path.exists(ROOT + '/assets/art/hub/vistas/%s.webp' % r)]; a = Image.open(ROOT + '/assets/art/hub/vistas/%s.webp' % rs[min(PICK.get(w, 0), len(rs) - 1)]).convert('RGB').resize((W, H), Image.LANCZOS); a = np.asarray(a, np.float32) / 255
        g = a.mean(-1, keepdims=True); k = .40 / max(g.mean(), .05); a = 1 - np.exp(-a * k * 1.25); g = a.mean(-1, keepdims=True); m = a.mean((0, 1)); m /= m.mean(); a = g + (a - g) * 1.55; a = a * (.55 + .45 * m ** 1.6); print(w, rs, round(float(k), 2))
        S.paste(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)), ((i % 3) * W, i // 3 * H))
    S.save(ROOT + '/assets/art/ui/setting_out/worlds.webp', quality=88, method=6); S.resize((1152, 620)).save('/tmp/worlds.jpg')
