"""How The Empty Sickbed would be played (mockup, 2026-12-30, for Cole's "How would interaction look like this?"). Not in the game.
    WAY_HZ=372 WAY_IDS=ids.npz python3 wayside_mock.py wA.png 1.5;  WAY_HZ=372 WAY_GONE=salve python3 wayside_mock.py wB.png 1.5
    python3 wayside_play.py wA.png wB.png ids.npz camp_tend_shot.jpg outdir
The words lie on what they are written on: each is set flat on a plane of the scene (floor, mattress, chest) and seen through the scene's own eye. Numbers are proposals, not simulated.
The company's strip is the camp's own, from a picture of the game."""
import os, subprocess, sys
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
import table_cam as tc
R = '/home/claude/ostium'; W, H = 1600, 1000; A = lambda *a: np.array(a, float)
cam = tc.Cam(cx=0, cz=-.42, E=1.62, HZ=372, FL=1640, th=0., ph=.262)
F = {k: (lambda n: lambda s: ImageFont.truetype(f'{R}/assets/fonts/{n}', s))(n) for k, n in (('sc', 'IMFeENsc28P.ttf'), ('it', 'IMFeENit28P.ttf'))}
load = lambda p: cv2.resize(np.asarray(Image.open(p).convert('RGB')), (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
a, b = load(sys.argv[1]), load(sys.argv[2]); ids = np.load(sys.argv[3]); M = {k: cv2.resize(ids[k].astype(np.float32), (W, H), interpolation=cv2.INTER_AREA) for k in ids}; out = sys.argv[5]
GOLD, PALE, INK = (240, 204, 120), (240, 230, 208), (44, 26, 16)


def flat(lines, o, u, v, size, tall=1.0, ss=4, mark=True):
    """lines [(words, face, relative size, colour)] centred on the world point o, along u, coming down along v; size: metres a line is high. -> rgba over the whole picture"""
    f = [F[k](int(40 * r)) for _, k, r, _ in lines]; w = int(max(ft.getlength(t) for ft, (t, *_) in zip(f, lines))) + 90; hs = [int(56 * r) for _, _, r, _ in lines]; im = Image.new('RGBA', (w * 2, sum(hs) * 2 + 40), (0, 0, 0, 0)); d = ImageDraw.Draw(im); y = 10
    for (t, k, r, c), h in zip(lines, hs): 
        ft = F[k](int(80 * r)); d.text((w, y), t, font=ft, fill=c + (255,), anchor='ma', stroke_width=1 if k == 'sc' else 0, stroke_fill=c + (255,)); hw = ft.getlength(t) / 2
        if mark and k == 'sc' and t.strip():      # the same sign before everything that can be pressed: the page's red lozenge
            x, m_ = w - hw - 34, y + int(48 * r); d.polygon([(x - 15, m_), (x, m_ - 15), (x + 15, m_), (x, m_ + 15)], fill=(255, 132, 84, 255) if c != INK else (190, 40, 24, 255))
        y += h * 2
    m = size / 112; q = np.array([[0, 0], [im.width, 0], [im.width, im.height], [0, im.height]], np.float32); P = [cam.stage(o + u * (x - w) * m + v * y_ * m * tall) for x, y_ in q]
    X = cv2.getPerspectiveTransform(q, np.array(P, np.float32) * ss); arr = np.asarray(im).astype(np.float32) / 255; arr[..., :3] *= arr[..., 3:]
    big = cv2.warpPerspective(arr, X, (W * ss, H * ss), flags=cv2.INTER_AREA); return cv2.resize(big, (W, H), interpolation=cv2.INTER_AREA)


def paint(im, t, k=1.0):
    """light letters are paint: they take the ground's roughness; dark ones are ink and darken it (the laws of shaders/painted.gdshader)"""
    al = t[..., 3:]; c = t[..., :3] / np.maximum(al, 1e-4); lum = lambda x: x @ np.array([.3, .55, .15], np.float32); s = cv2.GaussianBlur(im, (0, 0), 5); rough = np.clip(lum(im) / np.maximum(lum(s), .02), .55, 1.45)[..., None]; li = np.clip((lum(c) - .34) / .28, 0, 1)[..., None]
    sh = cv2.GaussianBlur(al[..., 0], (0, 0), 3.2)[..., None] * li; im = im * (1 - .62 * sh * k)      # the ground a shade darker round light words
    return im * (1 - al * k) + (im * np.minimum(c * 1.32, 1) * (1 - li) + c * (1 + .55 * (rough - 1)) * np.clip(.80 + .7 * lum(s)[..., None], .8, 1.08) * li) * al * k


def glow(im, n, k):
    """pointed at: the company's light is brought to it, and its edge toward the light goes warm"""
    m = M[n][..., None]; near = cv2.GaussianBlur(M[n], (0, 0), 26)[..., None]; e = np.clip(m[..., 0] - cv2.GaussianBlur(np.roll(M[n], (3, 4), (0, 1)), (0, 0), 2.0), 0, 1)[..., None]
    return im * (1 + (.80 * m + .30 * near) * k * np.clip(1 - im.max(2, keepdims=True), 0, 1) ** .8) + np.array([1., .62, .28], np.float32) * e * (.12 + im) * .8 * k


UP = A(1, 0, 0), A(0, 0, -1); cr = np.radians(-17); CU = A(np.cos(cr), 0, -np.sin(cr)); CV = A(-np.sin(cr), 0, -np.cos(cr)); r5 = np.radians(5); BU, BV = A(np.cos(r5), 0, -np.sin(r5)), A(-np.sin(r5), 0, -np.cos(r5)); co = A(1.18, .012, 2.84)
turn = lambda a: (A(np.cos(np.radians(a)), 0, -np.sin(np.radians(a))), A(-np.sin(np.radians(a)), 0, -np.cos(np.radians(a))))      # a caption of the floor lies on one flag, not quite square to us
WORDS = {      # name, what it does; where: plane point, along, down
    'bed': ([('Sit a While', 'sc', 1, INK)], [('every hero sheds 10 stress', 'it', .86, INK)], A(-1.035, .290, 3.435), BU, BV, .122, 1.35),
    'bottle': ([('The Last Bottle', 'sc', 1, GOLD)], [('one hero heals 30%', 'it', .86, PALE)], A(.125, .014, 2.075), *turn(2.5), .080, 1.5),
    'salve': ([('Salve and Linen', 'sc', 1, GOLD)], [('every hero heals 15%', 'it', .86, PALE)], A(.625, .014, 2.075), *turn(-2.5), .080, 1.5),
    'chest': ([('Search  the  Chest', 'sc', 1, GOLD)], [('find 1 Medicine', 'it', .92, PALE)], co + A(0, .318, 0) + CU * .022 - CV * .225, CU, CV, .079, 1.45)}
SP = {k: (flat(n, o, u, v, s, t), flat([(' ', 'sc', 1, INK)] + d, o, u, v, s, t)) for k, (n, d, o, u, v, s, t) in WORDS.items()}


def over(im, draw):
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); draw(ImageDraw.Draw(L), L); t = np.asarray(L).astype(np.float32) / 255; sh = cv2.GaussianBlur(t[..., 3], (0, 0), 2.5)[..., None]; im = im * (1 - .75 * sh); return im * (1 - t[..., 3:]) + t[..., :3] * t[..., 3:]


strip = np.asarray(Image.open(sys.argv[4]).convert('RGB').crop((0, 880, 820, 1000))).astype(np.float32) / 255; q_ = np.clip((np.arange(820) - 366) / 26., 0, 1) * (np.arange(820) < 394); strip[:, :, :] = strip * (1 - q_[None, :, None]) + cv2.GaussianBlur(strip, (0, 0), 14) * .45 * q_[None, :, None]; BARS = ((127, 39, 48, 7), (395, 15, 31, 5), (662, 10, 34, 5))      # where a bar begins, hp, most, gain


def company(k):
    """the strip, with k (0 to 1) of the healing done"""
    s = strip.copy()
    if k <= 0: return s
    im = Image.fromarray((s * 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    for x, hp, mx, g in BARS:
        x0, x1 = x + 6, x + 68; f = lambda v: int(x0 + (x1 - x0) * v / mx); cs = im.crop((x0 + 6, 44, x0 + 7, 59)).resize((max(1, f(hp + g * k) - x0 - 6), 15)); im.paste(cs, (x0 + 6, 44)); d.rectangle((x + 100, 38, x + 156, 63), fill=im.getpixel((x + 104, 35))); d.text((x + 106, 51), f'{int(round(hp + g * k))}/{mx}', font=F['it'](23), fill=(150, 220, 130) if k < 1 else (232, 222, 200), anchor='lm')
    return np.asarray(im).astype(np.float32) / 255


hand = Image.open(R + '/assets/art/ui/ink/hand_r.png').convert('RGBA'); hand = hand.resize((44, int(44 * hand.height / hand.width)), Image.LANCZOS); hand = Image.fromarray(np.dstack([np.full(np.asarray(hand).shape[:2] + (3,), 1, np.uint8) * np.array([240, 230, 208], np.uint8), np.asarray(hand)[..., 3]]))
WALL = lambda ls: flat([('The Empty Sickbed', 'sc', 1.25, GOLD)] + [(t, 'it', .82, PALE) for t in ls], A(.505, 1.300, 5.80), A(1, 0, 0), A(0, -1, 0), .150, 1.0, mark=False)      # written on the wall of the hollow, between the spout and the jamb
SAY = {2: WALL(['Somebody nursed the wounded here,', 'and left in a hurry. Most of it is gone.', 'There is time to take two things.']), 1: WALL(['There is time for one thing more.'])}


def frame(hot={}, gone=0.0, left=2, words=1.0, heal=0.0, cur=None, press=0.0, walk=0.0):
    """hot: name -> how much it is pointed at; gone: how far the salve has been taken; left: how many may still be taken"""
    im = a * (1 - gone) + b * gone; y = np.linspace(0, 1, H)[:, None, None]
    for n, k in hot.items():
        if n in M: im = glow(im, n, k * (1 - gone if n == 'salve' else 1))
    im = im * (1 - .62 * np.clip((y - .88) / .10, 0, 1))
    im = paint(im, SAY[left], words)
    for n, (nm, de) in SP.items():
        k = words * ((1 - gone) if n == 'salve' else 1); im = paint(im, nm, k * .96)
        if hot.get(n, 0) > 0: im = paint(im, de, k * hot[n])
    s = company(heal); h, w = int(strip.shape[0] * .86), int(strip.shape[1] * .86); s = cv2.resize(s, (w, h), interpolation=cv2.INTER_AREA); al = np.ones((h, w, 1), np.float32); al[:26] *= np.linspace(0, 1, 26)[:, None, None]; al[:, -14:] *= np.linspace(1, 0, 14)[None, :, None]; im[H - h:, :w] = im[H - h:, :w] * (1 - al) + s * al
    def ui(d, L):
        c = GOLD if walk > .5 else PALE; L.alpha_composite(hand, (1372, 938)); d.text((1424, 948), 'Walk on', font=F['it'](32), fill=c + (255,), anchor='lm')
        if 0 < heal < 1.01:
            for x, hp, mx, g in BARS: d.text((int((x + 118) * .86), H - h + 2 - int(16 * min(heal, 1))), f'+{g}', font=F['it'](26), fill=(160, 226, 136, int(255 * np.clip(2.2 - heal * 1.2, 0, 1))), anchor='mm')
    im = over(np.clip(im, 0, 1), ui)
    if cur is not None:
        q = A(*cur); z = 1 - .12 * press; P = [tuple(q + A(*p) * z) for p in ((0, 0), (0, 27), (6.5, 21), (11, 31), (16, 29), (11.5, 19.5), (20, 19))]
        def pt(d, L): d.polygon(P, fill=(236, 224, 196, 255), outline=(30, 18, 12, 255), width=2)
        im = over(im, pt)
    return (np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)


if __name__ == '__main__':
    os.makedirs(out, exist_ok=True); sv = lambda n, **k: Image.fromarray(frame(**k)).save(f'{out}/{n}', quality=93)
    sv('sickbed_1_pointing.jpg', hot={'salve': 1.}, cur=(1010, 818)); sv('sickbed_2_taken.jpg', gone=1., left=1, heal=1., hot={'bed': 1.}, cur=(330, 612))
    if '--film' in sys.argv:
        N = 24; ez = lambda t: float(np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))); p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(N), '-i', '-', '-c:v', 'libx264', '-crf', '19', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', f'{out}/sickbed_how_it_plays.mp4'], stdin=subprocess.PIPE)
        way = [(0, 700, 940), (1.6, 700, 940), (2.3, 850, 790), (3.3, 850, 790), (3.9, 1010, 818), (6.6, 1010, 818), (7.6, 330, 612), (9.6, 330, 612), (10.4, 1330, 650), (12.0, 1330, 650)]
        spans = {'bottle': (2.15, 3.45), 'salve': (3.75, 5.3), 'bed': (7.35, 9.75), 'chest': (10.2, 99)}; last = None
        for i in range(12 * N):
            t = i / N; j = max(k for k in range(len(way)) if way[k][0] <= t); q0, q1 = way[j], way[min(j + 1, len(way) - 1)]; u = ez((t - q0[0]) / max(q1[0] - q0[0], 1e-3)); cur = (q0[1] + (q1[1] - q0[1]) * u, q0[2] + (q1[2] - q0[2]) * u)
            hot = {n: v for n, (s0, s1) in spans.items() if (v := round(min(ez((t - s0) / .18), 1 - ez((t - s1) / .18)), 3)) > 0}; key = dict(hot=hot, gone=round(ez((t - 5.2) / .5), 3), left=2 if t < 5.2 else 1, heal=round(float(np.clip((t - 5.5) / 1.0, 0, 1.)) * (1 if t < 7.4 else 1.02), 3), words=round(ez((t - .3) / .7), 3), cur=(round(cur[0], 1), round(cur[1], 1)), press=1. if 5.0 < t < 5.2 else 0.)
            if last is None or last[0] != key: last = (key, frame(**key))
            p.stdin.write(last[1].tobytes())
        p.stdin.close(); p.wait()
