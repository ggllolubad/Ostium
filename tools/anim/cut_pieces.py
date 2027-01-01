#!/usr/bin/env python3
"""A piece of a figure that is painted with another one is made a piece of its own, whole (never bent or stretched). Run once; running it again changes nothing. (2027-01-01)
  python3 tools/anim/cut_pieces.py       then: godot --headless --import, and add the new .webp and .webp.import by name
bulwark__thornguard   the stone and its chain were one layer on his back: the stone hung in the air when he fell. Two pieces: "stone" lies on the ground, "chain" goes from it to him.
billman__hookman      the chain round his sleeve was one layer on the forearm, and the half above the elbow stood out in the air: each half is its own bone's now.
vessel__whole         beam, pans and the end of his mantle were one layer on his back: the pans leaned with him. Each pan with its chains is a piece and hangs from its corner of the beam.
bulwark__ironwarden   the fur was on his chest like a board: on a bone of its own ("bedroll", which was there and empty), it hangs."""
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
