"""Physical hits, third pass (2026-12-30). PICKED holds the takes Cole chose; ONE holds what he sent back.

Cole on the second pass: "a lot of this kind of doubling of sounds where it's like one sound followed by a very brief
pause and then another sound [...] it can be layered, can have depth, but it needs to just be one instance of sound that
happens from start to finish." one() makes the layers peak together and fall along one slope; steps.py counts the blows.


Cole on the first pass: "a lot of reused sounds across all of these hits [...] it's better to not have consistent
undertones like cloth sounds or flesh sounds [...] focus on making every individual kind of attack sound unique from the
other one so they're always distinguishable." So:
- no layer for what is struck, and no common thud underneath;
- a recording belongs to one kind of attack only (raw() stops the build if not); within a kind the takes are close
  relatives, eight of each, because he would rather hear more options than miss a good one;
- each kind has its own material and its own fall, never a second blow to tell it by.
Fist A, B, C, Hammer D, Staff A, C, D and Giant A, C, E are the ones he had kept; Staff and Giant now have weights of
their own in place of the shared punches.

python3 build.py SRC_DIR... OUT_DIR      (sel.json: key to file; onsets.json from an.py)
"""
import json
import os
import sys

import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.path.dirname(HERE), os.path.join(os.path.dirname(HERE), "lightning_clean")]
import importlib.util  # noqa: E402

_s = importlib.util.spec_from_file_location("lc", os.path.join(os.path.dirname(HERE), "lightning_clean", "build.py"))
LC = importlib.util.module_from_spec(_s)
_s.loader.exec_module(LC)
sys.path.insert(0, HERE)
from steps import steps  # noqa: E402

SR = 48000
DIRS, OUT = sys.argv[1:-1], sys.argv[-1]
ON = json.load(open(os.path.join(HERE, "onsets.json")))
SEL = json.load(open(os.path.join(HERE, "sel.json")))
_c, OWNER, CUR = {}, {}, ["", ""]


def raw(k, n):
    f = SEL.get(k, k)
    if OWNER.setdefault(f, CUR[0]) != CUR[0]:
        raise SystemExit("%s is used by both %s and %s" % (f, OWNER[f], CUR[0]))
    if k not in _c:
        p = next(p for p in (os.path.join(d, k + ".flac") for d in DIRS) if os.path.exists(p))
        x, _ = sf.read(p)
        _c[k] = x.T.astype(np.float64)
    return _c[k]


def norm(x):
    return x / (np.abs(x).max() + 1e-9)


def K(k, n=0, tau=0.10, lo=60, hi=11000, r=1.0, hold=0.03, lead=0.012, low=0.35):
    """The n-th hit in a recording, begun just before its height. low: how much of its sub-bass is left."""
    x = raw(k, n)
    a, rise = ON[k][n][0], ON[k][n][1] / 1000
    at = max(a, a + rise - lead)
    y = x[:, int(at * SR):int((at + 1.1 * r) * SR)]
    y = LC.speed(y, r)
    y = low * y + (1 - low) * LC.f(y, "highpass", 140)
    y = LC.band(y, lo, hi)
    return norm(LC.decay(y, tau, 0.002, hold))


def many(k, hits, times, tau=0.02, r=1.0, **o):
    """Several small hits of one recording scattered in time."""
    n = int((max(times) + 0.25) * SR)
    b = np.zeros((2, n))
    for i, t in enumerate(times):
        y = K(k, hits[i % len(hits)], tau, r=r * (1 + 0.09 * ((i * 7) % 5 - 2)), hold=0.008, **o)
        j = int(t * SR)
        y = y[:, :n - j] * (0.75 + 0.25 * ((i * 3) % 4) / 3)
        pan = 0.35 * (((i * 5) % 7) / 3 - 1)
        b[:, j:j + y.shape[1]] += y * np.array([[1 - pan], [1 + pan]])
    return norm(b)


def rush(k, n=0, up=0.09, lo=700, hi=9000, r=1.0):
    """Air before a blow: it rises to the moment and is gone."""
    x = raw(k, n)
    m = int((ON[k][n][0] + ON[k][n][1] / 1000) * SR)
    y = LC.band(LC.speed(x[:, max(0, m - int(up * 1.6 * r * SR)):m + int(0.03 * SR)], r), lo, hi)
    t = np.arange(y.shape[1]) / y.shape[1]
    return norm(y * (t ** 2.2 * np.clip((1 - t) / 0.12, 0, 1))[None])

def at_peak(k, t):
    """The loudest moment of a recording within 0.25 s of t."""
    x = raw(k, 0)
    a = int(t * SR)
    w = np.hanning(289)
    return a + int(np.argmax(np.convolve((LC.f(x[:, a:a + SR // 4], "highpass", 90) ** 2).mean(0), w, "same")))


def C(k, t, r=1.0, lo=60, hi=11000, low=0.35, pre=0.02, tau=None):
    """One event cut around its own peak, so layers can all peak together. pre: how much of its own rise is kept."""
    m = at_peak(k, t)
    x = raw(k, 0)
    a = max(0, m - int(pre * r * SR))
    y = x[:, a:m + int(1.0 * r * SR)]
    y = np.pad(y, ((0, 0), (int(pre * r * SR) - (m - a), 0)))
    y = LC.speed(y, r)
    y = low * y + (1 - low) * LC.f(y, "highpass", 140)
    y = LC.band(y, lo, hi)
    if tau:
        y = LC.decay(y, tau, 0.001, pre + 0.01)
    return norm(y)


def one(layers, tau, rise=0.02, hold=0.012, air=1.0):
    """Everything as one sound: the layers peak at one moment, then the whole falls away along a single slope. Loudness is
    followed every few milliseconds and kept under that slope, so nothing lands a second time; dips are filled only as far
    as steps.py needs to count one blow. air: how loud the approach may get, against the peak (a whip's hiss)."""
    L = [(C(k, t, **dict(dict(pre=rise), **o)) * 10 ** (db / 20)) for k, t, o, db in layers]
    n = max(y.shape[1] for y in L)
    b0 = np.sum([np.pad(y, ((0, 0), (0, n - y.shape[1]))) for y in L], 0)
    w = np.hanning(int(0.014 * SR))
    for fill in (1.0, 1.15, 1.3, 1.5, 1.7):
        b, t = b0, None
        for _ in range(4):
            e = np.sqrt(np.convolve((LC.band(b, 140, 9000) ** 2).mean(0), w / w.sum(), "same") + 1e-9)
            if t is None:
                p = int(rise * SR)
                p = max(0, p - 480) + int(np.argmax(e[max(0, p - 480):p + 960]))
                t = (np.arange(n) - p) / SR
                fall = np.where(t < 0, np.where(t < -0.006, air, 1) * np.exp(np.clip(t, -1, 0) / (rise * 0.8)), np.exp(-np.clip(t - hold, 0, None) / tau))
            g = np.clip(e[p] * fall / e, 0, fill)
            b = b * np.convolve(np.pad(g, 144, "edge"), np.ones(289) / 289, "valid")[None]
        if len(steps(b.T, SR, 3, 20)) == 1:
            break
    FILL.append(fill)
    return norm(b)


FILL = []
PICKED = {
 "hit.fist": (0.24, -18, "Fist", "Dry, short and close. Skin and knuckles, no ring and no tail", [
  ("A", "Round 50 C, from your notes: a rough blow", [(K, ("p_grit",), dict(tau=.05, hi=4500), 0, 0), (K, ("z_glove",), dict(tau=.04, hi=5000), 0, -10)]),
  ("B", "Round 50 A, from your notes: a solid punch", [(K, ("p_body",), dict(tau=.05, hi=4500), 0, 0), (K, ("p_deep",), dict(tau=.04), 0, -2)]),
  ("G", "Hook: rounder and slower", [(K, ("p_body",), dict(tau=.06, r=.88, hi=3500), 0, 0), (K, ("p_perc",), dict(tau=.05), 0, -4)])]),
 "hit.hammer": (0.85, -14.5, "Hammer", "Iron. A heavy blow with a clang in it that rings on", [
  ("C", "Sledge: a wall of iron", [(K, ("q_sledge",), dict(tau=.12, low=1, hi=1500), 0, 0), (K, ("q_ilm",), dict(tau=.40, lo=500, hi=6000, r=.55), 0, 1)]),
  ("G", "Mace: a blunt blow with steel in it", [(K, ("b_bat", 0), dict(tau=.10, low=.8, hi=2000), 0, 0), (K, ("m_fpw", 1), dict(tau=.42, lo=600, hi=6000), 0, 3)]),
  ("H", "Bell-metal: the longest ring", [(K, ("m_door",), dict(tau=.12, low=1, hi=2500), 0, 0), (K, ("b_iron", 0), dict(tau=.34, lo=500, hi=6000, r=.45), 0, 1), (K, ("q_forge",), dict(tau=.44, lo=500, hi=5000, r=.8), 0, 3)])]),
 "hit.staff": (0.32, -17, "Staff", "Hollow wood. A knock you could tell from the next room", [
  ("B", "Round 50 C, from your notes: a light, quick pole", [(K, ("b_spst",), dict(tau=.05, hi=3500), 0, 0), (K, ("w_fence",), dict(tau=.08, hi=2500), 0, -5)]),
  ("C", "Round 50 D, from your notes: a thick club", [(K, ("w_hard",), dict(tau=.10, r=.75, hi=3000), 0, 0), (K, ("b_wsw",), dict(tau=.05, hi=3000), 0, -8)]),
  ("D", "Knock: the clearest wood of the four", [(K, ("q_hwood", 1), dict(tau=.10, r=.8, hi=3500), 0, 0), (K, ("b_wood2",), dict(tau=.05, hi=3500), 0, -10)])]),
 "hit.crush": (1.1, -14, "Giant", "The longest and lowest. The ground takes it and comes loose", [
  ("A", "Round 50 A, from your notes: a great body landing", [(K, ("p_fall",), dict(tau=.20, low=1, r=.8), 0, 0), (K, ("p_dthud",), dict(tau=.30, low=1), 0, 0), (many, ("k_slide", [0, 2, 4], [.18, .3, .44, .6]), dict(tau=.05), 0, -10)]),
  ("C", "Round 50 E, from your notes: earth-shaker", [(K, ("p_huge",), dict(tau=.30, r=.6, low=1), 0, 0), (many, ("k_dirt", [2, 4, 1, 5], [.10, .2, .3, .43, .58]), dict(tau=.05), 0, -11)]),
  ("D", "Boulder: stone, then rubble running off", [(K, ("q_bould",), dict(tau=.26, r=.6, low=1), 0, 0), (K, ("q_house", 4), dict(tau=.26, low=1, r=.8), 0, -2), (many, ("k_deb", [1, 3, 2], [.14, .26, .4, .56]), dict(tau=.04), 0, -11)])]),
 "hit.sword": (0.65, -17, "Sword", "Steel. A bright slice with a ring that hangs in the air", [
  ("B", "Long blade: a cut and a clear ring", [(K, ("s_blade1",), dict(tau=.07, lo=900), 0, -3), (K, ("s_mach",), dict(tau=.34, lo=1500), 0, 0)]),
  ("C", "Fast draw across: mostly steel", [(K, ("q_shing", 1), dict(tau=.34, lo=1500), 0, 0), (K, ("s_deep",), dict(tau=.06, lo=900), 0, -4)]),
  ("D", "Two edges: it slides along something hard", [(K, ("s_holl",), dict(tau=.06, lo=2000), 0, -9), (K, ("q_slide", 2), dict(tau=.20, lo=1800), 0, 0), (K, ("s_ring",), dict(tau=.30, lo=2000), .02, -2)]),
  ("E", "Steel on the bone: brighter", [(K, ("m_sw2",), dict(tau=.32, lo=1500), 0, 0)]),
  ("F", "Backhand cut: it slides, then rings", [(K, ("q_slide", 3), dict(tau=.12, lo=1800), 0, 0), (K, ("q_shing", 0), dict(tau=.32, lo=1500, lead=.03), .01, 0)])]),
 "hit.axe": (0.34, -16.5, "Axe", "A chop, a crack as it splits, and it stops dead. No ring at all", [
  ("A", "Into a trunk", [(K, ("b_axe", 1), dict(tau=.04, low=.7, hi=2500), 0, 0), (K, ("q_wbrk",), dict(tau=.05), .055, -1)]),
  ("B", "Butcher's block: thick and final", [(K, ("q_chop1", 0), dict(tau=.04, low=.8, hi=2500), 0, 0), (K, ("n_cel", 1), dict(tau=.05), .055, -2)]),
  ("C", "Split: something comes apart", [(K, ("s_chop", 1), dict(tau=.04, hi=2500, low=.8), 0, 0), (K, ("q_branch",), dict(tau=.05), .055, -1)]),
  ("E", "Into a trunk, a deeper bite", [(K, ("b_axe", 3), dict(tau=.045, low=.8, hi=2500, r=.88), 0, 0), (K, ("q_wbrk",), dict(tau=.05, r=.8), .06, -1)])]),
 "hit.swarm": (0.65, -17, "Swarm", "A flurry of tiny bites. It never lands as one blow", [
  ("B", "Wasps: stings like dropped pins", [(many, ("q_anf", [0, 1, 2, 3, 4, 5], [0, .05, .1, .14, .2, .25, .31, .36, .43, .5]), dict(tau=.015, lo=1200), 0, 0)]),
  ("C", "Lice: brittle little legs and teeth", [(many, ("e_egg", [0, 2, 3, 4], [0, .06, .1, .16, .21, .27, .33, .4, .47]), dict(tau=.02, lo=1200), 0, 0)]),
  ("D", "Leeches: wet and quick", [(many, ("q_corp", [0, 1], [0, .06, .11, .16, .22, .28, .34, .4, .47]), dict(tau=.022, lo=1200), 0, 0)])]),
 "hit.blocked": (0.5, -17, "Blocked", "A flat, dead clank on a shield. It stops there", [
  ("A", "Shield, flat on", [(K, ("m_shield", 1), dict(tau=0.067, low=.5, lo=250, hi=4500), 0, 0)]),
  ("C", "Shield, braced", [(K, ("m_shield", 4), dict(tau=0.067, low=.5, lo=250, hi=4500), 0, 0)]),
  ("D", "Shield, a step back", [(K, ("m_shield", 3), dict(tau=0.067, low=.5, lo=250, hi=4500), 0, 0)]),
  ("E", "Shield, square on, longer", [(K, ("m_shield", 0), dict(tau=0.084, low=.5, lo=250, hi=4500), 0, 0)]),
  ("F", "Caught on the rim", [(K, ("m_parry",), dict(tau=0.059, low=.4, lo=250, hi=4500), 0, 0), (K, ("m_shield", 1), dict(tau=0.067, lo=600, hi=4500, r=1.1), 0, -5)]),
  ("G", "Plate: a dull clank", [(K, ("m_plhit",), dict(tau=0.055, low=.4, lo=250, hi=4500), 0, 0), (K, ("m_plate",), dict(tau=0.050, low=.3, lo=250), 0, -4)])]),
 "hit.zero": (0.3, -23, "No damage", "Barely there. A soft pat that goes nowhere", [
  ("A", "Shrugged off", [(K, ("m_leath",), dict(tau=.07, hi=2000), 0, 0)]),
  ("B", "A pat", [(K, ("p_blk",), dict(tau=.07, hi=900, low=.7), 0, 0)]),
  ("C", "Brushed aside", [(K, ("z_cm",), dict(tau=.07, hi=2000), 0, 0)]),
  ("E", "Shrugged off, lower", [(K, ("m_leath",), dict(tau=.08, hi=1600, r=.8), 0, 0)]),
  ("F", "A buckle, barely", [(K, ("m_drop",), dict(tau=.05, hi=1800, low=.5), 0, 0)])]),
}


D = dict
ONE = {   # letter, description, layers (recording, seconds, options, dB), fall, rise
 "hit.dagger": (0.2, -19, "Dagger", "One small, fast blade: a slice, or a point going in. Thin and bright, over at once", [
  ("A", "Stab: the blade slides in and stops", [("t_stab", .05, D(lo=1200, low=0), 0)], .028, .03),
  ("B", "Stab: short and firm", [("t_dag", 2.40, D(lo=1000, low=0), 0)], .028, .015),
  ("C", "Stab: a little deeper", [("t_dag", 3.93, D(lo=900, low=0, r=.9), 0)], .032, .015),
  ("D", "Stab, with the swing in it", [("t_dag", 0.0, D(lo=1200, low=0), 0), ("d_jcs2", .02, D(lo=1200), -7)], .028, .025),
  ("E", "Slice: quick and light", [("d_jcs1", .03, D(lo=1200), 0), ("d_slc", .69, D(lo=1200), -2)], .03, .025),
  ("F", "Slice: a cut that runs a little", [("d_cbx", 7.46, D(lo=1200, r=1.2), 0), ("t_dag", 4.72, D(lo=1200, low=0), -2)], .035, .02),
  ("G", "Slice: thin steel, the brightest", [("d_mr34", .06, D(lo=1800), 0), ("t_pmbb", .10, D(lo=1200, low=0), -1)], .028, .02),
  ("H", "Slice: a wet, clean opening", [("q_wmel", 7.29, D(lo=1100, r=1.35), 0), ("t_dag", 1.28, D(lo=1500, low=0), -3)], .035, .015)]),
 "hit.spear": (0.32, -16, "Spear", "One hard thrust. The point is heard first, with weight behind it", [
  ("E", "Quick thrust, your pick from round 52", [("t_punch", .05, D(low=1, hi=1600), 0), ("t_jca2", 0.0, D(lo=700, hi=4000), -14)], .04, .008),
  ("I", "The same thrust, with a sharper point", [("t_punch", .05, D(low=.5, hi=5000), 0), ("t_jca2", 0.0, D(lo=700, hi=9000), -5)], .045, .008),
  ("P", "Between your pick and the sharper one", [("t_punch", .05, D(low=.8, hi=3000), 0), ("t_jca2", 0.0, D(lo=700, hi=7000), -9)], .045, .008),
  ("J", "Quicker and leaner", [("t_punch", .05, D(low=.35, lo=90, hi=6000, r=1.15), 0), ("t_arr5", .14, D(lo=400, hi=9000), -5)], .04, .01),
  ("K", "Arrow-straight", [("t_jca1", .03, D(lo=250, hi=9000, r=.75), 0), ("t_punch", .05, D(low=.6, hi=1800), -1)], .045, .01),
  ("L", "Into wood", [("y_kdw", 0.0, D(lo=200, hi=7000, tau=.05), 0), ("t_punch", .05, D(low=.6, hi=2500), 0)], .05, .008),
  ("M", "Driven home: the hardest", [("y_ngun", .07, D(lo=250, hi=7000, r=.7, tau=.04), -2), ("t_punch", .05, D(low=.7, hi=2500), 0)], .05, .01),
  ("N", "Heavy, with a clear point", [("t_xbow", .28, D(low=.4, lo=100, hi=6000), 0), ("t_arr5", .14, D(lo=500, hi=9000, r=.9), -3)], .055, .015),
  ("O", "A crack and a thud", [("y_nail", 2.06, D(low=.5, lo=100, hi=7000), 0), ("t_scrw", .74, D(low=.6, hi=3000), -2)], .05, .01)]),
 "hit.bite": (0.45, -15.5, "Great jaws", "Jaws shut on bone: one big crunch, full of splinters", [
  ("A", "Clean, hard crunch", [("e_hard5", .12, D(r=.75), 0), ("e_mon", .81, D(low=1, hi=700), -4)], .085, .012),
  ("B", "Bone giving way", [("n_leek", .25, D(r=.75), 0), ("q_tail", 1.05, D(low=1, hi=600), -5)], .10, .01),
  ("C", "Wet jaws, close up", [("j_zom", .44, D(r=.8, low=.8), 0), ("e_juicy", 0.0, D(r=.7), -2)], .085, .02),
  ("D", "Heavy: a body in the mouth", [("j_hvy", .48, D(r=.85, low=1), 0), ("e_mon", .81, D(low=1, hi=700, r=.85), -5)], .10, .01),
  ("E", "Thick and splintering", [("j_leek", .18, D(r=.75, tau=.07), 0), ("j_cbk", .21, D(low=1, hi=800, r=.7), -5)], .09, .01),
  ("F", "Dry crack", [("n_b34", .25, D(r=.55), 0), ("q_dog", .12, D(low=1, hi=700), -5)], .09, .012),
  ("G", "Gristle: lower and chewier", [("e_celb", .22, D(r=.65), 0), ("q_tail", .51, D(low=1, hi=600), -5)], .11, .02),
  ("H", "Brittle: ribs", [("h_brk", .21, D(r=.7), 0), ("n_dry", 0.0, D(r=.7, low=.8), -3), ("q_dog", .12, D(low=1, hi=600, r=.8), -3)], .10, .012)]),
 "hit.claw": (0.5, -16, "Claws", "One long raking tear. It opens at once and keeps tearing", [
  ("A", "Long rake, from round 51 B", [("q_tsh", 0.4, D(lo=700, r=.9), 0), ("r_c44", .02, D(lo=700, r=.8), -3)], .09, .02),
  ("B", "Hide, from round 51 C", [("c_crr", .89, D(lo=600, r=.8), 0), ("s_rip", .34, D(lo=600, r=.8), -2), ("d_rip", .33, D(lo=800, r=.7), -3)], .08, .015),
  ("C", "Ragged and wide", [("r_box2", 1.62, D(lo=700, r=.8), 0), ("r_mag", .39, D(lo=800, r=.8), -3)], .09, .015),
  ("D", "Deep: the lowest tear", [("r_env", 6.89, D(lo=500, r=.9), 0), ("q_guts", .10, D(lo=600), -3)], .10, .015),
  ("E", "Talons: thin and fast", [("r_craft", 12.71, D(lo=1000, hi=8000, r=.8), 0), ("r_c13", .07, D(lo=800, r=.8), -3)], .07, .015),
  ("F", "Sailcloth", [("q_carp", .30, D(lo=700, r=.8), 0), ("r_craft", 4.30, D(lo=800, hi=8000, r=.7), -4)], .09, .015),
  ("G", "Bark and skin", [("r_wood", .26, D(lo=600, r=.85), 0), ("r_skin", 2.26, D(lo=700, r=.8), -2)], .09, .015),
  ("H", "Smooth: one clean pull", [("r_prp", .38, D(lo=700, hi=8000, r=.75), 0), ("r_card", .94, D(lo=700, r=.8), -4)], .10, .02)]),
 "hit.pincer": (0.34, -15.5, "Pincers", "One hard crunch of shell closing on something, with real force behind it", [
  ("I", "Crab: the shell shuts and something gives", [("h_crab", .09, D(low=1, lo=70, hi=7000, r=.85), 0), ("s_bil", .21, D(low=1, lo=70, hi=2500, r=.8), -4)], .06, .01),
  ("J", "Great claw: the heaviest", [("q_heads", .14, D(low=1, lo=60, hi=5000, r=.75), 0), ("j_crab9", 0.0, D(low=.8, hi=7000, r=.8), -2)], .07, .008),
  ("K", "Bone caught in it", [("n_snap", 0.0, D(low=.8, hi=7000, r=.8), 0), ("s_bil", .21, D(low=1, lo=70, hi=2000, r=.7), -1)], .06, .01),
  ("L", "Lobster: loud and wooden", [("w_saw", .36, D(low=1, lo=70, hi=6000, r=.8), 0), ("n_poly", 1.53, D(lo=300, hi=7000, r=.55), -3)], .06, .008),
  ("M", "Stone-hard shell", [("k_ham", 0.0, D(low=1, lo=70, hi=5000, r=.9), 0), ("h_pep", .77, D(lo=300, hi=7000, r=.6), -2)], .06, .008),
  ("N", "It cracks right through", [("s_snap9", .35, D(lo=200, hi=7000, r=.6), 0), ("s_ice1", .61, D(low=.5, lo=110, hi=6000), -2)], .065, .01),
  ("O", "Mantis: harder and quicker", [("q_cab", 1.12, D(lo=150, hi=7000, r=.65), 0), ("q_heads", .14, D(low=1, lo=70, hi=2500), -1)], .045, .008),
  ("P", "Shut like a trap", [("s_umb", .25, D(lo=250, hi=6000, r=.6), -4), ("w_saw", .36, D(low=1, lo=60, hi=4000, r=.65), 0), ("s_snap9", .35, D(lo=400, hi=7000, r=.7), -4)], .06, .008)]),
 "hit.lash": (0.36, -16.5, "Whip", "One crack, with the air still in it", [
  ("A", "Bullwhip", [("q_whip", 0.0, D(lo=900, low=0, tau=.03), 0)], .035, .07),
  ("B", "Whip: a rounder snap", [("w_whip21", .10, D(lo=500, low=0, tau=.05), 0)], .04, .06),
  ("C", "Leather strap", [("l_flog", .0, D(lo=800, low=0), 0), ("w_strap", .23, D(lo=900), -6)], .045, .06),
  ("D", "Switch: thin and stinging", [("q_sling", 0.0, D(lo=900, low=0, tau=.03), 0), ("w_pole", .76, D(lo=900, tau=.03), -3)], .035, .06),
  ("E", "Chain", [("l_chain", 0.0, D(lo=900, hi=8000, r=.85, tau=.09), 0), ("w_rope3", .66, D(lo=400, hi=4000), -5)], .08, .06),
  ("F", "Rope end", [("l_flog", 1.5, D(lo=700, low=0, r=.85), 0), ("w_rwf", 3.12, D(lo=400), -4)], .05, .06),
  ("G", "Bullwhip, longer and lower", [("q_whip", 0.0, D(lo=600, low=0, r=.8, tau=.04), 0), ("w_whip21", .10, D(lo=500, r=.8, tau=.06), -5)], .055, .075),
  ("H", "Tail of a whip: quickest", [("w_whip21", .10, D(lo=900, low=0, r=1.3), 0), ("q_whip", 0.0, D(lo=1500, low=0, r=1.2), -3)], .035, .05)]),
 "hit.tentacle": (0.5, -16, "Tentacles and tails", "One heavy, wet slap. Dark and soft, and it clings a moment", [
  ("A", "Fat and wet", [("g_mud", .06, D(low=.8, hi=1800), 0), ("g_b22", 1.27, D(hi=2500, r=.8), -4)], .12, .02),
  ("B", "Slick: the softest", [("x_b16", .04, D(low=.8, hi=1800, r=.85), 0), ("g_jel", .07, D(hi=2500, r=.6), -6)], .11, .015),
  ("C", "Heavy: a whole limb", [("p_smash", 0.0, D(low=.8, hi=1600), 0), ("g_b05", .17, D(hi=2500, r=.7), -4)], .12, .02),
  ("D", "Tail: long and meaty", [("l_tail", .13, D(low=.8, hi=1600), 0), ("x_tomq", 1.12, D(hi=2500, r=.6), -6)], .15, .03),
  ("E", "Slap and spray", [("x_fg49", .06, D(hi=2500, r=.6), 0), ("x_wb11", .06, D(low=.8, hi=1200), 0)], .11, .02),
  ("F", "Thick and sticky", [("x_js1", 2.48, D(hi=2200, r=.7), 0), ("x_wb4", .06, D(low=.8, hi=1200), -1)], .13, .02),
  ("G", "Off the water", [("x_fish", .08, D(hi=2500, r=.6), 0), ("x_wb14", .11, D(low=.8, hi=1200), -1)], .13, .02),
  ("H", "Dull and deep", [("g_mud", .06, D(low=1, hi=1300, r=.75), 0), ("g_splt", 0.0, D(hi=1800, r=.5), -8)], .14, .025)]),
}
KEPT = {"hit.dagger": "BCDE", "hit.spear": "LM", "hit.pincer": "KN", "hit.bite": "BDG", "hit.claw": "CDE", "hit.lash": "AFG", "hit.tentacle": "ACE", "hit.blocked": "ADF", "hit.zero": "CE"}   # round 52; spear and pincer, round 53
SHAPE = {"hit.claw": dict(hold=.11), "hit.lash": dict(air=.3, hold=.006), "hit.pincer": dict(hold=.01), "hit.dagger": dict(hold=.02), "hit.tentacle": dict(hold=.03)}


def main():
    meta = []

    def put(ev, n, lufs, name, desc, letter, text, L, picked):
        p = os.path.join(OUT, "%s_%s.wav" % (ev.replace(".", "_"), letter))
        LC.dsp.save(p, LC.build(n, L, lufs, fade=min(0.15, n * 0.3), top=10000, low=45))
        meta.append({"event": ev, "take": letter, "name": name, "desc": desc, "text": text, "path": os.path.basename(p), "picked": picked})
    for ev, (n, lufs, name, desc, takes) in PICKED.items():
        for letter, text, layers in takes:
            CUR[:] = [ev, letter]
            put(ev, n, lufs, name, desc, letter, text, [(fn(*a, **o), at, db) for fn, a, o, at, db in layers], letter in KEPT.get(ev, letter))
    for ev, (n, lufs, name, desc, takes) in ONE.items():
        for letter, text, layers, tau, rise, *more in takes:
            CUR[:] = [ev, letter]
            y = one(layers, tau, rise, **SHAPE.get(ev, {})) if layers else K("t_scrw", 2, tau=.06, low=1, hi=2000)
            put(ev, n, lufs, name, desc, letter, text, [(y, 0, 0)], letter in KEPT.get(ev, ""))
    json.dump({"takes": meta, "sources": {k: sorted(f for f, o in OWNER.items() if o == k) for k in list(PICKED) + list(ONE)}}, open(os.path.join(OUT, "meta.json"), "w"), indent=1, ensure_ascii=False)
    print(len(meta), "takes from", len(OWNER), "recordings, none shared; fill", FILL)


if __name__ == "__main__":
    main()
