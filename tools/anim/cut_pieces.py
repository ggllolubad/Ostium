#!/usr/bin/env python3
"""A piece of a figure that is painted with another one is made a piece of its own, whole (never bent or stretched). Run once; running it again changes nothing. (2027-01-01)
  python3 tools/anim/cut_pieces.py       then: godot --headless --import, and add the new .webp and .webp.import by name
bulwark__thornguard   the stone and its chain were one layer on his back: the stone hung in the air when he fell. Two pieces: "stone" lies on the ground, "chain" goes from it to him.
billman__hookman      the chain round his sleeve was one layer on the forearm, and the half above the elbow stood out in the air: each half is its own bone's now.
vessel__whole         beam, pans and the end of his mantle were one layer on his back: the pans leaned with him. Each pan with its chains is a piece and hangs from its corner of the beam.
bulwark__ironwarden   the fur was on his chest like a board: on a bone of its own ("bedroll", which was there and empty), it hangs.
alchemist__transmuter the plain flask he throws is a picture of its own in his hand, there only while a clip shows it ("spare" in the rig).
hexweaver, 3 paths    each candle flame is a bone of its own, burns upward and can be blown out.
inquisitor, augur, fatebinder   the bell on the bow, the raven on the crook, the word that is written: things of their own.
elementalist, accumulator       the loose leaf that stuck out of the shut book is gone."""
import json, os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
rig = lambda k: os.path.join(R, "data", "rigs_li", k + ".json")


def save(k, j):
    old = open(rig(k)).read()
    open(rig(k), "w").write(json.dumps(j, indent=0) + ("\n" if old.endswith("\n") else ""))


k = "bulwark__thornguard"
j = json.load(open(rig(k)))
if j["layers"][0]["name"] == "00_torso":
    l, d = j["layers"][0], os.path.join(R, "assets", "art", "rigs_li", k)
    sc = Image.open(os.path.join(d, "00_torso.webp")).width / l["size"][0]
    cut, ring = 398, (88, 405)      # px of the layer: where the chain meets the ring of the stone
    for suf in ("", "_s"):
        im = Image.open(os.path.join(d, "00_torso%s.webp" % suf))
        im.crop((0, 0, im.width, cut + 10)).save(os.path.join(d, "00_chain%s.webp" % suf), lossless=True)
        im.crop((0, cut, 122, im.height)).save(os.path.join(d, "00_stone%s.webp" % suf), lossless=True)
    x, y = l["pos"]
    at = [round(x + ring[0] / sc, 1), round(y + ring[1] / sc, 1)]
    w = l["size"][0]
    j["layers"][0:1] = [dict(l, name="00_chain", bone="chain", size=[w, round((cut + 10) / sc, 2)]), dict(l, name="00_stone", bone="stone", z=l["z"] + 0.1, pos=[x, round(y + cut / sc, 2)], size=[round(122 / sc, 2), round(l["size"][1] - cut / sc, 2)])]
    j["bones"]["stone"] = {"pivot": at, "parent": "pelvis"}
    j["bones"]["chain"] = {"pivot": at, "parent": "stone"}
    j["made_fast"] = [round(x + 196 / sc, 1), round(y + 8 / sc, 1)]
    save(k, j)
    print(k, at, j["made_fast"])
k = "bulwark__ironwarden"
j = json.load(open(rig(k)))
if j["layers"][0]["name"] == "00_torso" and j["layers"][0]["bone"] == "torso":
    j["layers"][0]["bone"] = "bedroll"
    save(k, j)
    print(k, "the fur hangs")
k = "vessel__whole"
j = json.load(open(rig(k)))
if "scale_n" not in j["bones"]:
    d = os.path.join(R, "assets", "art", "rigs_li", k)
    l = next(q for q in j["layers"] if q["name"] == "01_torso")
    i = j["layers"].index(l)
    sc = Image.open(os.path.join(d, "01_torso.webp")).width / l["size"][0]
    x, y = l["pos"]
    for side, box, peg in (("n", (0, 70, 76, 324), (35, 66)), ("f", (400, 64, 475, 324), (439, 59))):      # px of the layer
        for suf in ("", "_s"):
            p = os.path.join(d, "01_torso%s.webp" % suf)
            im = Image.open(p)
            im.crop(box).save(os.path.join(d, "01_scale_%s%s.webp" % (side, suf)), lossless=True)
            if not suf:
                im.paste((0, 0, 0, 0), box)
                im.save(p, lossless=True)
        j["bones"]["scale_" + side] = {"pivot": [round(x + peg[0] / sc, 1), round(y + peg[1] / sc, 1)], "parent": "torso"}
        j["layers"].insert(i + 1, dict(l, name="01_scale_" + side, bone="scale_" + side, z=l["z"] + 0.1, pos=[round(x + box[0] / sc, 2), round(y + box[1] / sc, 2)], size=[round((box[2] - box[0]) / sc, 2), round((box[3] - box[1]) / sc, 2)]))
    save(k, j)
    print(k, j["bones"]["scale_n"], j["bones"]["scale_f"])
k = "vessel__whole"
j = json.load(open(rig(k)))
if "beam" not in j["bones"]:      # and the beam itself, or he can not lie down: he fell with it standing on end
    d = os.path.join(R, "assets", "art", "rigs_li", k)
    l = next(q for q in j["layers"] if q["name"] == "01_torso")
    for suf in ("", "_s"):
        p = os.path.join(d, "01_torso%s.webp" % suf)
        im = Image.open(p).convert("RGBA")
        sc = im.width / l["size"][0]
        top = im.copy()
        cut = round(70 * im.width / 475)
        top.paste((0, 0, 0, 0), (0, cut, im.width, im.height))
        im.paste((0, 0, 0, 0), (0, 0, im.width, cut))
        top.paste((0, 0, 0, 0), (0, 0, im.width, round(40 * im.width / 475)))      # the ring it hangs by, behind his head: seen only when he lies, and then as a loose wire
        top.save(os.path.join(d, "01_beam%s.webp" % suf), lossless=True)
        im.save(p, lossless=True)
    j["bones"]["beam"] = {"pivot": [l["pos"][0] + 158.0, l["pos"][1] + 38.0], "parent": "torso"}
    for b in ("scale_n", "scale_f"):
        j["bones"][b]["parent"] = "beam"
    j["layers"].insert(j["layers"].index(l) + 1, dict(l, name="01_beam", bone="beam", z=l["z"] + 0.05))
    save(k, j)
    print(k, "beam", j["bones"]["beam"])
k = "billman__hookman"
j = json.load(open(rig(k)))
l = next(q for q in j["layers"] if q["name"] == "26_forearm_n")
if not any(q["name"] == "26_upperarm_n" for q in j["layers"]):
    d = os.path.join(R, "assets", "art", "rigs_li", k)
    for suf in ("", "_s"):
        p = os.path.join(d, "26_forearm_n%s.webp" % suf)
        im = Image.open(p).convert("RGBA")
        cut = round(im.height * 91 / 163)
        up = im.copy()
        up.paste((0, 0, 0, 0), (0, cut, im.width, im.height))
        im.paste((0, 0, 0, 0), (0, 0, im.width, cut))
        up.save(os.path.join(d, "26_upperarm_n%s.webp" % suf), lossless=True)
        im.save(p, lossless=True)
    j["layers"].insert(j["layers"].index(l), dict(l, name="26_upperarm_n", bone="upperarm_n", z=l["z"] - 0.1))
    save(k, j)
    print(k, "chain in two")


def crumbs(key, names, least):
    """Loose specks beside a piece, left from cutting it out: every island smaller than `least` points goes."""
    import cv2
    import numpy as np
    for n in names:
        for suf in ("", "_s"):
            p = os.path.join(R, "assets", "art", "rigs_li", key, n + suf + ".webp")
            a = np.array(Image.open(p).convert("RGBA"))
            c, lab, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 30).astype(np.uint8), connectivity=8)
            keep = [i for i in range(1, c) if st[i, 4] >= least]
            gone = (a[..., 3] > 0) & ~np.isin(lab, keep) & (cv2.dilate(np.isin(lab, keep).astype(np.uint8), np.ones((3, 3), np.uint8)) == 0)
            if gone.sum():
                a[gone] = 0
                Image.fromarray(a).save(p, lossless=True)
                print(key, n + suf, int(gone.sum()), "points of crumbs")


crumbs("pursuivant__inquisitor", ("13_thigh_n", "07_thigh_f"), 1500)      # the wire off the front of his coat, and the crumbs in the hole
k = "elementalist__prismatic"
j = json.load(open(rig(k)))
l = next(q for q in j["layers"] if q["name"] == "04_skirt")
if l["bone"] == "skirt":      # the folds and the hem of runes are painted on his robe, and the robe is on his chest: on a bone of their own they went their own way like a ghost of it
    l["bone"] = "torso"
    save(k, j)
    print(k, "folds on the robe")
for k, knees in (("hexweaver__doomsayer", ("13_shin_f", "18_shin_n")), ("hexweaver__mirrorhex", ("10_shin_f", "15_shin_n")), ("hexweaver__pactbound", ("11_shin_f", "16_shin_n"))):      # thighs and knees are the first figure's breeches, and came out through the skirt at every step
    j = json.load(open(rig(k)))
    n = [q for q in j["layers"] if not q["bone"].startswith("thigh") and q["name"] not in knees]
    if len(n) < len(j["layers"]):
        print(k, "without", [q["name"] for q in j["layers"] if q not in n])
        j["layers"] = n
        save(k, j)
p = os.path.join(R, "assets", "art", "rigs_li", "duelist", "05_dagger.webp")
im = Image.open(p).convert("RGBA")
if im.getpixel((round(im.width * 0.70), round(im.height * 0.70)))[3] < 100:      # a dagger that is thrown up has a grip, not only the two ends the fist leaves free
    from PIL import ImageDraw
    w, h = im.size
    big = Image.new("RGBA", (w * 4, h * 4))
    g = ImageDraw.Draw(big)
    a, b = (0.655 * w * 4, 0.655 * h * 4), (0.80 * w * 4, 0.80 * h * 4)
    g.line([a, b], fill=(24, 17, 12, 255), width=36)
    g.line([a, b], fill=(62, 46, 32, 255), width=22)
    for t in (0.2, 0.45, 0.7):
        x, y = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
        g.line([(x - 9, y + 9), (x + 9, y - 9)], fill=(30, 21, 15, 255), width=6)
    low = big.resize((w, h), Image.LANCZOS)
    low.alpha_composite(im)
    low.save(p, lossless=True)
    print("a grip for the dagger")
# last_hour (2027-01-01): two cogs were painted on each of two layers and turned about the big one's axle, so the small one wandered across the works (graded so). Each is a piece of its own;
# what the big one hides of the small one is filled from the small one itself, turned by its spokes.
k = "last_hour"
j = json.load(open(rig(k)))
if "gear_3b" not in j["bones"]:
    import numpy as np
    d = os.path.join(R, "assets", "art", "rigs_li", k)
    for name, bone, big, rb, small, rs, spokes in (("02_gear_2", "gear_2", (156.5, 113.5), 118.0, (72.0, 165.0), 71.0, 6), ("03_gear_3", "gear_3", (98.0, 98.5), 97.5, (218.5, 156.0), 60.0, 6)):
        i = [n for n, l in enumerate(j["layers"]) if l["name"] == name][0]; l = j["layers"][i]
        sc = Image.open(os.path.join(d, name + ".webp")).width / l["size"][0]
        pad = 6; x0, y0, x1, y1 = [round(v) for v in (small[0] - rs - pad, small[1] - rs - pad, small[0] + rs + pad, small[1] + rs + pad)]
        A = np.array(Image.open(os.path.join(d, name + ".webp")).convert("RGBA")); H, W = A.shape[:2]
        yy, xx = np.mgrid[0:H, 0:W]; inbig = np.hypot(xx - big[0], yy - big[1]) <= rb + 1.0; insm = np.hypot(xx - small[0], yy - small[1]) <= rs + 2.0
        for suf in ("", "_s"):
            im = Image.open(os.path.join(d, name + suf + ".webp")); a = np.array(im.convert("RGBA")) if suf == "" else np.array(im.convert("RGB"))
            mine = insm & ~inbig & (A[..., 3] > 0)
            own = np.zeros((H, W, 4), "uint8"); own[..., :3] = a[..., :3]; own[..., 3] = np.where(mine, A[..., 3] if suf == "" else 255, 0)
            src = Image.fromarray(own, "RGBA"); out = Image.new("RGBA", (x1 - x0, y1 - y0)); base = src.crop((x0, y0, x1, y1))
            for n in range(spokes - 1, 0, -1):
                out.alpha_composite(base.rotate(360.0 * n / spokes, resample=Image.BICUBIC, center=(small[0] - x0, small[1] - y0)))
            out.alpha_composite(base)
            (out if suf == "" else out.convert("RGB")).save(os.path.join(d, name + "b" + suf + ".webp"), lossless=True)
            if suf == "":
                b = a.copy(); b[..., 3] = np.where(inbig, a[..., 3], 0); Image.fromarray(b).save(os.path.join(d, name + ".webp"), lossless=True, exact=True)
        at = [round(l["pos"][0] + small[0] / sc, 1), round(l["pos"][1] + small[1] / sc, 1)]
        j["layers"].insert(i, dict(l, name=name + "b", bone=bone + "b", z=round(l["z"] - 0.1, 2), pos=[round(l["pos"][0] + x0 / sc, 2), round(l["pos"][1] + y0 / sc, 2)], size=[round((x1 - x0) / sc, 2), round((y1 - y0) / sc, 2)]))
        j["bones"][bone + "b"] = {"pivot": at, "parent": "case"}
        j["bones"][bone]["pivot"] = [round(l["pos"][0] + big[0] / sc, 1), round(l["pos"][1] + big[1] / sc, 1)]
        print(k, bone, j["bones"][bone], j["bones"][bone + "b"])
    save(k, j)
k = "alchemist__transmuter"
j = json.load(open(rig(k)))
if "vial" not in j["bones"]:      # the plain flask he throws: in his hand from the pouch to the throw, and only then ("spare"; "show" in a clip)
    import shutil
    a = json.load(open(rig("alchemist")))
    l = next(q for q in a["layers"] if q["name"] == "18_flask")
    for suf in ("", "_s"):
        shutil.copyfile(os.path.join(R, "assets", "art", "rigs_li", "alchemist", "18_flask%s.webp" % suf), os.path.join(R, "assets", "art", "rigs_li", k, "20_vial%s.webp" % suf))
    i = next(i for i, q in enumerate(j["layers"]) if q["bone"] == "flask")
    j["layers"].insert(i + 1, dict(l, name="20_vial", bone="vial", z=j["layers"][i]["z"] + 0.5))
    j["bones"]["vial"] = {"pivot": a["bones"]["flask"]["pivot"], "parent": "hand_f"}
    j["spare"] = ["vial"]
    save(k, j)
    print(k, "a plain flask for his throws")
k = "vessel__whole"      # a sliver of the beam's lower line was left on the end of his mantle: it stood up from his shoulder when he lay
d = os.path.join(R, "assets", "art", "rigs_li", k)
for suf in ("", "_s"):
    p = os.path.join(d, "01_torso%s.webp" % suf)
    im = Image.open(p).convert("RGBA")
    w = round(290 * im.width / 475)
    if suf == "" and im.crop((0, 0, w, im.height)).getbbox() is None:
        break
    im.paste((0, 0, 0, 0), (0, 0, w, im.height))
    im.save(p, lossless=True)


def pics(k, name):
    """The picture of a layer and its shading: (ending, picture, px of it to one of the drawing's 1x)."""
    for suf in ("", "_s"):
        p = os.path.join(R, "assets", "art", "rigs_li", k, name + suf + ".webp")
        if os.path.exists(p):
            yield suf, p, Image.open(p).convert("RGBA")


# the loose leaf that stuck out of the top of a shut book ("a paper-knife", "a feather", three graders): taken away, and the edge of the cover inked where it stood. The line is the cover's top edge, px of 81 and 142 wide
for k, name, (x0, y0, x1, y1), wide in (("elementalist", "16_book", (0, 46.5, 81, 29.5), 81), ("elementalist__accumulator", "15_book", (61, 34.0, 142, 38.0), 142)):
    for suf, p, im in pics(k, name):
        f = im.width / wide
        top = lambda x: (y0 + (y1 - y0) * (x / f - x0) / (x1 - x0)) * f
        if suf == "" and im.crop((0, 0, im.width, int(20 * f))).getbbox() is None:
            break
        px = im.load()
        for x in range(im.width):
            for y in range(0, max(0, int(top(x)))):
                px[x, y] = (0, 0, 0, 0)
            if suf == "":
                for y in range(int(top(x)), min(im.height, int(top(x) + 2.2 * f))):
                    if px[x, y][3] > 120:
                        px[x, y] = (30, 20, 16, 255)
        im.save(p, lossless=True)
        if suf == "": print(k, "the loose leaf is out of his book")


def cut_off(k, name, box, wide, bone, new, pivot, parent, over=0.05, only=None):
    """box of a layer (px of a picture `wide` across) becomes a layer of its own on a bone of its own. only(x, y): which px of the box are his."""
    j = json.load(open(rig(k)))
    if bone in j["bones"]:
        return
    l = next(q for q in j["layers"] if q["name"] == name)
    for suf, p, im in pics(k, name):
        f = im.width / wide
        b = tuple(round(v * f) for v in box)
        piece = im.crop(b)
        im.paste((0, 0, 0, 0), b)
        if only:
            a, back = piece.load(), im.load()
            for x in range(piece.width):
                for y in range(piece.height):
                    if not only((x + b[0]) / f, (y + b[1]) / f):
                        back[x + b[0], y + b[1]] = a[x, y]
                        a[x, y] = (0, 0, 0, 0)
        piece.save(os.path.join(os.path.dirname(p), new + suf + ".webp"), lossless=True)
        im.save(p, lossless=True)
    sc = wide / l["size"][0]
    j["bones"][bone] = {"pivot": [round(l["pos"][0] + pivot[0] / sc, 1), round(l["pos"][1] + pivot[1] / sc, 1)], "parent": parent}
    j["layers"].insert(j["layers"].index(l) + 1, dict(l, name=new, bone=bone, z=l["z"] + over, pos=[round(l["pos"][0] + box[0] / sc, 2), round(l["pos"][1] + box[1] / sc, 2)], size=[round((box[2] - box[0]) / sc, 2), round((box[3] - box[1]) / sc, 2)]))
    save(k, j)
    print(k, bone, j["bones"][bone])


# the bell on the Inquisitor's bow was painted on the stock and stood out sideways when its nose was on the floor; the Augur's raven was painted on her crook and never stirred
cut_off("pursuivant__inquisitor", "16_crossbow", (224, 55, 266, 131), 324, "bow_bell", "16_bell", (244, 56), "crossbow", only=lambda x, y: y > 92 or abs(x - 244) < 7)
cut_off("oracle__augur", "34_staff", (0, 0, 143, 113), 143, "raven", "34_raven", (70, 114), "staff")
k = "alchemist__plaguewright"      # the far front of his coat hung on his hips and the near front on his breast: when he bent, the far one stood by itself like a third leg
j = json.load(open(rig(k)))
if j["bones"]["skirt"]["parent"] == "pelvis":
    j["bones"]["skirt"]["parent"] = "torso"
    save(k, j)
    print(k, "both halves of the coat go together")
# the word the Fatebinder writes was one picture with her quill and hung from it like a rag: it is a thing of its own, written and wiped away again ("writes" in the set, MotionPlayer._ink)
cut_off("oracle__fatebinder", "34_quill", (38, 118, 170, 168), 170, "word", "34_word", (38, 132), "quill", only=lambda x, y: x > 41 or y > 140)


def flames(k, name, wicks, below, r=17, staff=None):
    """The flames of a stand of candles were painted on it and burned sideways when she bent or lay: each is a bone of its own, upright by itself ("dyn": "upright"), and a clip can blow it out ("hide").
    wicks: where each flame stands on its candle, px of the picture; below this line (px) nothing is flame. staff (x0, x1): a pole behind them, which stays. The glow is drawn round each flame again, in the colour and strength it had."""
    j = json.load(open(rig(k)))
    if "flame1" in j["bones"]:
        return
    l = next(q for q in j["layers"] if q["name"] == name)
    sc, at = None, j["layers"].index(l)
    for suf, p, im in pics(k, name):
        if suf:      # the shading: the same piece of it
            whole = Image.open(p)
            for n, (wx, wy) in enumerate(wicks, 1):
                whole.crop((wx - r - 3, max(0, wy - 36), wx + r + 3, wy + 10)).save(os.path.join(os.path.dirname(p), "%s_flame%d%s.webp" % (name[:2], n, suf)), lossless=True)
            continue
        sc = im.width / l["size"][0]
        a = im.load()
        new = [Image.new("RGBA", (2 * r + 6, wy + 10 - max(0, wy - 36)), (0, 0, 0, 0)) for wx, wy in wicks]
        for n, (wx, wy) in enumerate(wicks):
            b, top = new[n].load(), max(0, wy - 36)
            for x in range(new[n].width):
                for y in range(new[n].height):
                    X, Y = x + wx - r - 3, y + top
                    d = (((X - wx) ** 2 + (Y - wy + 6) ** 2) ** 0.5) / r
                    g = int(58 * max(0.0, 1 - max(0.0, d - 0.35) / 0.65) ** 1.3)
                    b[x, y] = (255, 182, 77, g) if g else (0, 0, 0, 0)
                    if 0 <= X < im.width and abs(X - wx) <= (4 if staff else 7) and Y < wy and (a[X, Y][3] > 80 or (a[X, Y][3] > 20 and max(a[X, Y][:3]) < 150 and Y < wy - 12)) and (not staff or (a[X, Y][0] > 150 and a[X, Y][2] < 0.75 * a[X, Y][0])) and min(range(len(wicks)), key=lambda q: abs(wicks[q][0] - X)) == n:
                        b[x, y] = a[X, Y]
            new[n].save(os.path.join(os.path.dirname(p), "%s_flame%d.webp" % (name[:2], n + 1)), lossless=True)
        x0, x1 = min(w[0] for w in wicks) - r - 4, max(w[0] for w in wicks) + r + 4
        for x in range(max(0, x0), min(im.width, x1)):
            wx, wy = min(wicks, key=lambda q: abs(q[0] - x))
            for y in range(max(0, min(w[1] for w in wicks) - 36), below):
                c = a[x, y]
                flame = c[0] > 150 and c[2] < 0.75 * c[0]
                pole = staff and staff[0] <= x <= staff[1]
                if c[3] <= 140 or (y < wy and (flame or not pole)) or (flame and y < wy + 2):
                    a[x, y] = (46, 33, 25, 255) if (pole or y >= wy) and c[3] > 140 else (0, 0, 0, 0)
        im.save(p, lossless=True)
    for n, (wx, wy) in enumerate(wicks, 1):
        X, Y = l["pos"]
        top = max(0, wy - 36)
        j["bones"]["flame%d" % n] = {"pivot": [round(X + wx / sc, 1), round(Y + wy / sc, 1)], "parent": l["bone"]}
        j["layers"].insert(at + n, dict(l, name="%s_flame%d" % (name[:2], n), bone="flame%d" % n, z=l["z"] + 0.02 * n, pos=[round(X + (wx - r - 3) / sc, 2), round(Y + top / sc, 2)], size=[round((2 * r + 6) / sc, 2), round((wy + 10 - top) / sc, 2)]))
    save(k, j)
    print(k, "three flames that burn upward")


flames("hexweaver", "25_torso", [(23, 56), (37, 33), (54, 55)], 64)
flames("hexweaver__mirrorhex", "21_torso", [(22, 56), (36, 33), (53, 54)], 64)
flames("hexweaver__pactbound", "23_torso", [(22, 57), (36, 34), (54, 55)], 64)
flames("hexweaver__doomsayer", "01_staff", [(22, 137), (35, 119), (48, 144)], 152, staff=(29, 41))
crumbs("pursuivant__pyrewarden", ("08_thigh_f", "14_thigh_n", "15_pelvis"), 2000)      # tatters of the burnt hem that hung in the air by themselves when he knelt
crumbs("pursuivant", ("08_thigh_f", "14_thigh_n"), 2000)
cut_off("pursuivant__pyrewarden", "20_crossbow", (262, 0, 290, 45), 324, "smoke", "20_smoke", (275, 45), "crossbow")      # the smoke of his match was painted on the bow and ran down to the floor with it: it rises
cut_off("duelist", "12_pelvis", (0, 50, 80, 209), 166, "sash", "12_sash", (72, 46), "pelvis")      # the ends of his sash and the scabbard were one piece with his belt: as stiff as a board at every step, and they stood up in the air over him when he lay
cut_off("duelist__bladedancer", "13_pelvis", (0, 38, 106, 260), 191, "sash", "13_sash", (92, 34), "pelvis")
cut_off("duelist__executioner", "08_pelvis", (0, 45, 62, 209), 148, "sash", "08_sash", (50, 40), "pelvis")
# the Abbey's people: three drops under each of the novice's pails were painted in the air and swung with it; a wisp of breath stood before two faces, always the same; the end of Wenna's far upper arm stuck out past her elbow
crumbs("folk_novice", ("00_pail_f", "16_pail_n"), 2000)


def rub_out(k, name, gone):
    """gone(x, y, rgba), x and y from 0 to 1 across the picture: what goes."""
    for suf, p, im in pics(k, name):
        px, n = im.load(), 0
        for x in range(im.width):
            for y in range(im.height):
                if px[x, y][3] and gone(x / im.width, y / im.height, px[x, y]):
                    px[x, y] = (0, 0, 0, 0)
                    n += 1
        if n and suf == "":
            im.save(p, lossless=True)
            print(k, name, n, "points rubbed out")
        if suf == "":
            break


rub_out("ky_ide_room", "28_head", lambda x, y, c: x > 0.625)
rub_out("ky_wenna_table", "02_upperarm_f", lambda x, y, c: x > 0.86 and y > 0.62)
rub_out("ky_fenn", "24_head", lambda x, y, c: x > 0.45)
k = "oracle__fatebinder"      # the word hangs in the air where it was written: on the quill it waved about with his fist
j = json.load(open(rig(k)))
if j["bones"]["word"]["parent"] == "quill":
    j["bones"]["word"]["parent"] = None
    save(k, j)
    print(k, "the word is let go")


def new_forearm(k, name, of, layers, turn):
    """The Prismatic's near forearm was a few ink lines with the background between them. He wears the robe his teacher wears, elbow for elbow: that sleeve, turned whole about the elbow until it points to his own hand."""
    d = os.path.join(R, "assets", "art", "rigs_li")
    j, o = json.load(open(rig(k))), json.load(open(rig(of)))
    if j.get("forearm_n_of") == of:
        return
    l = next(q for q in j["layers"] if q["name"] == name)
    px, W, H = j["px"], *[round(v * j["px"]) for v in j["canvas"]]
    ex, ey = [v * px for v in j["bones"]["forearm_n"]["pivot"]]
    box = None
    for suf in ("", "_s"):
        C = Image.new("RGBA", (W, H), (0, 0, 0, 0) if not suf else (127, 127, 170, 255))
        for q in o["layers"]:
            if q["name"] in layers:
                im = Image.open(os.path.join(d, of, q["name"] + suf + ".webp")).convert("RGBA")
                at = (round(q["pos"][0] * px), round(q["pos"][1] * px))
                if suf:      # the shading has no edge of its own: the picture's
                    C.paste(im, at, Image.open(os.path.join(d, of, q["name"] + ".webp")).convert("RGBA").split()[3])
                else:
                    C.alpha_composite(im, at)
        C = C.rotate(-turn, Image.BICUBIC, center=(ex, ey), fillcolor=(0, 0, 0, 0) if not suf else (127, 127, 170, 255))
        box = box or C.getbbox()
        C = C.crop(box)
        (C if not suf else C.convert("RGB")).save(os.path.join(d, k, name + suf + ".webp"), lossless=True)
    l["pos"], l["size"] = [round(box[0] / px, 2), round(box[1] / px, 2)], [round((box[2] - box[0]) / px, 2), round((box[3] - box[1]) / px, 2)]
    j["forearm_n_of"] = of
    save(k, j)
    print(k, "a whole sleeve")


new_forearm("elementalist__prismatic", "15_forearm_n", "elementalist", ("18_forearm_n", "20_forearm_n", "21_forearm_n"), 18.5)

# last_hour (2027-01-01): a weight, its chain and the free end beside it were one layer on each side: wound up, the whole of it rose past its wheel, and there was nothing the man could pull.
# The chain stays; the weight slides up before it ("weight_l", "weight_r"); copies of the free end slide down one behind the other ("pull_l", "pull2_l"), a link on a link, so the end grows longer.
k = "last_hour"
j = json.load(open(rig(k)))
if "weight_l" not in j["bones"]:
    d = os.path.join(R, "assets", "art", "rigs_li", k)
    for side, name, top, free in (("l", "22_chain_l", 222, (94, 0, 120, 158)), ("r", "23_chain_r", 444, (74, 78, 96, 194))):      # px of the layer: where the weight's ring begins; the free end
        l = next(q for q in j["layers"] if q["name"] == name); i = j["layers"].index(l)
        sc = Image.open(os.path.join(d, name + ".webp")).width / l["size"][0]; x, y = l["pos"]
        new = []
        for n, (piece, box) in enumerate((("pull2", free), ("pull", free), ("weight", None))):
            for suf in ("", "_s"):
                im = Image.open(os.path.join(d, name + suf + ".webp"))
                b = box or (0, top, im.width, im.height)
                im.crop(b).save(os.path.join(d, "%s_%s%s.webp" % (piece, side, suf)), lossless=True, exact=True)
            new.append(dict(l, name="%s_%s" % (piece, side), bone="%s_%s" % (piece, side), z=round(l["z"] + 0.1 * (n + 1), 2), pos=[round(x + b[0] / sc, 2), round(y + b[1] / sc, 2)], size=[round((b[2] - b[0]) / sc, 2), round((b[3] - b[1]) / sc, 2)]))
            j["bones"]["%s_%s" % (piece, side)] = {"pivot": [round(x + (b[0] + b[2]) / 2 / sc, 1), round(y + b[1] / sc, 1)], "parent": "chain_" + side}
        for suf in ("", "_s"):
            p = os.path.join(d, name + suf + ".webp"); im = Image.open(p)
            if suf == "": im = im.convert("RGBA"); im.paste((0, 0, 0, 0), (0, top + 26, im.width, im.height)); im.save(p, lossless=True, exact=True)      # (the last links go on behind the ring)
        j["layers"][i + 1:i + 1] = new
    save(k, j); print(k, "weights and free ends are pieces")
# iron_bull (2027-01-01): the chain from its nose is as long as it hangs, so it was torn off its heap whenever the head went up (graded so, four moves). It goes on under the heap now: five links more, hidden
# by the floor ("burrows": nose_chain) till they are pulled out.
k = "iron_bull"
j = json.load(open(rig(k)))
l = next(q for q in j["layers"] if q["name"] == "10_nose_chain")
if l["size"][1] < 600:
    d = os.path.join(R, "assets", "art", "rigs_li", k); sc = None
    for suf in ("", "_s"):
        p = os.path.join(d, "10_nose_chain%s.webp" % suf); im = Image.open(p); w, h = im.size; sc = w / l["size"][0]
        out = Image.new(im.mode, (w + 16, 753 + 555)); more = im.crop((0, 91, w, 91 + 555))
        out.paste(more, (16 - 13, 753)); out.paste(im.crop((0, 0, w, 756)), (16, 0), im.crop((0, 0, w, 756)) if im.mode == "RGBA" else None)
        out.save(p, lossless=True, exact=True)
    l["pos"] = [round(l["pos"][0] - 16 / sc, 2), l["pos"][1]]; l["size"] = [round((w + 16) / sc, 2), round((753 + 555) / sc, 2)]
    save(k, j); print(k, "a longer chain", l["size"])


# bell_below and crucible (2027-01-01): the bell hung from one ring that ended in the air, and the pot could not come down on its mould, for its chains ended at the edge of the picture (graded so).
# Both chains go on upward, link by link, out of their own links.
k = "bell_below"
j = json.load(open(rig(k)))
l = next(q for q in j["layers"] if q["name"] == "01_chain")
if l["size"][1] < 300:
    d = os.path.join(R, "assets", "art", "rigs_li", k); n, per, sc = 6, 118, None
    for suf in ("", "_s"):
        p = os.path.join(d, "01_chain%s.webp" % suf); im = Image.open(p).convert("RGBA"); w, h = im.size; sc = w / l["size"][0]
        out = Image.new("RGBA", (w, h + n * per)); out.paste(im, (0, n * per))
        link = im.crop((0, 0, w, 138))      # a ring and the bar that goes down from it, above the weed; turned so that the next stands straight over it
        link = link.rotate(-7.8, resample=Image.BICUBIC, center=(37, 51))
        for i in range(1, n + 1): out.alpha_composite(link, (0, (n - i) * per + 1)) if suf == "" else out.paste(link, (0, (n - i) * per + 1), link)
        out.save(p, lossless=True, exact=True)
    l["pos"] = [l["pos"][0], round(l["pos"][1] - n * per / sc, 2)]; l["size"] = [l["size"][0], round((h + n * per) / sc, 2)]
    save(k, j); print(k, "a chain to hang from", l["size"])
k = "crucible"
j = json.load(open(rig(k)))
l = next(q for q in j["layers"] if q["name"] == "01_chains")
if l["size"][1] < 700:
    d = os.path.join(R, "assets", "art", "rigs_li", k); n, per, sc = 3, 116, None
    for suf in ("", "_s"):
        p = os.path.join(d, "01_chains%s.webp" % suf); im = Image.open(p).convert("RGBA"); w, h = im.size; sc = w / l["size"][0]
        up = n * per; out = Image.new("RGBA", (w, h + up)); out.paste(im, (0, up))
        for x0, x1 in ((0, 68), (68, w)):      # each chain for itself: the same links again, straight up
            for i in range(1, n + 1):
                link = im.crop((x0, 0, x1, per + 41)); out.paste(link, (x0, (n - i) * per), link)
        out.save(p, lossless=True, exact=True)
    l["pos"] = [l["pos"][0], round(l["pos"][1] - up / sc, 2)]; l["size"] = [l["size"][0], round((h + up) / sc, 2)]
    save(k, j); print(k, "longer chains", l["size"])


# tub_hurrier (2027-01-01): his shadow and the tub's were painted on the floor with the crumbs, so both stayed behind when he dragged it off (graded so). Each goes with its owner now; the crumbs stay.
k = "tub_hurrier"
j = json.load(open(rig(k)))
if "shade_tub" not in j["bones"]:
    import numpy as np
    d = os.path.join(R, "assets", "art", "rigs_li", k); l = next(q for q in j["layers"] if q["name"] == "00_root")
    a = np.array(Image.open(os.path.join(d, "00_root.webp")).convert("RGBA")); h, w = a.shape[:2]; sc = w / l["size"][0]
    dark = (a[..., :3].max(axis=2) < 14) & (a[..., 3] < 128); al = np.where(dark, a[..., 3], 0).astype(float)
    for y in range(h):      # where a crumb lay on it the shadow goes on
        for x in np.where(~dark[y] & (a[y, :, 3] > 0))[0]:
            if 95 < x < 496:
                n = [al[y, q] for q in list(range(max(95, x - 34), x)) + list(range(x + 1, min(w, x + 34))) if dark[y, q]]; al[y, x] = np.median(n) if n else 0
    crumbs = a.copy(); crumbs[dark] = 0; Image.fromarray(crumbs).save(os.path.join(d, "00_root.webp"), lossless=True, exact=True)
    for bone, x0, x1 in (("shade_man", 92, 322), ("shade_tub", 322, w)):
        m = np.zeros((h, x1 - x0, 4), np.uint8); m[..., 3] = al[:, x0:x1]
        if bone == "shade_man": m[:, -70:] = m[:, 69::-1]      # each ends as its free end does
        else: m[:, :60] = m[:, :-61:-1]
        Image.fromarray(m).save(os.path.join(d, "00_%s.webp" % bone), lossless=True, exact=True); Image.fromarray(np.zeros((h, x1 - x0, 3), np.uint8)).save(os.path.join(d, "00_%s_s.webp" % bone), lossless=True)
        j["bones"][bone] = {"pivot": [round(l["pos"][0] + (x0 + x1) / 2 / sc, 2), l["pos"][1]], "parent": None}
        j["layers"].insert(0, dict(l, name="00_" + bone, bone=bone, z=-0.5, pos=[round(l["pos"][0] + x0 / sc, 2), l["pos"][1]], size=[round((x1 - x0) / sc, 2), l["size"][1]]))
    save(k, j); print(k, "a shadow each")


def fill(key, name, at, rx, ry):
    """A hole painted into a piece (round, black, with a rim) closed with what is round it; `at` and radii in rig px. (2027-01-01)"""
    import cv2
    import numpy as np
    j = json.load(open(rig(key))); l = next(q for q in j["layers"] if q["name"] == name)
    if [name, list(at)] in j.get("filled", []): return      # closed already
    for suf in ("", "_s"):
        p = os.path.join(R, "assets", "art", "rigs_li", key, name + suf + ".webp"); im = Image.open(p); a = np.array(im.convert("RGBA")); sc = a.shape[1] / l["size"][0]
        c = ((at[0] - l["pos"][0]) * sc, (at[1] - l["pos"][1]) * sc); yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
        m = ((xx - c[0]) / (rx * sc)) ** 2 + ((yy - c[1]) / (ry * sc)) ** 2 <= 1.0
        if suf == "" and a[int(c[1]), int(c[0]), :3].max() > 40: return      # closed already
        # the strokes beside it run on through it: each row is taken from the nearest whole stuff left and right, blended across, with the grain of the left side
        new = a.copy().astype(float)
        for y in np.unique(np.where(m)[0]):
            xs = np.where(m[y])[0]; x0, x1 = xs.min() - 1, xs.max() + 1; n = x1 - x0
            for x in xs:
                u = (x - x0) / n; d = x - x0; e = x1 - x
                L = new[y, max(0, x0 - d % 14)], ; r = new[y, min(a.shape[1] - 1, x1 + e % 14)]
                new[y, x, :3] = (L[0][:3] * (1 - u) + r[:3] * u)
        a[..., :3] = np.where(m[..., None], new[..., :3], a[..., :3]).astype(np.uint8)
        (Image.fromarray(a) if im.mode == "RGBA" or suf == "" else Image.fromarray(a[..., :3])).save(p, lossless=True, exact=True)
    j.setdefault("filled", []).append([name, list(at)]); save(key, j)
    print(key, name, "a hole closed")


fill("charred_destrier", "14_neck", (221, 222), 19, 23)
fill("familiar", "11_spine_2", (111.5, 312), 8, 10)
fill("familiar", "10_spine_1", (111.5, 312), 8, 10)
