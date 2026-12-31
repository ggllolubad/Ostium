#!/usr/bin/env python3
"""Everything on a figure that is not fixed to it: cloth, weed, straps, charms, pouches, scabbards, flesh (Cole, 2026-12-31: "look at all like loose pieces of jewelry,
of clothing, of cloth, of dangling armor, of hair [...] many things are drawn as like in motion, but they don't have motion [...] I want physics to be a big part of
this. Like, I want things to dangle"). Each is a place on a bone, in the rig's own units as drawn, so it does not matter which picture or layer it is painted on.
Written to data/motions/loose.json.

SINCE 2026-12-31 THIS IS A LIST, NOT A MOTION: Cole does not want a drawing bent or stretched, and that is all that can be done with a thing painted on a bigger part
(BoneRig.BENDS is off). It is the order to the 3D figures: each of these should be a piece of its own, on a bone of its own, hung where the list says; then it is swung whole.

How to list a figure (docs/ANIMATION_LESSONS.md): look at it whole and large (tools/anim/whole.py), go over it from the top of the head to the soles, and name every thing
that would move if you shook the figure. Then draw it again with whole.py and check each box.

  line [x0, y0, x1, y1], w     a thing with one place it hangs from (x0, y0) and an end; w: half its width
  box [x0, y0, x1, y1]         a width of cloth hanging from its top edge; it moves in folds
  round [x, y, rx, ry]         flesh, a full belly: it shakes and settles
kind: cloth, mail, strand (weed, fringe, a lock of hair), chain (a charm, a padlock, a float: swings freely), weight (a pouch, an amulet), stiff (a scabbard, a plate: a
little, and it stops), feeler (moves by itself), fin, jelly"""
import json, os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "data", "motions", "loose.json")


def L(name, bone, kind, x0, y0, x1, y1, w, **k):
    return dict(name=name, bone=bone, kind=kind, line=[x0, y0, x1, y1], w=w, **k)


def B(name, bone, kind, x0, y0, x1, y1, **k):
    return dict(name=name, bone=bone, kind=kind, box=[x0, y0, x1, y1], **k)


def R(name, bone, x, y, rx, ry, **k):
    return dict(name=name, bone=bone, kind="jelly", round=[x, y, rx, ry], **k)


LOOSE = {
    "barnacle_knight": [
        L("weed at the helm, front", "head", "strand", 226, 196, 226, 238, 9), L("weed at the helm, back", "head", "strand", 292, 196, 294, 250, 11),
        L("coral, high", "torso", "feeler", 340, 206, 346, 176, 17), L("coral, low", "torso", "feeler", 352, 222, 377, 202, 12),
        L("weed on the breast", "torso", "strand", 318, 253, 316, 301, 8),
        B("tabard", "pelvis", "cloth", 202, 372, 362, 490, max=19, z=0.48, air=0.4),      # soaked through: it swings late and not far
       
        L("weed on the belt, front", "pelvis", "strand", 230, 368, 230, 421, 10), L("weed on the belt", "pelvis", "strand", 292, 368, 292, 419, 10),
        L("scabbard", "pelvis", "stiff", 331, 366, 389, 512, 13, max=9),
        L("weed on the shield 1", "shield", "strand", 151, 448, 149, 492, 7, max=24, z=0.4), L("weed on the shield 2", "shield", "strand", 170, 448, 168, 536, 8, max=28, z=0.4), L("weed on the shield 3", "shield", "strand", 189, 446, 186, 502, 7, max=24, z=0.4),
        L("weed on the foot", "foot_n", "strand", 371, 602, 370, 633, 8)],
    "thrall": [
        L("weed, near", "head", "strand", 162, 165, 160, 217, 9, max=24, z=0.42), L("weed, far", "head", "strand", 117, 152, 115, 229, 9, max=26, z=0.42), B("beard", "head", "strand", 122, 190, 154, 203, max=12, z=0.5),
        R("belly", "torso", 160, 286, 58, 44), L("rope end", "pelvis", "strand", 228, 308, 227, 352, 10), L("net and float", "boat_hook", "chain", 35, 236, 35, 293, 13),
        B("trouser rags", "shin_f", "cloth", 124, 414, 168, 443)],
    "siren": [
        L("side fin", "tail_2", "fin", 215, 384, 187, 371, 15)],
    "clock_sentry": [],
    "duelist": [
        L("sash, red", "pelvis", "cloth", 144, 262, 131, 374, 14), L("scabbard, black", "pelvis", "stiff", 140, 270, 103, 367, 11, max=8), L("padlock", "pelvis", "chain", 177, 266, 177, 291, 7)],
    "bulwark": [
        B("mail skirt", "pelvis", "mail", 101, 286, 240, 358, z=0.30, air=0.5), L("pouch", "torso", "weight", 129, 262, 129, 301, 14), L("padlock", "torso", "chain", 165, 279, 165, 307, 8),
        L("red rag on the door", "door", "cloth", 303, 290, 308, 365, 12)],
    "elementalist": [
        B("shoulder cape", "torso", "cloth", 118, 184, 176, 207, max=13, z=0.5), L("red tassel", "torso", "strand", 129, 272, 127, 305, 9), L("charm", "torso", "chain", 144, 274, 144, 294, 6),
        L("bottle", "torso", "chain", 194, 271, 194, 301, 7), L("amulet", "torso", "weight", 181, 266, 178, 381, 13, max=14, z=0.3), B("hem of the robe", "skirt", "cloth", 99, 372, 254, 459)],
    "hexweaver": [
        L("red rag in the hair", "head", "cloth", 198, 189, 187, 204, 6), L("string of charms at the breast", "torso", "chain", 229, 252, 226, 284, 5),
        L("skull at the belt", "pelvis", "chain", 158, 330, 159, 349, 8), L("vial at the belt", "pelvis", "chain", 177, 332, 177, 355, 6),
        L("pouch", "pelvis", "weight", 208, 327, 208, 349, 8), L("bundle of herbs", "pelvis", "strand", 135, 329, 137, 366, 8),
        B("rags of the tunic", "torso", "cloth", 138, 252, 183, 292, max=10, z=0.5), B("fringe of the skirt", "skirt", "cloth", 121, 352, 240, 417),
        L("candle flames", "torso", "feeler", 159, 215, 159, 200, 14)],
    "oracle": [
        L("tablets on the girdle", "pelvis", "stiff", 141, 300, 141, 337, 15, max=7), L("bells on the front hem", "robe_front", "chain", 222, 300, 221, 332, 5),
        B("hem of the robe", "skirt", "cloth", 93, 395, 227, 466), B("lining, held up", "robe_front", "cloth", 227, 289, 297, 463, max=8),
        B("edge of the cape", "cape", "cloth", 126, 218, 243, 249, max=8, z=0.5), L("ends of the girdle", "pelvis", "cloth", 216, 281, 224, 299, 5)],
    "alchemist": [
        L("bottle, white", "torso", "chain", 161, 254, 161, 272, 6), L("bottle, blue", "torso", "chain", 172, 238, 172, 257, 6),
        L("bottle, red", "torso", "chain", 183, 223, 183, 241, 6), L("bottle, green", "torso", "chain", 194, 208, 194, 225, 6),
        L("hose of the still", "still", "stiff", 100, 108, 90, 221, 7, max=6), L("copper pipe, low", "still", "stiff", 105, 254, 99, 292, 5, max=6),
        L("gloves at the belt", "pelvis", "cloth", 137, 300, 135, 351, 8), L("roll of vellum", "pelvis", "stiff", 235, 289, 235, 326, 7, max=7),
        L("horseshoe", "pelvis", "chain", 225, 297, 225, 311, 5), L("ear flap of the cap", "head", "cloth", 168, 126, 169, 148, 6, max=8),
        B("apron below the belt", "apron", "cloth", 133, 298, 248, 401, max=10)],
    "vessel": [
        L("door charm on the breast", "torso", "chain", 185, 186, 185, 211, 5), L("red thread at the wrist", "forearm_f", "strand", 93, 237, 92, 257, 4),
        L("knotted cord", "cord_tails", "strand", 161, 274, 159, 389, 5), B("hem of the cope", "torso", "cloth", 115, 197, 238, 234, max=6, z=0.6),
        B("hem of the alb", "skirt", "cloth", 116, 397, 239, 476, max=7)],
    "pursuivant": [
        L("quarrels at the hip", "pelvis", "stiff", 155, 265, 135, 370, 12, max=8), L("seals on their cord", "pelvis", "chain", 228, 296, 227, 344, 5),
        B("skirt of the coat", "pelvis", "cloth", 104, 312, 264, 413, max=11), L("buckle of the hood", "torso", "chain", 221, 170, 221, 181, 4),
        L("laces at the breast", "torso", "strand", 217, 218, 221, 262, 4), B("cape of the hood", "torso", "cloth", 155, 162, 241, 213, max=7, z=0.5),
        L("straps on the pavise", "torso", "stiff", 147, 142, 164, 170, 7, max=6)],
    "billman": [
        L("rondel dagger", "pelvis", "stiff", 136, 296, 124, 346, 6, max=8), L("pouch", "pelvis", "weight", 209, 303, 209, 327, 8),
        B("skirts of the jack", "pelvis", "cloth", 101, 315, 262, 395, max=11), L("pilgrim badge", "torso", "chain", 198, 229, 198, 252, 8, max=9),
        L("elbow cop", "forearm_n", "stiff", 133, 261, 133, 281, 11, max=5), L("chin strap", "head", "strand", 179, 149, 193, 176, 3, max=8)],
}

if __name__ == "__main__":
    json.dump({"note": "made by tools/anim/loose.py", "rigs": LOOSE}, open(OUT, "w"), indent=0)
    print("loose things:", {k: len(v) for k, v in LOOSE.items()})
