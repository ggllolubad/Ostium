"""The app icon from the Discord server's door (Cole, 2026-12-28: the .exe should carry the same door), in the plate the icon has always had:
rounded corners, an iron band, a gilt line. Smaller sizes come closer to the arch, so the lit gap still reads at 16 px.
    python3 art/icon/door.py [out_dir]     # icon.png (512), icon.ico (16..256), icon_mac.png (1024, on Apple's grid) into assets/
art/icon/icon.py drew the one before it."""
import os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); K = 4
SRC = Image.open(H + '/discord_door.png').convert('RGB')
CROP = {'full': (0, 0, 1024, 1024), 'small': (112, 62, 912, 862 + 62), 'tiny': (182, 150, 842, 890)}


def plate(kind, size=1024, pad=34, radius=.225, band=16, gilt=5):
    x0, y0, x1, y1 = CROP[kind]; s = max(x1 - x0, y1 - y0); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    box = [cx - s / 2, cy - s / 2, cx + s / 2, cy + s / 2]; box = [max(0, box[0]), max(0, box[1])] + [min(1024, box[2]), min(1024, box[3])]
    w = size - 2 * pad; im = SRC.crop([round(v) for v in box]).resize((w, w), Image.LANCZOS).convert('RGBA')
    def rr(inset, r): m = Image.new('L', (w * K, w * K), 0); ImageDraw.Draw(m).rounded_rectangle((inset * K, inset * K, (w - inset) * K - 1, (w - inset) * K - 1), r * K, fill=255); return m.resize((w, w), Image.LANCZOS)
    r = w * radius; outer, inner, line = rr(0, r), rr(band, r - band), rr(band + gilt, r - band - gilt)
    im.paste((26, 17, 11, 255), (0, 0), ImageChops.subtract(outer, inner))
    if gilt: im.paste((184, 145, 63, 255), (0, 0), ImageChops.subtract(inner, line))
    im.putalpha(outer); out = Image.new('RGBA', (size, size), (0, 0, 0, 0)); out.paste(im, (pad, pad)); return out


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else H + '/../../assets'
    full, small, tiny = plate('full'), plate('small', pad=20, band=22, gilt=12), plate('tiny', pad=0, radius=.16, band=0, gilt=0)
    full.resize((512, 512), Image.LANCZOS).save(out + '/icon.png')
    src = {256: full, 128: full, 64: small, 48: small, 32: small, 24: tiny, 16: tiny}; order = sorted(src, reverse=True)
    f = [src[n].resize((n, n), Image.LANCZOS).filter(ImageFilter.UnsharpMask(.6, 60 if n < 65 else 0, 0)) for n in order]
    f[0].save(out + '/icon.ico', format='ICO', sizes=[(n, n) for n in order], append_images=f[1:])
    p = plate('full', pad=0).resize((824, 824), Image.LANCZOS); mac = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0)); a = Image.new('L', (1024, 1024), 0); a.paste(p.getchannel('A'), (100, 112))
    sh = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0)); sh.putalpha(a.filter(ImageFilter.GaussianBlur(28)).point(lambda v: int(v * .35))); mac.alpha_composite(sh); mac.alpha_composite(p, (100, 100)); mac.save(out + '/icon_mac.png')


main()
