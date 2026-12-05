"""Set the title (and the intent numbers) on the painted covers (art/cover/paint/c_*.js, rendered at 2x).
    python3 art/cover/paint/title.py <dir with <name>.png at 1260x1000> <out dir>
Writes cover_<name>.png at 630x500 and a contact sheet. Cole, 2026-12-04.
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from covers import text, BL, IT, SC, CREAM, GOLD, W, H, SS   # the same lettering as the first cover set
from PIL import Image

RED = (232, 120, 70)
SUB = "See every blow before it lands"

# name: (title x, y, size, anchor, subtitle y, [(number, x, y, colour)])
LAYOUT = {
    "threshold": (W / 2, 62, 92, "mm", 116, []),
    "foresight": (W - 28, 432, 84, "rm", 478, [("18", 398, 52, RED)]),
    "hall": (W / 2, 60, 92, "mm", 114, []),
    "bell": (28, 66, 88, "lm", 120, []),
    "bulwark": (W - 30, 418, 96, "rm", 466, []),
    "hand": (28, 50, 76, "lm", None, [("14", 350, 96, RED), ("8", 552, 228, (150, 200, 255))]),
}


def main(src, out):
    os.makedirs(out, exist_ok=True)
    made = []
    for name, (x, y, size, anchor, sy, nums) in LAYOUT.items():
        p = os.path.join(src, name + ".png")
        if not os.path.exists(p):
            continue
        b = Image.open(p).convert("RGBA")
        assert b.size == (W * SS, H * SS), (name, b.size)
        for s, nx, ny, col in nums:
            text(b, (nx, ny), s, SC, 30, col, anchor="lm", glow=4, stroke=1)
        text(b, (x, y), "Ostium", BL, size, CREAM, anchor=anchor, glow=10)
        if sy:
            text(b, (x, sy), SUB, IT, 24, GOLD, anchor=anchor, glow=5)
        im = b.resize((W, H), Image.LANCZOS).convert("RGB")
        im.save(os.path.join(out, f"cover_{name}.png"))
        made.append((name, im))
    # contact sheet: full size, two across, and the itch browse-grid size (315 x 250) in a row
    cols = 2
    rows = (len(made) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * (W + 20) + 20, rows * (H + 20) + 20 + 270), (24, 20, 18))
    for i, (n, im) in enumerate(made):
        sheet.paste(im, (20 + (i % cols) * (W + 20), 20 + (i // cols) * (H + 20)))
    for i, (n, im) in enumerate(made):
        sheet.paste(im.resize((W // 2 - 60, H // 2 - 48), Image.LANCZOS), (20 + i * (W // 2 - 50), rows * (H + 20) + 30))
    sheet.save(os.path.join(out, "sheet.png"))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
