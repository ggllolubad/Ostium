"""Ostium's app icon (exe, taskbar, Dock, itch app): a Gothic stone portal, its oak door ajar, candlelight spilling over
the threshold and a hooded hero stepping through, back to us. Ostium means door; the one bright gap in a dark arch is
the read that survives down to 16 px.

    python3 art/icon/icon.py [out_dir]   # icon.png (512), icon.ico (16..256), icon_mac.png (1024) into assets/

Drawings: `full` (128 px and up: voussoirs, hatching, iron, the hero and his shadow), `small` (32..64 px: one order of
stone, the door and the light, heavy ink) and `tiny` (16, 24 px: the same, full-bleed plate with no gilt). The Mac
icon is the full drawing on Apple's grid (an 824 px plate in 1024 with a soft shadow) so it sits right in the Dock.
Rendered by Chromium (Playwright), then reduced. Cole, 2026-12-04: the first icon read as flat beside the game's art;
revised after an art-critic pass (one light source, darker stone, iron rim, the hero in the doorway).
"""
import math, os, io, sys, random
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
INK = "#1a110b"


def arch_pts(x0, x1, ys, ya, n=40):
    """Points of a two-centred pointed arch from the left springing (x0, ys) over the apex (mid, ya) to (x1, ys)."""
    cx = (x0 + x1) / 2
    h = ys - ya
    w = (x1 - x0) / 2
    R = (w * w + h * h) / (2 * w)               # each arc's centre sits on the springing line, R from the far side
    c_left = x0 + R
    c_right = x1 - R
    a_top = math.atan2(h, cx - c_left)          # angle of the apex seen from the left centre (over 90 degrees)
    left = []   # left arc, from its springing (angle pi) up to the apex
    for i in range(n + 1):
        a = math.pi + (a_top - math.pi) * i / n
        left.append((c_left + R * math.cos(a), ys - R * math.sin(a)))
    right = []  # right arc, the mirror: from the apex (angle pi - a_top) down to its springing (angle 0)
    for i in range(n + 1):
        a = (math.pi - a_top) * (1 - i / n)
        right.append((c_right + R * math.cos(a), ys - R * math.sin(a)))
    return left + right[1:]


def path(pts, close=True):
    d = "M" + " L".join("%.1f,%.1f" % p for p in pts)
    return d + (" Z" if close else "")


DEFS = """<defs>
  <radialGradient id="plate" cx="50%" cy="58%" r="62%">
    <stop offset="0" stop-color="#3b2a1d"/><stop offset="0.65" stop-color="#1f150e"/><stop offset="1" stop-color="#0d0805"/>
  </radialGradient>
  <linearGradient id="stone" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#5a5246"/><stop offset="0.45" stop-color="#8f8470"/><stop offset="0.62" stop-color="#9c907a"/><stop offset="1" stop-color="#4e473d"/>
  </linearGradient>
  <linearGradient id="stone2" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#3f392f"/><stop offset="0.5" stop-color="#6e6556"/><stop offset="1" stop-color="#3a342b"/>
  </linearGradient>
  <radialGradient id="glow" cx="60%" cy="64%" r="72%">
    <stop offset="0" stop-color="#fff3c4"/><stop offset="0.28" stop-color="#ffd27a"/><stop offset="0.62" stop-color="#e08a2a"/><stop offset="1" stop-color="#7a3a10"/>
  </radialGradient>
  <linearGradient id="spill" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffd98a" stop-opacity="0.9"/><stop offset="1" stop-color="#e3902e" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="oak" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#22130a"/><stop offset="0.7" stop-color="#432612"/><stop offset="1" stop-color="#5e371a"/>
  </linearGradient>
  <linearGradient id="edge" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#a8642a"/><stop offset="1" stop-color="#d9954a"/>
  </linearGradient>
  <radialGradient id="halo" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="#ffcf75" stop-opacity="0.42"/><stop offset="1" stop-color="#ffcf75" stop-opacity="0"/>
  </radialGradient>
  <pattern id="hatchA" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
    <line x1="0" y1="0" x2="0" y2="10" stroke="#120b06" stroke-width="2.6" stroke-opacity="0.6"/></pattern>
  <pattern id="hatchB" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
    <line x1="0" y1="0" x2="0" y2="16" stroke="#120b06" stroke-width="2.4" stroke-opacity="0.45"/></pattern>
  <pattern id="hatchX" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(55)">
    <line x1="0" y1="0" x2="0" y2="10" stroke="#120b06" stroke-width="2.4" stroke-opacity="0.5"/></pattern>
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n"/>
    <feColorMatrix type="saturate" values="0" in="n" result="g"/>
    <feComponentTransfer in="g" result="g2"><feFuncA type="table" tableValues="0 0.18"/></feComponentTransfer>
    <feComposite in="g2" in2="SourceGraphic" operator="in"/>
  </filter>
  <filter id="soft2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="soft3" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>
"""


def svg(kind="full"):
    """kind: "full", "small" (32..64 px) or "tiny" (16, 24 px)."""
    small = kind != "full"
    S = 1024
    ys, ybot = 500, 868               # springing line, threshold
    if small:
        I = (300, 724, 230)           # one order of stone only, a bigger opening
        O = (220, 804, 128)
        M = None
    else:
        O = (250, 774, 150)
        M = (296, 728, 206)
        I = (342, 682, 262)
    outer = arch_pts(O[0], O[1], ys, O[2])
    inner = arch_pts(I[0], I[1], ys, I[2])
    mid = arch_pts(M[0], M[1], ys, M[2]) if M else None
    outer_p = [(O[0], ybot)] + outer + [(O[1], ybot)]
    inner_p = [(I[0], ybot)] + inner + [(I[1], ybot)]
    mid_p = [(M[0], ybot)] + mid + [(M[1], ybot)] if M else None
    w_ink = 10 if not small else 26

    # the plate: full drawing in an iron band with a gilt keyline; tiny sizes full-bleed with a bronze edge
    if kind == "tiny":
        px, pw, prx = 24, 976, 220
    else:
        px, pw, prx = 56, 912, 196
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{S}" height="{S}" viewBox="0 0 {S} {S}">', DEFS,
           f'<clipPath id="plateclip"><rect x="{px}" y="{px}" width="{pw}" height="{pw}" rx="{prx}"/></clipPath>',
           f'<clipPath id="open"><path d="{path(inner_p)}"/></clipPath>', "</defs>"]
    if kind == "tiny":
        out.append(f'<rect x="{px}" y="{px}" width="{pw}" height="{pw}" rx="{prx}" fill="#6b5434"/>')
        out.append(f'<rect x="{px+24}" y="{px+24}" width="{pw-48}" height="{pw-48}" rx="{prx-20}" fill="url(#plate)"/>')
    else:
        out.append(f'<rect x="{px-16}" y="{px-16}" width="{pw+32}" height="{pw+32}" rx="{prx+14}" fill="#1f1c19"/>')
        out.append(f'<rect x="{px}" y="{px}" width="{pw}" height="{pw}" rx="{prx}" fill="url(#plate)"/>')
    out.append('<g clip-path="url(#plateclip)">')

    # the wall: dark ashlar, blocks of uneven width, a few chips
    if not small:
        rnd = random.Random(11)
        y = 64
        while y < ybot + 10:
            h = 70 + rnd.randint(-6, 6)
            x = 40 - rnd.randint(0, 120)
            while x < 1000:
                bw = rnd.randint(110, 170)
                out.append(f'<rect x="{x+3}" y="{y+3}" width="{bw-6}" height="{h-6}" rx="1" fill="#241d17" stroke="{INK}" stroke-width="3" stroke-opacity="0.5"/>')
                if rnd.random() < 0.28:   # a chip: two or three short ink strokes off a corner
                    cx0, cy0 = x + rnd.randint(14, bw - 30), y + rnd.randint(10, h - 20)
                    out.append(f'<path d="M{cx0},{cy0} l{rnd.randint(8,16)},{rnd.randint(-6,6)} l{rnd.randint(4,10)},{rnd.randint(4,12)}" '
                               f'stroke="{INK}" stroke-width="2.5" fill="none" stroke-opacity="0.55"/>')
                x += bw
            y += h
        out.append('<rect x="0" y="0" width="1024" height="1024" fill="url(#plate)" opacity="0.75"/>')
    # warm halo round the doorway
    out.append(f'<ellipse cx="540" cy="620" rx="{320 if not small else 380}" ry="360" fill="url(#halo)"/>')
    # floor; the light only passes the gap between the door's edge and the right jamb
    out.append(f'<rect x="0" y="{ybot}" width="1024" height="160" fill="#170f09"/>')
    gap_l = I[0] + 150
    sp = [(gap_l, ybot), (I[1], ybot), (I[1] + 180, 1000), (gap_l - 24, 1000)]
    out.append(f'<path d="{path(sp)}" fill="url(#spill)" filter="url(#soft2)"/>')
    if not small:
        # the door's own shadow beside the spill, and the hero's long shadow down it toward us
        out.append(f'<path d="{path([(I[0], ybot), (gap_l, ybot), (gap_l - 24, 1000), (I[0] - 60, 1000)])}" fill="#0b0704" opacity="0.55" filter="url(#soft3)"/>')
        out.append(f'<path d="{path([(574, 868), (606, 868), (660, 1000), (600, 1000)])}" fill="#0b0704" opacity="0.6" filter="url(#soft3)"/>')

    # the portal: outer order, middle order (full drawing only), each inked
    out.append(f'<path d="{path(outer_p)}" fill="url(#stone2)" stroke="{INK}" stroke-width="{w_ink}" stroke-linejoin="round"/>')
    if M:
        out.append(f'<path d="{path(mid_p)}" fill="url(#stone)" stroke="{INK}" stroke-width="{w_ink}" stroke-linejoin="round"/>')
        # voussoirs fanning evenly toward the keystone on each half of each ring, stopping short of it
        k_half = 34
        for ring, nxt in ((outer, mid), (mid, inner)):
            n = len(ring) - 1
            m = len(nxt) - 1
            for side in (0, 1):
                for j in range(1, 7):
                    t = j / 7.0 * 0.86
                    ia = int(t * (n // 2)) if side == 0 else n - int(t * (n // 2))
                    ib = int(t * (m // 2)) if side == 0 else m - int(t * (m // 2))
                    a, b = ring[ia], nxt[ib]
                    out.append(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="{INK}" stroke-width="5"/>')
        for x0, x1 in ((O[0], M[0]), (M[0], I[0]), (M[1], O[1]), (I[1], M[1])):
            for yy in range(ys + 72, ybot, 72):
                out.append(f'<line x1="{x0}" y1="{yy}" x2="{x1}" y2="{yy}" stroke="{INK}" stroke-width="5"/>')
        # hatching: dense on the outer order's left face, lighter on the middle's, cross-hatched in the deepest jamb shade
        q = len(outer) // 2
        out.append(f'<path d="{path([(O[0], ybot)] + outer[:q] + mid[:len(mid)//2][::-1] + [(M[0], ybot)])}" fill="url(#hatchA)"/>')
        out.append(f'<path d="{path([(M[0], ybot)] + mid[:len(mid)//2] + inner[:len(inner)//2][::-1] + [(I[0], ybot)])}" fill="url(#hatchB)"/>')
        out.append(f'<rect x="{O[0]}" y="{ys}" width="{M[0]-O[0]}" height="{ybot-ys}" fill="url(#hatchX)"/>')
        out.append(f'<path d="{path([(M[1], ybot)] + mid[len(mid)//2:] + outer[q:][::-1] + [(O[1], ybot)])}" fill="url(#hatchB)" opacity="0.7"/>')
        # keystone: stone, hatched on its shaded half, carved with a small door (a keyhole read) rather than a cross
        ax = 512
        ktop, kbot = O[2] - 6, I[2] + 10
        kp = [(ax - k_half, ktop), (ax + k_half, ktop), (ax + 24, kbot), (ax - 24, kbot)]
        out.append(f'<path d="{path(kp)}" fill="url(#stone)" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>')
        out.append(f'<path d="{path([(ax - k_half, ktop), (ax - 6, ktop), (ax - 10, kbot), (ax - 24, kbot)])}" fill="url(#hatchA)"/>')
        cy = (ktop + kbot) / 2
        out.append(f'<path d="M{ax-10},{cy+22} L{ax-10},{cy-6} A10,10 0 0 1 {ax+10},{cy-6} L{ax+10},{cy+22} Z" fill="#120b06"/>')
    # the opening: candlelight within
    out.append(f'<path d="{path(inner_p)}" fill="url(#glow)"/>')
    out.append('<g clip-path="url(#open)">')
    if not small:
        # a passage receding inside: the floor running to a far arch, brighter
        far = arch_pts(492, 640, 640, 470)
        out.append(f'<path d="{path([(I[0], ybot), (492, 780), (640, 780), (I[1], ybot)])}" fill="#b8682a" opacity="0.5"/>')
        out.append(f'<path d="{path([(492, 780)] + far + [(640, 780)])}" fill="#fff4cf" opacity="0.85" filter="url(#soft3)"/>')
        out.append(f'<path d="{path([(492, 780)] + far + [(640, 780)])}" fill="none" stroke="#c77a35" stroke-width="5" opacity="0.8"/>')
        # warm rim light on the reveals, just inside the opening
        out.append(f'<path d="{path(inner_p)}" fill="none" stroke="#ffb655" stroke-width="16" opacity="0.7"/>')
    # the door, hinged on the left jamb and swung inward: foreshortened, its edge toward us
    if small:
        leaf = [(I[0], ybot), (I[0], 470), (I[0] + 34, 360), (I[0] + 140, 340), (I[0] + 140, ybot - 22)]
        out.append(f'<path d="{path(leaf)}" fill="url(#oak)" stroke="{INK}" stroke-width="{w_ink*0.7:.1f}" stroke-linejoin="round"/>')
    else:
        leaf = [(I[0], ybot), (I[0], 460), (I[0] + 26, 372), (I[0] + 70, 330), (I[0] + 128, 338), (I[0] + 128, ybot - 26)]
        lip = [(I[0] + 128, 338), (I[0] + 150, 348), (I[0] + 150, ybot - 20), (I[0] + 128, ybot - 26)]
        out.append(f'<path d="{path(leaf)}" fill="url(#oak)" stroke="{INK}" stroke-width="{w_ink*0.7:.1f}" stroke-linejoin="round"/>')
        out.append(f'<path d="{path(lip)}" fill="url(#edge)" stroke="{INK}" stroke-width="{w_ink*0.6:.1f}" stroke-linejoin="round"/>')
        for i in range(1, 4):
            x = I[0] + 128 * i / 4
            out.append(f'<line x1="{x:.1f}" y1="{372 - 10*i:.1f}" x2="{x:.1f}" y2="{ybot - 6*i:.1f}" stroke="{INK}" stroke-width="4" opacity="0.8"/>')
        for yy, sk in ((470, 6), (720, 14)):
            out.append(f'<path d="M{I[0]},{yy} L{I[0]+128},{yy - sk} L{I[0]+128},{yy - sk + 22} L{I[0]},{yy + 22} Z" fill="#1d1d1f" stroke="{INK}" stroke-width="4"/>')
            for i in range(4):
                nx = I[0] + 16 + i * 30
                out.append(f'<circle cx="{nx}" cy="{yy + 11 - sk * (nx - I[0]) / 128:.1f}" r="4.5" fill="#8b8b86"/>')
        out.append(f'<circle cx="{I[0]+104}" cy="596" r="17" fill="none" stroke="#2a2a2c" stroke-width="7"/>')
        out.append(f'<circle cx="{I[0]+104}" cy="596" r="17" fill="none" stroke="#a0907a" stroke-width="2.5"/>')
        # the hero stepping through, back to us: pointed hood, sloped shoulders, a cloak flaring to the hem
        fx, feet, top = 590, 862, 652
        hood = [(fx + 8, top), (fx + 22, top + 30), (fx + 26, top + 56), (fx + 42, top + 74), (fx + 48, top + 120),
                (fx + 56, feet), (fx - 56, feet), (fx - 48, top + 120), (fx - 42, top + 74), (fx - 22, top + 54), (fx - 14, top + 26)]
        out.append(f'<path d="{path(hood)}" fill="#120b06" stroke="#120b06" stroke-width="2" stroke-linejoin="round"/>')
        out.append(f'<path d="M{fx+42},{top+80} Q{fx+52},{top+150} {fx+56},{feet}" stroke="#ffb655" stroke-width="3" fill="none" opacity="0.55"/>')
    out.append("</g>")
    # threshold slab: dark, with only its top edge catching the light in the gap
    T = M or O
    out.append(f'<rect x="{T[0]-20}" y="{ybot-6}" width="{T[1]-T[0]+40}" height="34" rx="4" fill="#4a4136" stroke="{INK}" stroke-width="{w_ink*0.8:.1f}"/>')
    out.append(f'<rect x="{gap_l}" y="{ybot-4}" width="{I[1]-gap_l}" height="7" fill="#ffd58a" opacity="0.85"/>')
    out.append(f'<path d="{path(inner_p)}" fill="none" stroke="{INK}" stroke-width="{w_ink}" stroke-linejoin="round"/>')
    out.append("</g>")
    if not small:
        out.append(f'<rect x="{px}" y="{px}" width="{pw}" height="{pw}" rx="{prx}" fill="#7a6a55" filter="url(#grain)" opacity="0.85"/>')
    if kind != "tiny":
        # gilt keyline inside the iron band (rivets on the band read as stray dots on a dark taskbar: left off)
        out.append(f'<rect x="{px+3}" y="{px+3}" width="{pw-6}" height="{pw-6}" rx="{prx-3}" fill="none" stroke="#b8913f" stroke-width="{5 if not small else 12}"/>')
    out.append("</svg>")
    return "\n".join(out)


def mac_svg():
    """The full drawing on Apple's icon grid: the plate scaled to 824 px and centred in 1024, with a soft drop shadow."""
    body = svg("full")
    body = body[body.index(">") + 1: body.rindex("</svg>")]
    return ('<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">'
            '<defs><filter id="drop2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="28"/>'
            '<feOffset dy="12"/><feComponentTransfer><feFuncA type="linear" slope="0.35"/></feComponentTransfer>'
            '<feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>'
            '<g filter="url(#drop2)"><g transform="translate(100,100) scale(0.8047)">' + body + "</g></g></svg>")


def render(svgs):
    from playwright.sync_api import sync_playwright
    imgs = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": 1024, "height": 1024})
        for s in svgs:
            pg.set_content('<html><body style="margin:0;background:transparent">' + s + "</body></html>")
            imgs.append(Image.open(io.BytesIO(pg.screenshot(omit_background=True, clip={"x": 0, "y": 0, "width": 1024, "height": 1024}))).convert("RGBA"))
        b.close()
    return imgs


def main():
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "assets")
    full, small, tiny, mac = render([svg("full"), svg("small"), svg("tiny"), mac_svg()])
    if len(sys.argv) > 1:   # previews, when writing somewhere other than assets/
        for name, im in (("icon_full_1024.png", full), ("icon_small_1024.png", small), ("icon_tiny_1024.png", tiny)):
            im.save(os.path.join(out_dir, name))
    full.resize((512, 512), Image.LANCZOS).save(os.path.join(out_dir, "icon.png"))
    mac.save(os.path.join(out_dir, "icon_mac.png"))
    src = {256: full, 128: full, 64: small, 48: small, 32: small, 24: tiny, 16: tiny}
    order = sorted(src, reverse=True)
    frames = [src[n].resize((n, n), Image.LANCZOS) for n in order]
    frames[0].save(os.path.join(out_dir, "icon.ico"), format="ICO", sizes=[(n, n) for n in order], append_images=frames[1:])


if __name__ == "__main__":
    main()
