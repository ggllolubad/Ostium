"""Hero voices, first pass (2026-12-30). Cole: "wordless, each character distinct"; every hero "with their own voice instead of
garbled noise"; one sound from start to finish.

Each hero is built round a performer of their own, so the throat differs and not only the pitch. Nothing is reversed or run
through a pitch shifter: a voice is only played a little slower (a bigger, older body) or faster (a smaller, younger one).
Each cut is a single breath, begun and ended where the voice itself does.

python3 build.py SRC_DIR OUT_DIR      (sel.json: key to file)
"""
import importlib.util
import json
import os
import sys

import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
UP = os.path.dirname(HERE)
sys.path[:0] = [UP, os.path.join(UP, "lightning_clean"), os.path.join(UP, "hits")]
_s = importlib.util.spec_from_file_location("lc", os.path.join(UP, "lightning_clean", "build.py"))
LC = importlib.util.module_from_spec(_s)
_s.loader.exec_module(LC)
from steps import steps  # noqa: E402

SR = 48000
SRC, OUT = sys.argv[1:3]
SEL = json.load(open(os.path.join(HERE, "sel.json")))
LUFS = {"attack": -17, "cast": -20, "hurt": -19, "death": -17}
_c = {}


def cut(k, a, d, r=1.0, out=None, lo=80, hi=11000):
    if k not in _c:
        x, _ = sf.read(os.path.join(SRC, k + ".flac"))
        x = x.T.astype(np.float64)
        if np.abs(x[1]).max() < 1e-4:
            x = np.stack([x[0], x[0]])
        m = x.mean(0)
        _c[k] = np.stack([m, m])   # a voice stands in one place; the game puts it there
    y = _c[k][:, max(0, int(a * SR)):int((a + d) * SR)]
    y = LC.band(LC.speed(y, r), lo, hi)
    n = y.shape[1]
    f = int((out if out else min(0.12, 0.35 * n / SR)) * SR)
    if out is None and k in ("gm2_cry", "mw_m2", "david", "ca_pow", "mb_shout", "sb_pain"):
        f = int(0.6 * n)   # cut out of a longer cry: it has to die away like a breath of its own
    a = 720 if k in ("gm2_cry", "david") else 240
    e = np.ones(n)
    e[:a] = np.linspace(0, 1, a)
    e[-f:] *= np.cos(np.linspace(0, np.pi / 2, f)) ** 1.5
    y = y * e
    return y / (np.abs(y).max() + 1e-9)


def many(y, by=(0.75, 1.335), db=-5):
    """The same breath from more than one throat, all at once: the Vessel. A fourth below and a fourth above."""
    n = y.shape[1]
    b = y.copy()
    for i, q in enumerate(by):
        z = LC.speed(y, q)[:, :n]
        z = np.pad(z, ((0, 0), (0, n - z.shape[1]))) * 10 ** (db / 20)
        b += z * np.array([[1.0], [0.5]] if i % 2 else [[0.5], [1.0]])
    return b


def single(y, most=9):
    """One swell: where the voice sags and comes back, it is held level instead, so it is heard as one breath."""
    for _ in range(3):
        w = np.hanning(int(0.03 * SR))
        e = np.sqrt(np.convolve((LC.band(y, 120, 9000) ** 2).mean(0), w / w.sum(), "same") + 1e-9)
        p = int(np.argmax(e))
        t = np.concatenate([np.maximum.accumulate(e[:p]), np.maximum.accumulate(e[p:][::-1])[::-1]])
        g = np.minimum(t / e, 10 ** (most / 20))
        y = y * np.convolve(np.pad(g, 240, "edge"), np.ones(481) / 481, "valid")[None]
    return y


# hero: (name, who they sound like, {sound: [(what it is, [cuts])]}); a cut is (recording, second, length, speed, fade)
H = {
 "bulwark": ("Bulwark", "A huge, slow man. Low in the chest, almost a growl", {
  "attack": [("A growled shout", [("sb_gs", .36, .52, .84)]), ("From the belly", [("mb_shout", .02, .60, .86)]), ("Bearing down", [("gm2_cry", 54.32, .50, .92)]), ("Heavier and shorter", [("gm2_cry", 5.70, .42, .85)]), ("Lowest", [("sb_gs", .36, .50, .74)])],
  "cast": [("A low, steady breath", [("am_fr", 13.83, .36, .85)]), ("Bracing", [("sb_gs", .10, .36, .85)]), ("Bracing, longer", [("am_fr", 12.72, .42, .82)])],
  "hurt": [("Grunt", [("sb_pain", .10, .42, .86)]), ("Knocked back", [("sb_pain", .22, .40, .78)]), ("Through his teeth", [("mb_shout", .20, .36, .80)]), ("Short", [("gm2_cry", 55.0, .28, .85)])],
  "death": [("He goes down slowly", [("sb_pain", .04, .85, .72, .3)]), ("The breath leaves him", [("gm2_cry", 6.35, .95, .80, .4)]), ("Low and long", [("orc_pain", 1.70, .85, .80, .4)])]}),
 "billman": ("Billman", "A loud, hoarse soldier. He shouts with every swing", {
  "attack": [("Shout", [("gm2_cry", 33.15, .52, .95)]), ("Shout, held", [("gm2_cry", 57.92, .60, .95)]), ("Falling shout", [("gm2_cry", 41.95, .62, .95)]), ("Clipped", [("gm2_cry", 16.80, .40, .95)]), ("War cry", [("mw_m2", .16, .62, .92)])],
  "cast": [("Hoarse and low", [("gm2_cry", 58.98, .48, .95)]), ("Rasp", [("gm2_cry", 38.25, .45, .95)]), ("Setting himself", [("gm2_cry", 50.0, .45, .92)])],
  "hurt": [("Hoarse grunt", [("gm2_cry", 42.90, .40, .95)]), ("Winded", [("gm2_cry", 34.35, .42, .95)]), ("Bitten off", [("gm2_cry", 59.0, .28, 1.0)]), ("Lower", [("gm2_cry", 42.92, .38, .82)])],
  "death": [("The shout runs out", [("gm2_cry", 34.0, 1.15, .90, .45)]), ("He sinks", [("gm2_cry", 42.4, 1.05, .82, .45)]), ("A last rasp", [("gm2_cry", 58.95, .85, .80, .4)])]}),
 "duelist": ("Duelist", "Young, quick and light on his feet", {
  "attack": [("Hup", [("lf_pk", 0, .24, 1.0)]), ("Hah", [("lf_jl", .04, .22, 1.0)]), ("Quick yell", [("an_adv", .10, .24, .95)]), ("Quick yell, brighter", [("an_adv", .10, .24, 1.05)]), ("Sharp", [("brit", 0, .28, 1.05)])],
  "cast": [("A quick breath in", [("ow_gasp", .20, .30, 1.08)]), ("Soft", [("lf_pk", 0, .24, .90)]), ("Ready", [("lf_jl", .04, .24, .88)])],
  "hurt": [("Yelp", [("lf_cr1", 0, .27, 1.0)]), ("Caught", [("lf_cr10", 0, .26, 1.0)]), ("Sharp pain", [("joshua", .06, .26, 1.05)]), ("Yelp, brighter", [("lf_cr1", 0, .27, 1.1)])],
  "death": [("He staggers", [("lf_cr1", 0, .34, .62, .2)]), ("Surprised", [("s344_ms", .02, .50, .85, .25)]), ("Caught out", [("bb_scr", .10, .38, .72, .25)])]}),
 "pursuivant": ("Pursuivant", "A hunter who keeps quiet. Breath through the teeth, hardly any voice", {
  "attack": [("Let go", [("gm1_gasp", .92, .28, .95)]), ("Let go, with a little voice", [("gm1_gasp", 5.52, .32, .92)]), ("Sharp", [("gm1_gasp", 26.94, .26, .95)]), ("Harder", [("gm1_gasp", 15.13, .33, .92)]), ("Hard, with voice", [("gm1_gasp", 33.09, .32, .92)])],
  "cast": [("Breath held, then out", [("gm1_gasp", 8.74, .42, .92)]), ("Slow breath", [("gm1_gasp", 13.65, .42, .90)]), ("Taking aim", [("gm1_gasp", 10.33, .55, .92)])],
  "hurt": [("Between his teeth", [("gm1_gasp", 2.32, .26, .92)]), ("Stung", [("gm1_gasp", 39.11, .24, .92)]), ("A knock", [("gm1_gasp", 35.89, .26, .92)]), ("Deeper", [("gm1_gasp", 12.13, .34, .90)])],
  "death": [("It goes out of him", [("gm1_gasp", 37.38, .85, .85, .35)]), ("One long breath", [("ow_die", 4.22, .42, .72, .25)]), ("Low", [("gm1_gasp", 31.40, .58, .75, .25)])]}),
 "alchemist": ("Alchemist", "Wheezy and amused. He has breathed his own fumes for years", {
  "attack": [("Hah", [("po_laff", .19, .20, .92)]), ("Hah, lower", [("po_laff", .44, .16, .80)]), ("Huh", [("po_laff", .70, .18, .85)]), ("Throwing", [("po_gasp", .02, .24, .92)]), ("A bark", [("deep_laugh", 0, .22, .72)])],
  "cast": [("Hmm?", [("robert", .22, .85, 1.0)]), ("Hmm? lower", [("robert", .22, .85, .86)]), ("Curious", [("ct_malea", .13, .62, .88)])],
  "hurt": [("Cough", [("po_cough", .20, .36, .95)]), ("Oof", [("po_gasp", .02, .24, 1.0)]), ("Oof, lower", [("po_gasp", .02, .24, .82)]), ("Splutter", [("po_cough", .84, .26, .92)])],
  "death": [("A cough that does not stop", [("po_cough", .20, .52, .68, .3)]), ("A long wheeze", [("ab_ghost", .40, 1.0, .95, .5)]), ("Winded", [("po_gasp", .02, .26, .52, .2)])]}),
 "elementalist": ("Elementalist", "A focused, forceful man. The power rises through him", {
  "attack": [("Thrown out of him", [("david", 1.02, .42, .95)]), ("Thrown, lower", [("david", 1.02, .42, .84)]), ("Power let go", [("ca_pow", .98, .52, 1.0)]), ("Power let go, brighter", [("ca_pow", .98, .50, 1.12)]), ("Snapped", [("s344_mk", 0, .36, .85)])],
  "cast": [("It rises", [("ca_pow", .10, .62, 1.05)]), ("It rises, quicker", [("ca_pow", .24, .44, 1.15)]), ("Held", [("david", .08, .42, .95)]), ("Held, lower", [("david", .08, .42, .82)])],
  "hurt": [("Sharp", [("joshua", .06, .27, .88)]), ("It gets through", [("s344_ms", .02, .36, .80)]), ("Muffled", [("ab_male", 3.36, .36, 1.0)]), ("Sharp, lower", [("joshua", .06, .27, .76)])],
  "death": [("The power fails", [("david", 1.02, .50, .60, .3)]), ("He falls", [("s344_ms", .02, .52, .64, .3)]), ("Fading", [("ab_male", 3.40, .80, .85, .4)])]}),
 "vessel": ("Vessel", "Hollow, and more than one voice at once. The courses speak through it", {
  "attack": [("Many", [("mb_death", .02, .40, .85)]), ("Many, low", [("mb_death", .02, .42, .66)]), ("A rasp from inside", [("mb_shout", .16, .50, .95)]), ("Rising", [("mb_death", 2.98, .50, 1.0)])],
  "cast": [("A chord", [("monks", .10, .70, 1.0)]), ("A murmur", [("mb_death", 2.10, .55, .95)]), ("Deep drone", [("necro", .02, .62, 1.0)]), ("A murmur, higher", [("mb_death", 3.55, .50, 1.05)])],
  "hurt": [("It cracks", [("mb_death", .10, .32, .95)]), ("Hollow", [("mb_death", 3.0, .30, .88)]), ("Low", [("mb_death", 3.0, .34, .72)]), ("A gasp", [("ow_gasp", .20, .32, .80)])],
  "death": [("They all fall silent", [("mb_death", 3.0, 1.55, .85, .7)]), ("One long fall", [("mb_death", .02, .55, .50, .4)]), ("The chord closes", [("monks", .05, 1.15, .85, .7)])]}),
 "oracle": ("Oracle", "An older woman, calm and sparing. She gives little away", {
  "attack": [("A firm breath", [("det_idle", .04, .30, .95)]), ("Said once", [("gf1_hit", 36.12, .32, .80)]), ("Low", [("gf1_hit", 7.42, .34, .78)]), ("Certain", [("gf1_hit", 27.90, .01, 1.0)])],
  "cast": [("A sigh, seeing it", [("det_idle", .04, .55, .90, .25)]), ("A breath drawn", [("an_fw", 0, .28, .85)]), ("Quiet", [("kb_gasp", .01, .17, .72)])],
  "hurt": [("Kept in", [("det_die", 1.19, .26, .95)]), ("A small cry", [("gf1_hit", 9.32, .36, .85)]), ("Struck", [("gf1_hit", 30.72, .29, .82)]), ("Struck, softer", [("gf1_hit", 11.20, .33, .82)])],
  "death": [("Let go", [("det_die", .03, .40, .60, .25)]), ("It was foreseen", [("s344_fp", .42, .50, .72, .3)]), ("A last sigh", [("ta_yawn", 1.30, 1.10, .82, .5)])]}),
 "hexweaver": ("Hexweaver", "Sly and throaty, with an edge. She enjoys it", {
  "attack": [("Throaty", [("gf3_jump", 3.44, .36, .95)]), ("Throaty, lower", [("gf3_jump", 13.17, .26, .95)]), ("Spat out", [("gf3_jump", 36.18, .36, .92)]), ("Sharp", [("gf3_jump", 49.08, .40, .92)]), ("Bright", [("gf3_jump", 2.24, .40, .90)])],
  "cast": [("Heh", [("ubwoman", 3.19, .25, .88)]), ("Heh, low", [("ubwoman", 2.88, .17, .74)]), ("Knowing", [("v70", .01, .20, .92)]), ("A curl of breath", [("an_sch", .06, .38, .82)])],
  "hurt": [("Stung", [("gf3_jump", 12.07, .24, .92)]), ("Angry", [("gf3_jump", 22.06, .26, .92)]), ("Caught", [("gf3_jump", 39.49, .26, .90)]), ("Short", [("gf3_jump", 30.88, .26, .90)])],
  "death": [("It turns on her", [("gf3_jump", 43.41, .38, .62, .25)]), ("Spent", [("gf3_jump", 49.08, .42, .62, .25)]), ("A falling cry", [("emma_p", .02, .52, .75, .3)])]}),
}
# round 53, sent back: a longer Bulwark D ("a little longer and less cut off"), and two deaths he picked nothing from
AGAIN = {
 "bulwark": {"attack": [("Your D, longer", [("gm2_cry", 5.66, .62, .85, .34)]), ("Your D, longer still", [("gm2_cry", 5.64, .80, .85, .48)]), ("Your D, with more breath before it", [("gm2_cry", 5.50, .78, .85, .40)]),
                        ("Its neighbor, the same length", [("gm2_cry", 54.28, .72, .92, .42)])]},
 "duelist": {"death": [("A cry that falls away", [("mb_death", .02, .50, 1.08, .22)]), ("Winded, then nothing", [("brit", 0, .32, .70, .2)]), ("He gives out", [("gm2_cry", 33.70, .62, 1.12, .35)]),
                       ("Struck down", [("sb_pain", .06, .62, 1.15, .35)]), ("The last of his breath", [("gm1_gasp", 37.38, .85, 1.06, .4)]), ("Caught mid-step", [("lf_cr10", 0, .30, .66, .2)]), ("A low groan", [("orc_pain", 1.70, .75, 1.18, .4)])]},
 "elementalist": {"death": [("The power leaves him", [("ca_pow", 1.02, .74, .85, .45)]), ("A deep groan", [("orc_pain", 1.62, .85, .95, .45)]), ("It breaks him", [("mb_death", .02, .50, .78, .25)]),
                            ("Struck down", [("sb_pain", .06, .66, .92, .38)]), ("Sinking", [("gm2_cry", 33.70, .80, .88, .45)]), ("One last push", [("mw_m2", .78, .42, .72, .3)]), ("Held, then gone", [("david", .10, .55, .68, .4)])]},
}
H["oracle"][2]["attack"][3] = ("Certain", [("gf1_hit", 1.99, .30, .80)])


def main():
    meta, bad = [], []
    for h, snd in AGAIN.items():   # lettered on from the first ones
        for q, t in snd.items():
            H[h][2][q] = H[h][2][q] + t
    for h, (name, who, snd) in H.items():
        for s, takes in snd.items():
            for i, (text, cuts) in enumerate(takes):
                y = cut(*cuts[0])
                if h == "vessel" and cuts[0][0] != "monks":
                    y = many(y)
                if len(steps(y.T, SR, 4, 16)) > 1:
                    y = single(y)
                n = y.shape[1] / SR
                L = "ABCDEFGHIJKL"[i]
                p = "%s_%s_%s.wav" % (h, s, L)
                z = LC.build(n, [(y, 0, 0)], LUFS[s], fade=0.02, top=11000, low=70)
                LC.dsp.save(os.path.join(OUT, p), z)
                c = steps(z.T, SR, 5, 12)
                if len(c) != 1:
                    bad.append("%s %s" % (p[:-4], c))
                meta.append(dict(hero=h, name=name, who=who, sound=s, take=L, text=text, path=p, src=[q[0] for q in cuts], dur=round(n, 2)))
    json.dump(meta, open(os.path.join(OUT, "meta.json"), "w"), indent=1, ensure_ascii=False)
    print(len(meta), "takes;", len(bad), "with a second part:", "; ".join(bad))


if __name__ == "__main__":
    main()
