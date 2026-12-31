"""Physical hits, second pass (2026-12-30).

Cole on the first pass: "a lot of reused sounds across all of these hits [...] it's better to not have consistent
undertones like cloth sounds or flesh sounds [...] focus on making every individual kind of attack sound unique from the
other one so they're always distinguishable." So:
- no layer for what is struck, and no common thud underneath;
- a recording belongs to one kind of attack only (raw() stops the build if not); within a kind the takes are close
  relatives, eight of each, because he would rather hear more options than miss a good one;
- each kind has its own shape in time as well as its own material: a dagger is two ticks, a claw three rips, a giant a
  long fall, a whip a hiss and then a crack.
Fist A, B, C, Hammer D, Staff A, C, D and Giant A, C, E are the ones he had kept; Staff and Giant now have weights of
their own in place of the shared punches.

python3 build.py SRC1 SRC2 COURSES_SRC OUT_DIR      (sel.json: key to file; onsets.json from an.py)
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

SR = 48000
DIRS, OUT = sys.argv[1:4], sys.argv[4]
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


KINDS = {
 "hit.fist": (0.24, -18, "Fist", "Dry, short and close. Skin and knuckles, no ring and no tail", [
  ("Round 50 C, from your notes: a rough blow", [(K, ("p_grit",), dict(tau=.05, hi=4500), 0, 0), (K, ("z_glove",), dict(tau=.04, hi=5000), 0, -10)]),
  ("Round 50 A, from your notes: a solid punch", [(K, ("p_body",), dict(tau=.05, hi=4500), 0, 0), (K, ("p_deep",), dict(tau=.04), 0, -2)]),
  ("Round 50 B, from your notes: a gut punch", [(K, ("p_lb",), dict(tau=.06, hi=1100, low=.8), 0, 0), (K, ("p_let",), dict(tau=.05, hi=1400, low=.7), 0, -3)]),
  ("Backhand: a sharp smack", [(K, ("p_perc",), dict(tau=.05), 0, 0), (K, ("p_slap",), dict(tau=.04, hi=6000), 0, -6)])]),
 "hit.hammer": (0.85, -14.5, "Hammer", "Iron. A heavy blow with a clang in it that rings on", [
  ("Round 50 D, from your notes, with more behind it", [(K, ("b_orc",), dict(tau=.12, low=.9, hi=2500), 0, 0), (K, ("q_forge",), dict(tau=.36, lo=500, hi=6000), 0, 1)]),
  ("Anvil: a crack, then the iron sings", [(K, ("p_ham",), dict(tau=.12, low=1, hi=3500), 0, 0), (K, ("q_anv", 1), dict(tau=.34, lo=500, hi=6000, r=.75), 0, -2)]),
  ("Sledge: a wall of iron", [(K, ("q_sledge",), dict(tau=.12, low=1, hi=1500), 0, 0), (K, ("q_ilm",), dict(tau=.40, lo=500, hi=6000, r=.55), 0, 1)]),
  ("Great maul: slow, deep and ringing", [(K, ("q_large",), dict(tau=.30, low=1, hi=5000), 0, -1), (K, ("m_hub",), dict(tau=.40, lo=500, hi=5000, r=.8), 0, 1), (K, ("m_anv",), dict(tau=.12, low=1), 0, -5)])]),
 "hit.staff": (0.32, -17, "Staff", "Hollow wood. A knock you could tell from the next room", [
  ("Round 50 A, from your notes: across the body, with wood for weight", [(K, ("q_plank",), dict(tau=.10, hi=3000), 0, 0), (K, ("b_wood1",), dict(tau=.05, hi=3500), 0, -5)]),
  ("Round 50 C, from your notes: a light, quick pole", [(K, ("b_spst",), dict(tau=.05, hi=3500), 0, 0), (K, ("w_fence",), dict(tau=.08, hi=2500), 0, -5)]),
  ("Round 50 D, from your notes: a thick club", [(K, ("w_hard",), dict(tau=.10, r=.75, hi=3000), 0, 0), (K, ("b_wsw",), dict(tau=.05, hi=3000), 0, -8)]),
  ("Knock: the clearest wood of the four", [(K, ("q_hwood", 1), dict(tau=.10, r=.8, hi=3500), 0, 0), (K, ("b_wood2",), dict(tau=.05, hi=3500), 0, -10)])]),
 "hit.crush": (1.1, -14, "Giant", "The longest and lowest. The ground takes it and comes loose", [
  ("Round 50 A, from your notes: a great body landing", [(K, ("p_fall",), dict(tau=.20, low=1, r=.8), 0, 0), (K, ("p_dthud",), dict(tau=.30, low=1), 0, 0), (many, ("k_slide", [0, 2, 4], [.18, .3, .44, .6]), dict(tau=.05), 0, -10)]),
  ("Round 50 C, from your notes: a falling tree", [(K, ("w_crea",), dict(tau=.22, low=.9, r=.8), 0, 0), (K, ("q_beam",), dict(tau=.34, low=1), 0, -1)]),
  ("Round 50 E, from your notes: earth-shaker", [(K, ("p_huge",), dict(tau=.30, r=.6, low=1), 0, 0), (many, ("k_dirt", [2, 4, 1, 5], [.10, .2, .3, .43, .58]), dict(tau=.05), 0, -11)]),
  ("Boulder: stone, then rubble running off", [(K, ("q_bould",), dict(tau=.26, r=.6, low=1), 0, 0), (K, ("q_house", 4), dict(tau=.26, low=1, r=.8), 0, -2), (many, ("k_deb", [1, 3, 2], [.14, .26, .4, .56]), dict(tau=.04), 0, -11)])]),
 "hit.sword": (0.65, -17, "Sword", "Steel. A bright slice with a ring that hangs in the air", [
  ("A clean slice, the edge singing after", [(K, ("q_sword",), dict(tau=.08, lo=1500), 0, -7), (K, ("q_gleam",), dict(tau=.34, lo=2200, lead=.05), 0, 0)]),
  ("Long blade: a cut and a clear ring", [(K, ("s_blade1",), dict(tau=.07, lo=900), 0, -3), (K, ("s_mach",), dict(tau=.34, lo=1500), 0, 0)]),
  ("Fast draw across: mostly steel", [(K, ("q_shing", 1), dict(tau=.34, lo=1500), 0, 0), (K, ("s_deep",), dict(tau=.06, lo=900), 0, -4)]),
  ("Two edges: it slides along something hard", [(K, ("s_holl",), dict(tau=.06, lo=2000), 0, -9), (K, ("q_slide", 2), dict(tau=.20, lo=1800), 0, 0), (K, ("s_ring",), dict(tau=.30, lo=2000), .02, -2)])]),
 "hit.axe": (0.34, -16.5, "Axe", "A chop, a crack as it splits, and it stops dead. No ring at all", [
  ("Into a trunk", [(K, ("b_axe", 1), dict(tau=.04, low=.7, hi=2500), 0, 0), (K, ("q_wbrk",), dict(tau=.05), .055, -1)]),
  ("Butcher's block: thick and final", [(K, ("q_chop1", 0), dict(tau=.04, low=.8, hi=2500), 0, 0), (K, ("n_cel", 1), dict(tau=.05), .055, -2)]),
  ("Split: something comes apart", [(K, ("s_chop", 1), dict(tau=.04, hi=2500, low=.8), 0, 0), (K, ("q_branch",), dict(tau=.05), .055, -1)]),
  ("Felling stroke: the heaviest", [(K, ("q_axei",), dict(tau=.05, low=1, hi=2500, r=.8), 0, 0), (K, ("w_short", 1), dict(tau=.06, r=1.1, lo=400), .06, 2)])]),
 "hit.dagger": (0.24, -19, "Dagger", "Two quick little stabs, in and in. Small, thin and fast", [
  ("In, in", [(K, ("t_dag", 0), dict(tau=.02, lo=1500), 0, 0), (K, ("t_dag", 1), dict(tau=.025, lo=1500), .085, -1)]),
  ("A needle: the thinnest", [(K, ("t_pmbb",), dict(tau=.02, lo=1500), 0, 0), (K, ("t_jca1",), dict(tau=.02, lo=1500), .08, -1)]),
  ("Quick and nasty, a little wet", [(K, ("t_stab",), dict(tau=.02, lo=1500), 0, 0), (K, ("s_blade4",), dict(tau=.025, lo=1500), .085, -1)]),
  ("Rapier: a flick and a prick", [(K, ("q_xarr",), dict(tau=.02, lo=1500), 0, 0), (K, ("s_blade14",), dict(tau=.025, lo=1500), .08, -1)])]),
 "hit.spear": (0.6, -16, "Spear", "A deep thrust, a beat, and then it is pulled out", [
  ("Driven in, dragged out", [(K, ("t_punch",), dict(tau=.06, low=1, hi=2000), 0, 0), (K, ("t_dis", 4), dict(tau=.12, lo=500, hi=7000), .24, -2)]),
  ("Punched through", [(K, ("t_xbow",), dict(tau=.06, low=1, hi=2500), 0, 0), (K, ("q_pry", 0), dict(tau=.12, lo=500), .24, -2)]),
  ("Pike: the most weight behind it", [(K, ("b_shov",), dict(tau=.07, low=1, hi=2000), 0, 0), (K, ("q_wmel", 0), dict(tau=.13, lo=600), .25, 1)]),
  ("Lance: a deep thud and a sucking pull", [(K, ("t_scrw", 2), dict(tau=.06, low=1, hi=2000), 0, 0), (K, ("q_water", 0), dict(tau=.12, lo=500), .24, -2)])]),
 "hit.bite": (0.6, -15.5, "Great jaws", "Jaws clamp, then bone goes: crunch, crunch", [
  ("Clamp and crunch", [(K, ("e_mon",), dict(tau=.09, low=.8, hi=2500), 0, -5), (K, ("e_hard5",), dict(tau=.06, r=.8), .11, 1), (K, ("n_leek",), dict(tau=.08, r=.8), .23, 0)]),
  ("Shaken: it bites, and bites down again", [(K, ("e_juicy", 0), dict(tau=.05, r=.7), 0, -5), (K, ("n_wetb",), dict(tau=.05, r=.8), .11, 1), (K, ("e_juicy", 3), dict(tau=.09, r=.8), .23, 0)]),
  ("Bone breaker", [(K, ("q_tail", 0), dict(tau=.09, low=.8, hi=2500), 0, -5), (K, ("n_b34",), dict(tau=.05, r=.6), .11, 0), (K, ("h_brk", 0), dict(tau=.08, r=.75), .23, 1)]),
  ("Slow crush: the pressure builds, then gives", [(K, ("q_dog", 1), dict(tau=.08, low=.8, hi=2500), 0, -5), (K, ("e_celb",), dict(tau=.05, r=.75), .11, 0), (K, ("q_ice", 1), dict(tau=.09, r=.8), .23, 1)])]),
 "hit.swarm": (0.65, -17, "Swarm", "A flurry of tiny bites. It never lands as one blow", [
  ("Rats: gnawing all over", [(many, ("e_apple", [0, 1], [0, .05, .09, .15, .19, .26, .31, .39, .46]), dict(tau=.02, r=1.45, lo=1500), 0, 0)]),
  ("Wasps: stings like dropped pins", [(many, ("q_anf", [0, 1, 2, 3, 4, 5], [0, .05, .1, .14, .2, .25, .31, .36, .43, .5]), dict(tau=.015, lo=1200), 0, 0)]),
  ("Lice: brittle little legs and teeth", [(many, ("e_egg", [0, 2, 3, 4], [0, .06, .1, .16, .21, .27, .33, .4, .47]), dict(tau=.02, lo=1200), 0, 0)]),
  ("Leeches: wet and quick", [(many, ("q_corp", [0, 1], [0, .06, .11, .16, .22, .28, .34, .4, .47]), dict(tau=.022, lo=1200), 0, 0)])]),
 "hit.claw": (0.5, -16, "Claws", "Three rips, one after another, tearing downward", [
  ("Ragged: cloth going in three places", [(K, ("q_box", 1), dict(tau=.035, r=1.15, lo=500), 0, 0), (K, ("q_box", 2), dict(tau=.035, lo=500), .075, 0), (K, ("q_box", 4), dict(tau=.11, r=.85, lo=400), .15, 0)]),
  ("Long rake: one tear that runs", [(K, ("q_tsh", 4), dict(tau=.04, r=1.2, lead=.02, lo=500), 0, 0), (K, ("q_tsh", 0), dict(tau=.04, r=1.0, lo=500), .075, 0), (K, ("q_tsh", 5), dict(tau=.13, r=.85, lo=400), .15, 0)]),
  ("Deep: hide, not cloth", [(K, ("c_crr", 0), dict(tau=.035, r=1.15, lo=500), 0, 0), (K, ("s_rip", 1), dict(tau=.035, lo=500), .075, 0), (K, ("c_crr", 3), dict(tau=.11, r=.8, lo=400), .15, 0)]),
  ("Talons: thin and quick", [(K, ("q_card", 3), dict(tau=.035, r=1.1, lo=500, hi=8000), 0, 0), (K, ("q_card", 0), dict(tau=.035, r=.95, lo=500, hi=8000), .07, 0), (K, ("q_card", 4), dict(tau=.11, r=.8, lo=400, hi=7000), .14, 0)])]),
 "hit.pincer": (0.3, -19.5, "Pincers", "Click, clack: two hard shells snapping shut", [
  ("Crab: a hollow snap", [(K, ("h_pep", 0), dict(tau=.022, r=.8, lo=400), 0, -2), (K, ("h_pep", 1), dict(tau=.035, r=.7, lo=400), .11, 0)]),
  ("Great claw: heavier shell", [(K, ("q_heads",), dict(tau=.022, r=1.2, lo=400, hi=5000), 0, -2), (K, ("h_crab",), dict(tau=.04, lo=400, hi=5000), .11, 0)]),
  ("Beetle: small, dry and hard", [(K, ("q_bark", 1), dict(tau=.022, lo=400, hi=5000, r=.7), 0, -2), (K, ("q_bark", 0), dict(tau=.035, lo=400, hi=5000), .11, 0)]),
  ("Lobster: loud and wooden", [(K, ("q_brick",), dict(tau=.022, lo=400, hi=5000, r=1.3), 0, -2), (K, ("w_saw", 2), dict(tau=.035, lo=400, hi=5000), .11, 0)])]),
 "hit.lash": (0.5, -16, "Whip", "A hiss through the air, then the crack", [
  ("Bullwhip", [(rush, ("q_whip", 1), {}, 0, -5), (K, ("q_whip", 0), dict(tau=.05, lead=.004, lo=700), .13, 0)]),
  ("Leather: a thicker strap", [(rush, ("l_rope",), {}, 0, -4), (K, ("l_flog", 5), dict(tau=.05, low=.1, lo=500), .13, 0), (K, ("q_spurt",), dict(tau=.02, lo=1500), .13, -3)]),
  ("Chain: links whistle round and bite", [(rush, ("q_bambo", 1), {}, 0, -5), (K, ("l_chain", 0), dict(tau=.10, lo=900, hi=7000, r=.8), .13, 0)]),
  ("Switch: thin and stinging", [(rush, ("c_fast", 1), dict(lo=1500), 0, -5), (K, ("c_fast", 0), dict(tau=.04, lo=900), .12, -1), (K, ("q_sling",), dict(tau=.03, low=.1, lo=700), .12, 0)])]),
 "hit.tentacle": (0.6, -16, "Tentacles and tails", "A dark, wet slap that sticks, then peels away", [
  ("Slap: fat and wet", [(K, ("g_mud",), dict(tau=.11, low=.6, hi=1800), 0, 0), (K, ("g_b22",), dict(tau=.12, r=.7, hi=3000), 0, -4), (many, ("g_tom", [1, 2, 3], [.24, .29, .35, .42]), dict(tau=.02, hi=3500, r=.7), 0, -7)]),
  ("Suckers: it sticks, then lets go", [(K, ("p_smash",), dict(tau=.12, low=.7, hi=1800), 0, 0), (many, ("g_b63", [1, 0, 2], [.22, .27, .32, .38, .45]), dict(tau=.02, hi=3500, r=.8), 0, -6)]),
  ("Slime: the softest", [(K, ("g_b05",), dict(tau=.12, r=.6, low=.7, hi=1800), 0, 0), (many, ("q_orng", [0, 1, 3], [.22, .28, .33, .41]), dict(tau=.02, hi=3500, r=.6), 0, -6)]),
  ("Tail: long, meaty and heavy", [(K, ("l_tail", 1), dict(tau=.15, low=.8, hi=1800), 0, 0), (many, ("g_splt", [0, 1], [.23, .29, .36, .44]), dict(tau=.025, hi=3500, r=.55), 0, -7)])]),
 "hit.blocked": (0.5, -17, "Blocked", "A flat, dead clank on a shield. It stops there", [
  ("Shield, flat on", [(K, ("m_shield", 1), dict(tau=0.067, low=.5, lo=250, hi=4500), 0, 0)]),
  ("Shield, caught low", [(K, ("m_shield", 2), dict(tau=0.067, low=.5, lo=250, hi=4500), 0, 0)]),
  ("Shield, braced", [(K, ("m_shield", 4), dict(tau=0.067, low=.5, lo=250, hi=4500), 0, 0)]),
  ("Shield, a step back", [(K, ("m_shield", 3), dict(tau=0.067, low=.5, lo=250, hi=4500), 0, 0)])]),
 "hit.zero": (0.3, -23, "No damage", "Barely there. A soft pat that goes nowhere", [
  ("Shrugged off", [(K, ("m_leath",), dict(tau=.07, hi=2000), 0, 0)]),
  ("A pat", [(K, ("p_blk",), dict(tau=.07, hi=900, low=.7), 0, 0)]),
  ("Brushed aside", [(K, ("z_cm",), dict(tau=.07, hi=2000), 0, 0)])]),
}

MORE = {
 "hit.fist": [
  ("Knuckles: harder and bonier", [(K, ("p_head", 3), dict(tau=.05, hi=3500), 0, 0)]),
  ("Body shot", [(K, ("p_light",), dict(tau=.05), 0, 0), (K, ("p_keep",), dict(tau=.05, hi=4000), 0, -2)]),
  ("Hook: rounder and slower", [(K, ("p_body",), dict(tau=.06, r=.88, hi=3500), 0, 0), (K, ("p_perc",), dict(tau=.05), 0, -4)]),
  ("Jab: the quickest", [(K, ("p_grit",), dict(tau=.032, r=1.18, hi=5000), 0, 0), (K, ("p_slap",), dict(tau=.03, hi=5000, r=.9), 0, -9)])],
 "hit.hammer": [
  ("Warhammer: a tighter clang", [(K, ("p_ham", 2), dict(tau=.12, low=1, hi=3000), 0, 0), (K, ("q_anv", 0), dict(tau=.34, lo=500, hi=6000, r=.8), 0, -1)]),
  ("Forge hammer: lower iron", [(K, ("p_ham", 3), dict(tau=.12, low=1, hi=3000), 0, 0), (K, ("q_anv", 2), dict(tau=.36, lo=400, hi=5500, r=.62), 0, 0)]),
  ("Mace: a blunt blow with steel in it", [(K, ("b_bat", 0), dict(tau=.10, low=.8, hi=2000), 0, 0), (K, ("m_fpw", 1), dict(tau=.42, lo=600, hi=6000), 0, 3)]),
  ("Bell-metal: the longest ring", [(K, ("m_door",), dict(tau=.12, low=1, hi=2500), 0, 0), (K, ("b_iron", 0), dict(tau=.34, lo=500, hi=6000, r=.45), 0, 1), (K, ("q_forge",), dict(tau=.44, lo=500, hi=5000, r=.8), 0, 3)])],
 "hit.staff": [
  ("Knock, a little deeper", [(K, ("q_hwood", 3), dict(tau=.10, r=.72, hi=3200), 0, 0)]),
  ("Crook: two woods together", [(K, ("b_spst", 3), dict(tau=.05, r=.85, hi=3500), 0, 0), (K, ("w_fence", 3), dict(tau=.08, hi=2500), 0, -4)]),
  ("Cudgel: short and stout", [(K, ("q_hwood", 0), dict(tau=.08, r=.65, hi=3000), 0, 0), (K, ("b_wood2",), dict(tau=.04, r=.8, hi=3500), 0, -7)]),
  ("Pole end: a hollow poke", [(K, ("q_plank", 1), dict(tau=.08, hi=3000), 0, 0), (K, ("w_hard", 1), dict(tau=.07, r=.85, hi=3000), 0, -2)])],
 "hit.crush": [
  ("Quake: the floor rolls", [(K, ("q_quake", 1), dict(tau=.42, low=1, hi=1200), 0, 0), (K, ("p_stomp", 4), dict(tau=.16, r=.6, low=1), 0, -4)]),
  ("Toppling: wood and weight", [(K, ("q_tree", 4), dict(tau=.34, low=1, hi=3500), 0, 0), (K, ("p_fallw",), dict(tau=.2, r=.7, low=1), 0, 0)]),
  ("Stamp: straight down", [(K, ("q_erad", 3), dict(tau=.30, low=1, hi=3000), 0, 0), (K, ("p_huge",), dict(tau=.22, r=.7, low=1), 0, -2)]),
  ("Landslide: stones after the blow", [(K, ("q_house", 0), dict(tau=.24, r=.6, low=1), 0, 0), (K, ("q_house", 5), dict(tau=.26, low=1, r=.8), 0, 0), (many, ("k_deb", [1, 3, 2], [.16, .27, .41, .55, .66]), dict(tau=.04, r=.8), 0, -10)])],
 "hit.sword": [
  ("Steel on the bone: brighter", [(K, ("m_sw2",), dict(tau=.32, lo=1500), 0, 0)]),
  ("Backhand cut: it slides, then rings", [(K, ("q_slide", 3), dict(tau=.12, lo=1800), 0, 0), (K, ("q_shing", 0), dict(tau=.32, lo=1500, lead=.03), .01, 0)]),
  ("Short sword: a smaller ring", [(K, ("s_mach", 1), dict(tau=.26, lo=1500, r=1.12), 0, 0), (K, ("s_deep",), dict(tau=.05, lo=1200), 0, -7)]),
  ("Greatsword: longer and lower steel", [(K, ("s_mach", 2), dict(tau=.38, lo=1100, r=.8), 0, 0), (K, ("s_blade1",), dict(tau=.07, lo=900, r=.85), 0, -5)])],
 "hit.axe": [
  ("Into a trunk, a deeper bite", [(K, ("b_axe", 3), dict(tau=.045, low=.8, hi=2500, r=.88), 0, 0), (K, ("q_wbrk",), dict(tau=.05, r=.8), .06, -1)]),
  ("Cleaver: a quick, wet chop", [(K, ("q_chop2",), dict(tau=.045, low=.8, hi=2500), 0, 0), (K, ("n_cel", 5), dict(tau=.05, r=.85), .055, -1)]),
  ("Kindling: more splinter than weight", [(K, ("s_chop", 3), dict(tau=.045, low=.9, hi=2500), 0, 0), (K, ("w_pile", 1), dict(tau=.06, lo=500), .055, 0)]),
  ("Two-hander", [(K, ("b_axe", 2), dict(tau=.05, low=1, hi=2200, r=.8), 0, 0), (K, ("q_branch",), dict(tau=.055, r=.8), .06, 0)])],
 "hit.dagger": [
  ("In, in: drier", [(K, ("t_dag", 3), dict(tau=.022, lo=1500), 0, 0), (K, ("t_dag", 4), dict(tau=.025, lo=1500), .085, 0)]),
  ("Dart: two hard little points", [(K, ("t_jca2",), dict(tau=.02, lo=1500), 0, 0), (K, ("t_arr5",), dict(tau=.025, lo=1500), .08, 0)]),
  ("Shiv: rougher", [(K, ("t_dag", 2), dict(tau=.022, lo=1400, r=.9), 0, 0), (K, ("t_pmbb",), dict(tau=.025, lo=1400, r=.9), .085, 0)]),
  ("Flurry: the fastest pair", [(K, ("s_blade4",), dict(tau=.02, lo=1500, r=1.15), 0, 0), (K, ("t_stab",), dict(tau=.022, lo=1500, r=1.12), .065, 0)])],
 "hit.spear": [
  ("Boar spear: close and heavy", [(K, ("t_scrw", 1), dict(tau=.06, low=1, hi=2000), 0, 0), (K, ("t_dis", 5), dict(tau=.12, lo=500, hi=7000), .24, -1)]),
  ("Trident: a wider wound", [(K, ("t_scrw", 3), dict(tau=.06, low=1, hi=2000), 0, 0), (K, ("q_pry", 1), dict(tau=.13, lo=500), .23, -1)]),
  ("Halberd point: slower", [(K, ("t_punch",), dict(tau=.07, low=1, hi=1800, r=.82), 0, 0), (K, ("q_wmel", 4), dict(tau=.12, lo=500), .26, -1)]),
  ("Harpoon: it does not want to come out", [(K, ("b_shov",), dict(tau=.07, low=1, hi=1800, r=.85), 0, 0), (K, ("q_water", 3), dict(tau=.10, lo=400, r=.8), .24, 0), (K, ("t_dis", 3), dict(tau=.10, lo=500, hi=7000), .33, -4)])],
 "hit.bite": [
  ("Hound: quick, hard crunches", [(K, ("e_mon",), dict(tau=.08, low=.8, hi=2500, r=1.15), 0, -4), (K, ("e_cf",), dict(tau=.05, r=.8), .10, 1), (K, ("q_ice", 0), dict(tau=.08), .21, 0)]),
  ("Gristle: slower, chewier", [(K, ("q_tail", 1), dict(tau=.09, low=.8, hi=2500), 0, -5), (K, ("n_dry",), dict(tau=.06, r=.7), .12, 0), (K, ("q_nuts", 0), dict(tau=.08, r=.7), .25, 1)]),
  ("Whole mouthful", [(K, ("q_dog", 0), dict(tau=.08, low=.8, hi=2500), 0, -4), (K, ("q_nuts", 3), dict(tau=.05, r=.8), .11, 0), (K, ("q_apl",), dict(tau=.08, r=.75), .23, 1)]),
  ("Wet and splintering", [(K, ("e_juicy", 2), dict(tau=.06, r=.65), 0, -4), (K, ("n_snap", 1), dict(tau=.05, r=.6), .11, 1), (K, ("e_jcrk", 0), dict(tau=.09, r=.75), .23, 1)])],
 "hit.swarm": [
  ("Gnats: the smallest", [(many, ("q_skit", [0, 2], [0, .04, .09, .13, .18, .22, .27, .33, .38, .44, .5]), dict(tau=.012, lo=1200, r=.8), 0, 0)]),
  ("Beetles: clicking as they bite", [(many, ("q_snip", [0, 1, 2, 3, 4, 5], [0, .05, .11, .16, .21, .28, .33, .4, .47]), dict(tau=.015, lo=1200, r=.6), 0, 0)]),
  ("Roaches: dry and busy", [(many, ("n_crep", [0, 1], [0, .05, .09, .15, .2, .26, .3, .37, .42, .49]), dict(tau=.018, lo=1200, r=1.2), 0, 0)]),
  ("Hornets: heavier stings", [(many, ("q_anf", [4, 2, 5, 0], [0, .06, .12, .17, .24, .3, .37, .45]), dict(tau=.02, lo=1000, r=.7), 0, 0)])],
 "hit.claw": [
  ("Harpy: ripping sailcloth", [(K, ("q_carp", 4), dict(tau=.035, r=1.0, lo=500), 0, 0), (K, ("q_carp", 0), dict(tau=.035, r=.85, lo=500), .075, 0), (K, ("q_carp", 3), dict(tau=.11, r=.7, lo=400), .15, 0)]),
  ("Bear: wetter and heavier", [(K, ("q_pine",), dict(tau=.035, r=1.0, lo=500), 0, 0), (K, ("q_ripa",), dict(tau=.035, r=.9, lo=500), .075, 0), (K, ("q_guts",), dict(tau=.12, r=.85, lo=400), .15, 0)]),
  ("Ragged, a little lower", [(K, ("q_box", 0), dict(tau=.035, r=1.0, lo=450), 0, 0), (K, ("q_box", 3), dict(tau=.035, r=.88, lo=450), .075, 0), (K, ("q_box", 5), dict(tau=.11, r=.78, lo=350), .15, 0)]),
  ("Long rake, slower", [(K, ("q_tsh", 3), dict(tau=.04, r=1.1, lo=500), 0, 0), (K, ("q_tsh", 5), dict(tau=.04, r=.95, lo=500), .085, 0), (K, ("q_tsh", 4), dict(tau=.14, r=.78, lo=400), .17, 0)])],
 "hit.pincer": [
  ("Crab, smaller", [(K, ("h_pep", 0), dict(tau=.02, r=1.05, lo=400), 0, -2), (K, ("h_pep", 1), dict(tau=.03, r=.95, lo=400), .10, 0)]),
  ("Mantis: thin and sharp", [(K, ("q_cab", 0), dict(tau=.022, r=.8, lo=400, hi=5500), 0, -2), (K, ("q_cab", 3), dict(tau=.035, r=.75, lo=400, hi=5500), .11, 0)]),
  ("Great claw, slower", [(K, ("q_heads",), dict(tau=.025, r=.95, lo=350, hi=4500), 0, -2), (K, ("n_poly", 1), dict(tau=.05, lo=350, hi=4500), .13, 0)]),
  ("Lobster, lighter", [(K, ("w_saw", 0), dict(tau=.022, r=1.1, lo=400, hi=5000), 0, -2), (K, ("q_snapv", 1), dict(tau=.035, r=.65, lo=400, hi=5000), .11, 0)])],
 "hit.lash": [
  ("Bullwhip, longer and lower", [(rush, ("q_whip", 1), dict(r=.85), 0, -5), (K, ("q_whip", 0), dict(tau=.07, lead=.004, lo=500, r=.82), .14, 0)]),
  ("Rope end", [(rush, ("q_bambo", 3), {}, 0, -5), (K, ("l_flog", 0), dict(tau=.05, low=.1, lo=500), .13, 0), (K, ("c_fast", 0), dict(tau=.025, lo=1200), .13, -4)]),
  ("Lighter chain", [(rush, ("q_bambo", 5), {}, 0, -5), (K, ("l_chain", 1), dict(tau=.10, lo=900, hi=7000, r=.75), .13, 0), (K, ("q_sling",), dict(tau=.025, low=.1, lo=700), .13, -4)]),
  ("Switch, doubled", [(rush, ("l_rope",), dict(r=1.2, lo=1200), 0, -5), (K, ("q_spurt",), dict(tau=.03, lo=1000), .11, 0), (K, ("q_whip", 0), dict(tau=.03, lead=.004, lo=1200, r=1.25), .15, -2)])],
 "hit.tentacle": [
  ("Eel: long and slick", [(K, ("l_tail", 0), dict(tau=.15, low=.7, hi=1500, r=.9), 0, 0), (many, ("g_tom", [0, 3, 1], [.24, .31, .37]), dict(tau=.03, hi=3500, r=.7), 0, -6)]),
  ("Slap, heavier", [(K, ("p_smash",), dict(tau=.13, low=.8, hi=1600, r=.82), 0, 0), (many, ("q_orng", [1, 3, 0], [.24, .3, .36, .44]), dict(tau=.025, hi=3500, r=.55), 0, -6)]),
  ("Slime, thicker", [(K, ("g_b22",), dict(tau=.14, r=.55, hi=2000), 0, 0), (many, ("g_b63", [0, 2, 1], [.23, .3, .38]), dict(tau=.03, hi=3000, r=.6), 0, -5)]),
  ("Mud: a dull, sticky blow", [(K, ("g_mud",), dict(tau=.14, low=.7, hi=1500, r=.8), 0, 0), (many, ("g_splt", [1, 0], [.23, .3, .39]), dict(tau=.03, hi=3000, r=.5), 0, -6)])],
 "hit.blocked": [
  ("Shield, square on, longer", [(K, ("m_shield", 0), dict(tau=0.084, low=.5, lo=250, hi=4500), 0, 0)]),
  ("Caught on the rim", [(K, ("m_parry",), dict(tau=0.059, low=.4, lo=250, hi=4500), 0, 0), (K, ("m_shield", 1), dict(tau=0.067, lo=600, hi=4500, r=1.1), 0, -5)]),
  ("Plate: a dull clank", [(K, ("m_plhit",), dict(tau=0.055, low=.4, lo=250, hi=4500), 0, 0), (K, ("m_plate",), dict(tau=0.050, low=.3, lo=250), 0, -4)]),
  ("Great shield: lower", [(K, ("m_shield", 2), dict(tau=0.084, low=.6, lo=180, hi=3800, r=.8), 0, 0)])],
 "hit.zero": [
  ("A sleeve", [(K, ("z_cloth",), dict(tau=.06, hi=2000, low=.4), 0, 0)]),
  ("Shrugged off, lower", [(K, ("m_leath",), dict(tau=.08, hi=1600, r=.8), 0, 0)]),
  ("A buckle, barely", [(K, ("m_drop",), dict(tau=.05, hi=1800, low=.5), 0, 0)])],
}
for _k, _t in MORE.items():
    KINDS[_k][4].extend(_t)


def main():
    meta = []
    for ev, (n, lufs, name, desc, takes) in KINDS.items():
        for i, (text, layers) in enumerate(takes):
            CUR[:] = [ev, "ABCDEFGH"[i]]
            L = [(fn(*a, **o), at, db) for fn, a, o, at, db in layers]
            p = os.path.join(OUT, "%s_%s.wav" % (ev.replace(".", "_"), "ABCDEFGH"[i]))
            LC.dsp.save(p, LC.build(n, L, lufs, fade=min(0.15, n * 0.3), top=10000, low=45))
            meta.append({"event": ev, "take": "ABCDEFGH"[i], "name": name, "desc": desc, "text": text, "path": os.path.basename(p)})
    json.dump({"takes": meta, "sources": {k: sorted(f for f, o in OWNER.items() if o == k) for k in KINDS}}, open(os.path.join(OUT, "meta.json"), "w"), indent=1, ensure_ascii=False)
    print(len(meta), "takes from", len(OWNER), "recordings, none shared")


if __name__ == "__main__":
    main()
