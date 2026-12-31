"""Conjunctions, second pass (2026-12-30): ten of them told in the steps the new effects take (branch motion-revamp,
scripts/elements.gd, Elements.conj), and by Cole's course picks: water splashes and coats, frost is glassy crystals,
the void drags inward and snaps shut, fire swells and roars. Plasma, Electrocute and Neurotoxin keep round 47's takes.

python3 conj2.py COURSES_SRC WATER_SRC VOID_SRC OUT_DIR
"""
import importlib.util
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC1, SRCW, SRCV, OUT = sys.argv[1:5]


def load(name, *argv):
    sys.argv = [name] + list(argv)
    spec = importlib.util.spec_from_file_location("c_" + name, os.path.join(HERE, name + ".py"))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


sys.path[:0] = [os.path.dirname(HERE), os.path.join(os.path.dirname(HERE), "lightning_clean")]
B, W, V = load("build", SRC1, OUT), load("water_hit", SRCW, SRC1, OUT), load("void_hole", SRCV, SRC1, OUT)
H, S, pull, deep, out, shut, puff = B.H, W.S, V.pull, V.deep, V.out, V.shut, V.puff
LEN, LUFS = 1.4, -14.0

CONJ = {
 "void+water": [
  ("Black water crashes over them, then the hole drinks it down", [(pull("w_wave", 0.3, shut=0.16, start=0.01, p=1.3, r1=1.3), 0, -5), (S("x_tub", 0.59, 0.3), 0.14, 0), (W.low("w_dd", 0.07), 0.14, -8), (pull("w_wave", 0.5, shut=0.72, start=0.1, p=2.4, r0=0.8, r1=1.7), 0.44, -1), (pull("v_vac", 0.35, shut=0.72, p=2.4), 0.44, -3), (shut("v_dark", 0.08), 1.152, -4)]),
  ("Under: the splash goes muffled and deep as they are pulled down", [(pull("w_wave", 0.3, shut=0.13, start=0.01, p=1.3, r0=0.6, r1=1.0, hi=2500), 0, -5), (S("x_lws", 1.10, 0.22, swell=0.6), 0.10, 0), (H("w_sub", 0.5), 0.16, -2), (H("w_bub", 0.5, at=1.35), 0.3, -7), (pull("y_deep", 1.0, shut=0.72, rev=True, p=2.0, lo=70, hi=1200), 0.44, 0), (shut("y_low", 0.03, 0.06, 55), 1.152, -2)])],
 "frost+water": [
  ("A splash that turns to glass as it falls", [(S("x_tub", 0.59, 0.09, 0.09), 0, 0), (H("i_p1", 0.16), 0.17, -1), (B.crackle(0.9, 0.45), 0.17, -3), (H("i_evo", 0.4, at=0.46, hi=7000), 0.2, -8)]),
  ("A wave stopped dead: water, then ice standing all round them", [(S("x_lws", 1.10, 0.10, 0.10, swell=0.6), 0, 0), (H("i_dd", 0.2), 0.17, 0), (H("i_esm", 0.25), 0.18, -3), (H("i_l1", 0.35, hi=8000), 0.24, -6), (B.crackle(1.05, 0.4), 0.22, -7)])],
 "fire+water": [
  ("A splash, and all of it boils off at once", [(S("x_glac", 8.34, 0.14, 0.06), 0, 0), (H("f_l1", 0.2, at=0.45), 0.02, -5), (B.steam(0.45, 1100, 5500), 0.06, -20)]),
  ("Water on a furnace: heavier, a roar of steam", [(S("x_tub", 0.59, 0.16, 0.08), 0, 0), (H("f_i5", 0.18), 0.03, -4), (B.steam(0.45, 700, 4500), 0.05, -14), (B.bub(2.6, 0.3), 0.12, -10)])],
 "toxin+water": [
  ("Foul water thrown over them, pooling and bubbling after", [(S("x_tub", 9.13, 0.24, r=0.8, hi=6000), 0, 0), (H("t_b2", 0.12, 0.8), 0, -5), (B.bub(2.0, 0.5), 0.25, -6), (B.bub(0.6, 0.5), 0.5, -7)]),
  ("Thick and heavy: a slop of sludge, then drips and gas", [(S("x_lws", 1.10, 0.24, r=0.75, hi=5000, swell=0.6), 0, 0), (H("t_mud", 0.3), 0.02, -2), (B.bub(2.6, 0.5), 0.3, -6), (B.sick(0.5), 0.15, -18)])],
 "fire+void": [
  ("Fire roars up and is sucked away into nothing", [(H("f_l1", 0.3, at=0.45), 0, 0), (H("f_torch", 0.35), 0, -4), (pull("f_i5", 0, shut=0.90, start=0.15, rev=True, p=2.4), 0, 0), (pull("v_vac", 0.3, shut=0.90, start=0.15, p=2.6), 0, -4), (shut("v_dark", 0.08), 0.892, -4), (puff(), 0.892, -14)]),
  ("Fire turned inside out: darker, it breathes in and goes out", [(out("y_deep", 0.0, 0.12, 60, 3000), 0, -1), (H("f_orc", 0.35), 0, 0), (pull("f_torch", 0.1, shut=0.90, start=0.12, p=2.0, r0=0.7, r1=1.2, lo=90), 0, 0), (shut("y_low", 0.03, 0.06, 55), 0.892, -3), (puff(), 0.892, -13)])],
 "frost+void": [
  ("All warmth dragged to a point, a beat of nothing, then glass everywhere", [(pull("v_vac", 0.35, shut=0.44, p=2.4, r1=2.0), 0, -2), (pull("y_warp", 0, shut=0.44, rev=True, cut=0.11, p=2.8), 0, -3), (H("i_dd", 0.2), 0.48, 0), (H("i_p1", 0.18), 0.48, -1), (H("i_evo", 0.5, at=0.46, hi=7000), 0.5, -7)]),
  ("Heavier: the room pulled in, then one great crack of ice", [(pull("y_deep", 1.0, shut=0.44, rev=True, p=2.2, lo=70, hi=2500), 0, 0), (pull("v_port", 1.8, shut=0.44, p=2.8, r1=2.0), 0, -5), (H("i_i3", 0.22), 0.48, 0), (H("i_esm", 0.3), 0.48, -1), (H("i_l1", 0.4, hi=8000), 0.52, -9)])],
 "lightning+void": [
  ("Drawn in, then let go: the pull, and lightning bursts out of it", [(pull("v_vac", 0.35, shut=0.34, p=2.2, r1=2.0), 0, -3), (pull("y_warp", 0, shut=0.34, rev=True, cut=0.11, p=2.6), 0, -3), (B.bolt(0.12), 0.36, 0), (B.zap(0.2), 0.36, -4), (H("v_dark", 0.2), 0.36, -4)]),
  ("Bigger: a deep breath in, then thunder", [(pull("y_deep", 1.0, shut=0.34, rev=True, p=2.0, lo=70, hi=2500), 0, -1), (H("l_i4", 0.3, at=0.96), 0.36, 0), (B.bolt(0.16), 0.36, -1), (B.siz(0.3), 0.40, -13)])],
 "toxin+void": [
  ("The air sucked out of them, and rot let in", [(pull("v_port", 1.8, shut=0.42, p=2.6, r1=2.0), 0, -1), (pull("v_vac", 0.4, shut=0.42, p=2.6), 0, -4), (H("t_b2", 0.2, 0.8), 0.43, 0), (H("t_mud", 0.35), 0.44, -1), (B.bub(2.0, 0.4), 0.55, -8)]),
  ("Swallowed, then a sick breath out", [(pull("y_warp", 0, shut=0.42, rev=True, cut=0.11, p=2.8), 0, -1), (shut("v_dark", 0.08), 0.41, -2), (H("v_gm10", 0.4, at=2.27), 0.42, -5), (H("t_mud", 0.35), 0.44, 0), (B.sick(0.5), 0.45, -16)])],
 "fire+frost": [
  ("Ice seizes them, then fire blows it apart", [(H("i_p1", 0.12), 0, -2), (B.crackle(1.0, 0.2), 0.03, -7), (H("f_i5", 0.25), 0.24, 0), (H("i_i2", 0.15), 0.24, -3), (B.steam(0.4, 1200, 5500), 0.32, -18)]),
  ("Glass and roar: crystals closing, a burst, a long hiss", [(H("i_l1", 0.14, hi=8000), 0, -2), (H("i_dd", 0.09), 0, -4), (H("f_ball1", 0.22), 0.24, 0), (H("f_l1", 0.3, at=0.45), 0.24, -2), (H("i_i4", 0.15), 0.25, -4), (B.steam(0.45, 1000, 5500), 0.32, -18)])],
 "fire+toxin": [
  ("Gas gathers and hisses, then the whole cloud goes up", [(B.bed("t_acid", 0.35, 0.4, 0, 1500, 7000, crest=0.22), 0, -9), (B.C("t_cast", crest=0.22, fall=0.03), 0, -5), (H("f_i2", 0.32), 0.24, 0), (H("f_ball2", 0.22), 0.33, -2), (B.sparks(1.3, 0.35), 0.28, -9)]),
  ("A breath of fumes, a deep whump, fire licking after", [(B.C("t_mud", crest=0.22, fall=0.03), 0, -6), (B.bed("t_acid", 0.5, 0.4, 0, 2000, 7000, crest=0.22), 0, -11), (H("f_i5", 0.28), 0.24, 0), (out("y_deep", 0.0, 0.16, 60, 2500), 0.24, -2), (H("f_l1", 0.35, at=0.45), 0.30, -2), (H("t_b3", 0.15), 0.30, -6)])],
}


# The void ones again with a deeper pull (Cole: "a deep pull rather than a bright suck"); each follows the New take of its number.
DEEP = {
 "void+water": [
  ("New 1, the hole pulling lower and heavier", [(pull("w_wave", 0.3, shut=0.16, start=0.01, p=1.3, r1=1.3), 0, -5), (S("x_tub", 0.59, 0.3), 0.14, 0), (W.low("w_dd", 0.07), 0.14, -8), (deep("v_vac", 0.35, 1.2, shut=0.72, p=2.2), 0.44, 0), (deep("w_wave", 0.5, 1.0, shut=0.72, start=0.1, p=2.4), 0.44, -5), (shut("v_dark", 0.08, hi=600), 1.152, -4)]),
  ("New 2, sunk deeper: black water dragged down", [(pull("w_wave", 0.3, shut=0.13, start=0.01, p=1.3, r0=0.6, r1=1.0, hi=2500), 0, -5), (S("x_lws", 1.10, 0.22, swell=0.6), 0.10, 0), (H("w_sub", 0.5), 0.16, -2), (H("w_bub", 0.5, at=1.35), 0.3, -9), (deep("y_deep", 1.0, 1.4, shut=0.72, rev=True, p=2.0), 0.44, 0), (shut("y_low", 0.03, 0.06, 50), 1.152, -2)])],
 "fire+void": [
  ("New 1, the fire dragged down into the dark", [(H("f_l1", 0.3, at=0.45), 0, 0), (H("f_torch", 0.35), 0, -4), (deep("f_i5", 0, 1.0, hi=1500, shut=0.90, start=0.15, rev=True, p=2.4), 0, 0), (deep("v_vac", 0.3, 1.2, shut=0.90, start=0.15, p=2.6), 0, -4), (shut("v_dark", 0.08, hi=600), 0.892, -4), (puff(), 0.892, -17)]),
  ("New 2, lower: a slow, heavy breath in", [(out("y_deep", 0.0, 0.12, 60, 3000), 0, -1), (H("f_orc", 0.35), 0, 0), (deep("f_torch", 0.1, 1.2, hi=1000, shut=0.90, start=0.12, p=2.0, r1=1.2), 0, 0), (shut("y_low", 0.03, 0.06, 50), 0.892, -3), (puff(), 0.892, -17)])],
 "frost+void": [
  ("New 1, a deep drag to the point, then the glass", [(deep("v_vac", 0.35, 1.2, shut=0.44, p=2.2), 0, 0), (deep("y_warp", 0, 1.2, shut=0.44, rev=True, cut=0.11, p=2.6), 0, -3), (H("i_dd", 0.2), 0.48, 0), (H("i_p1", 0.18), 0.48, -1), (H("i_evo", 0.5, at=0.46, hi=7000), 0.5, -7)]),
  ("New 2, the heaviest pull, then one great crack", [(deep("y_deep", 1.0, 1.4, shut=0.44, rev=True, p=2.0), 0, 1), (H("i_i3", 0.22), 0.48, 0), (H("i_esm", 0.3), 0.48, -1), (H("i_l1", 0.4, hi=8000), 0.52, -9)])],
 "lightning+void": [
  ("New 1, drawn in low, so the lightning is the bright part", [(deep("v_vac", 0.35, 1.2, shut=0.34, p=2.0), 0, 0), (deep("y_warp", 0, 1.2, shut=0.34, rev=True, cut=0.11, p=2.4), 0, -3), (B.bolt(0.12), 0.36, 0), (B.zap(0.2), 0.36, -4), (H("v_dark", 0.2), 0.36, -4)]),
  ("New 2, a deep heave, then thunder", [(deep("y_deep", 1.0, 1.4, shut=0.34, rev=True, p=1.8), 0, 1), (H("l_i4", 0.3, at=0.96), 0.36, 0), (B.bolt(0.16), 0.36, -1), (B.siz(0.3), 0.40, -13)])],
 "toxin+void": [
  ("New 1, a deep pull, then the rot", [(deep("v_port", 1.8, 1.2, shut=0.42, p=2.4), 0, 0), (H("t_b2", 0.2, 0.8), 0.43, 0), (H("t_mud", 0.35), 0.44, -1), (B.bub(2.0, 0.4), 0.55, -8)]),
  ("New 2, swallowed whole, then a sick breath out", [(deep("y_warp", 0, 1.4, shut=0.42, rev=True, cut=0.11, p=2.6), 0, 0), (shut("v_dark", 0.08, hi=600), 0.41, -2), (H("v_gm10", 0.4, at=2.27), 0.42, -5), (H("t_mud", 0.35), 0.44, 0), (B.sick(0.5), 0.45, -16)])],
}


def main():
    meta = []
    for k, takes in CONJ.items():
        for i, (text, layers) in enumerate(DEEP.get(k, []) + takes):
            d = len(DEEP.get(k, []))
            name = "Deep %d" % (i + 1) if i < d else "New %d" % (i - d + 1)
            p = os.path.join(OUT, "conj_%s_%s.wav" % (k.replace("+", "_"), name.lower().replace(" ", "_")))
            layers = [(B.soft_end(x) if x.shape[1] > 0.6 * 48000 else x, at, db) for x, at, db in layers]
            W.LC.dsp.save(p, W.LC.build(LEN, layers, LUFS, fade=0.25, top=9000))
            meta.append({"event": "conj." + k, "take": i + 1, "name": name, "text": text, "path": p})
    json.dump(meta, open(os.path.join(OUT, "meta.json"), "w"), indent=1)


main()
