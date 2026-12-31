"""Every course sound (2026-12-30, sound overhaul): cast, travel and hit for the six courses, and the 15 Conjunctions.

Licensed recordings only. sel.json (from the working zip) maps each short key to its file in C:\\Ostium Audio Files.
Rules from Cole's reviews: a cast is the charge swelling in the hand, crest near 0.56 s, no release in it; travel is a
gentle whoosh, never a tearing sound or a solid object; the fire hit wants sparks; nothing void sounds electric;
Electrocute and Neurotoxin are one even sound; no shrill top.

python3 build.py SRC_DIR OUT_DIR   (OSTIUM_LIB as in lightning_clean for the arc and thunder recordings)
"""
import json
import os
import sys

import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.path.dirname(HERE), os.path.join(os.path.dirname(HERE), "lightning_clean")]
import build as LC  # noqa: E402  lightning_clean: filters, envelopes, mixing

SR = 48000
band, f, decay, even, speed = LC.band, LC.f, LC.decay, LC.even, LC.speed
SRCDIR = sys.argv[1] if len(sys.argv) > 1 else "."
SEL = json.load(open(os.path.join(SRCDIR, "sel.json")))
_c, USED, CUR = {}, {}, [""]


def raw(k):
    if k not in _c:
        x, _ = sf.read(os.path.join(SRCDIR, k + ".flac"))
        x = x.T.astype(np.float64)
        if k[0] in "fvwl" or k in ("a_buf", "i_snap", "i_i3"):   # tame rumble, so the character carries, not the sub
            x = 0.45 * x + 0.55 * f(x, "highpass", 130)
        e = np.sqrt(np.convolve((x ** 2).mean(0), np.ones(480) / 480, "same") + 1e-12)
        _c[k] = (x, e)
    USED.setdefault(CUR[0], set()).add(SEL[k])
    return _c[k]


def peak(k, near=None):
    x, e = raw(k)
    if near is None:
        return int(np.argmax(e))
    a = max(0, int((near - 0.12) * SR))
    return a + int(np.argmax(e[a:int((near + 0.25) * SR)]))


def norm(x):
    return x / (np.abs(x).max() + 1e-9)


def H(k, tau, r=1.0, at=None, hold=0.02, lo=None, hi=None, n=1.4, lead=0.05):
    """The strike in a recording: from where it leaps up, dying away over tau."""
    x, e = raw(k)
    p = peak(k, at)
    i = p
    while i > max(0, p - int(lead * SR)) and e[i] > e[p] * 0.2:
        i -= 24
    y = norm(speed(x[:, i:i + int(n * r * SR)], r))
    if lo or hi:
        y = band(y, lo or 40, hi or 12000)
    return decay(y, tau, 0.002, hold)


def C(k, r=1.0, at=None, crest=0.56, fall=0.09, p=1.6, lo=None, hi=None, rev=False):
    """A swell: the recording lined up so its height falls on the crest. rev plays a strike backwards, sucked in."""
    x, _ = raw(k)
    m = peak(k, at)
    if rev:
        x = x[:, ::-1]
        m = x.shape[1] - 1 - m
    a, b = m - int(crest * r * SR), m + int(0.34 * r * SR)
    pad = max(0, -a)
    y = np.concatenate([np.zeros((2, pad)), x[:, max(0, a):b]], 1)
    y = norm(speed(y, r))
    if lo or hi:
        y = band(y, lo or 40, hi or 12000)
    return LC.swell(y, crest, fall, p)


def T(k, r=1.0, at=None, up=0.13, down=0.10, hi=6500, lo=120):
    """Something passing: soft on, soft off."""
    x, _ = raw(k)
    m = peak(k, at)
    a = m - int(up * 1.6 * r * SR)
    pad = max(0, -a)
    y = norm(band(speed(np.concatenate([np.zeros((2, pad)), x[:, max(0, a):m + int(0.4 * r * SR)]], 1), r), lo, hi))
    t = np.arange(y.shape[1]) / SR - up * 1.6
    return y * np.where(t < 0, np.exp(-(t / up) ** 2 * 1.6), np.exp(-(t / down) ** 2 * 0.6))[None]


def bed(k, a, n, tau, lo, hi, attack=0.02, hold=0.2, crest=None):
    """A texture (steam, sparks, fizz) held even, then let go; or swelling to a crest."""
    x, _ = raw(k)
    y = even(band(x[:, int(a * SR):int((a + n) * SR)], lo, hi))
    return LC.swell(y, crest, 0.08, 1.8) if crest else decay(y, tau, attack, hold)


def sparks(at=1.25, tau=0.16):
    return decay(norm(band(raw("f_match")[0][:, int(at * SR):int((at + 0.9) * SR)], 1800, 9000)), tau, 0.002, 0.08)


steam = lambda tau=0.3, lo=1500, hi=7000: bed("t_fizz", 8.0, 1.3, tau, lo, hi)
sick = lambda tau=0.25: bed("t_acid", 0.35, 1.0, tau, 2500, 8000)
bub = lambda a=2.0, tau=0.35: decay(norm(raw("t_bubl")[0][:, int(a * SR):int((a + 1.3) * SR)]), tau, 0.02, 0.15)
crackle = lambda a=0.9, tau=0.4: decay(norm(raw("i_b1")[0][:, int(a * SR):int((a + 1.2) * SR)]), tau, 0.01, 0.2)
bolt = lambda tau=0.08: decay(LC.src("close", 1.30, 1.9), tau)
zap = lambda tau=0.14: decay(LC.src("spell", 1.18, 1.95), tau)
siz = lambda tau=0.2: decay(even(band(LC.src("arc", 0.03, 0.78), 1000, 7500)), tau, 0.01, 0.1)

COURSES = {
 "fire": {
  "cast": [
   ("Kindling: a flame drawn in, catching as it crests", [(C("f_build"), 0, 0), (C("f_orc"), 0, -2), (bed("f_match", 1.2, 0.9, 0, 1800, 8000, crest=0.56), 0, -14)]),
   ("Dragon's breath: deep, slow and heavy", [(C("f_burst", at=6.29, p=1.2), 0, 0), (C("f_torch", 0.9), 0, -2), (C("f_l1"), 0, -5)]),
   ("Furnace draw: a blast sucked backwards into the hand", [(C("f_i5", rev=True), 0, 0), (C("f_revx"), 0, -3), (C("f_build"), 0, -5)]),
   ("Hand-fire: light, quick, close", [(C("f_l2", 1.15), 0, 0), (C("f_torch", 1.2), 0, -3)])],
  "travel": [
   ("Torch pass: a soft flutter of flame", [(T("f_torch"), 0, 0), (T("a_soft"), 0.03, -5)]),
   ("Ember trail: airy, with a faint crackle", [(T("f_l3"), 0, 0), (T("a_spell"), 0, -3)]),
   ("Low flame: darker and rounder", [(T("f_orc", 1.3), 0, 0), (T("f_torch", 0.8), 0, -5)])],
  "hit": [
   ("Fireball: a full burst with sparks thrown off", [(H("f_i5", 0.16), 0, 0), (H("f_ball1", 0.15), 0, -2), (sparks(), 0.02, -9)]),
   ("Heavy blaze: the deepest, a thick whump", [(H("f_i2", 0.17), 0, 0), (H("f_trap", 0.15), 0, -1), (sparks(1.65), 0.03, -11)]),
   ("Flash: sharp and quick, mostly sparks", [(H("f_ball2", 0.10), 0, 0), (H("f_i4", 0.10), 0, -2), (sparks(0.0, 0.12), 0, -4)]),
   ("Searing: the burst, then flame licking off the target", [(H("f_i5", 0.10, 1.15), 0, 0), (H("f_l1", 0.22, at=0.45), 0, -2), (sparks(2.0, 0.2), 0.02, -8)]),
   ("Dragon trap: a snarl of fire", [(H("f_trap", 0.18), 0, 0), (H("a_air", 0.08), 0, -4), (sparks(1.25, 0.12), 0.02, -11)])]},
 "frost": {
  "cast": [
   ("Rime: frost creeping up the fingers", [(C("i_cs"), 0, 0), (C("i_build", at=0.93), 0, -4)]),
   ("Breath of winter: cold air drawn in", [(C("i_who"), 0, 0), (C("a_wind", 0.8, at=0.6), 0, -3), (C("i_amb9", at=1.1), 0, -5)]),
   ("Glasswork: small crystals ringing together", [(C("i_l1", hi=8000), 0, 0), (C("i_evo", at=0.46, rev=True), 0, -2)]),
   ("Deep cold: ice groaning under pressure", [(C("i_i3", rev=True), 0, 0), (C("i_cl", rev=True), 0, -4), (C("i_amb", at=4.0), 0, -3)])],
  "travel": [
   ("Shard flight: a thin, glassy pass", [(T("i_l2", hi=7500), 0, 0), (T("a_soft"), 0.02, -3)]),
   ("Snow gust: soft and airy", [(T("a_wind", at=0.1), 0, 0), (T("i_who"), 0, -4)]),
   ("Cold ribbon: a faint shimmer trailing", [(T("a_spell"), 0, 0), (T("i_glas", hi=7000), 0, -9), (T("i_cs"), 0, -5)])],
  "hit": [
   ("Ice burst: a crack with splinters", [(H("i_i2", 0.13), 0, 0), (H("i_sh", 0.10), 0, -7)]),
   ("Heavy ice: a block breaking on the target", [(H("i_i3", 0.14), 0, 0), (H("i_crush", 0.13), 0, -1)]),
   ("Snap: dry, small and fast", [(H("i_p1", 0.09), 0, 0), (H("i_dd", 0.09), 0, -1)]),
   ("Shatter: the brightest, falling fragments", [(H("i_i5", 0.14), 0, 0), (H("i_i4", 0.12), 0, -1), (H("i_thin", 0.15), 0.02, -9)]),
   ("Frostbite: a hard snap and a cold ring", [(H("i_snap", 0.10, at=1.18), 0, 0), (H("i_i1", 0.13), 0, -1)])]},
 "lightning": {
  "travel": [
   ("Arc jump: a quick electric snap across", [(T("l_la1", 1.3, up=0.05, down=0.09, hi=7500), 0, 0), (decay(LC.src("spell", 1.2, 1.6), 0.05), 0.02, -5)]),
   ("Crack: it leaves the hand like a small thunderclap", [(bolt(0.045), 0, 0), (H("l_cs", 0.07, hi=8000), 0, -4)]),
   ("Fork: a thin crackling line through the air", [(siz(0.07), 0, -2), (T("a_short", 1.4, up=0.06), 0, 0), (H("l_cs", 0.05, hi=8000), 0, -6)])]},
 "water": {
  "cast": [
   ("Tide rising: water gathering in the palm", [(C("w_cl"), 0, 0), (C("w_cs"), 0, -2)]),
   ("Undertow: deep and slow, pulled from below", [(C("w_des", at=2.6), 0, 0), (C("w_who"), 0, -1)]),
   ("Wave drawn back: a splash in reverse", [(C("w_spl", rev=True), 0, 0), (C("w_combo", rev=True), 0, -3)]),
   ("Swirl: light, with bubbles running up", [(C("w_strong", 0.8), 0, 0), (C("w_bub", at=1.35), 0, -5), (C("w_cs", 1.15), 0, -2)])],
  "travel": [
   ("Jet: a soft rush of water", [(T("w_strong"), 0, 0), (T("a_soft"), 0, -5)]),
   ("Fizzing stream: lighter and quicker", [(T("w_who", 1.4), 0, 0), (T("w_blast"), 0, -3)]),
   ("Rolling wave: round and full", [(T("w_wave", at=0.46), 0, -2), (T("a_buf", 1.6), 0, 0)])],
  "hit": [
   ("Crashing wave: weight and spray", [(H("w_i5", 0.16), 0, 0), (H("w_dd", 0.13), 0, -2)]),
   ("Deep slam: the heaviest, a wall of water", [(H("w_i1", 0.16), 0, 0), (H("w_elem", 0.14), 0, -1), (H("w_spl", 0.12), 0, -5)]),
   ("Slap: quick, flat and wet", [(H("w_blast", 0.10), 0, 0), (H("w_sm", 0.10), 0, -2), (H("w_dd", 0.07), 0, -3)]),
   ("Breaker: a splash that keeps falling", [(H("w_spl", 0.20), 0, 0), (H("w_i3", 0.14), 0, -1)]),
   ("Burst: a jet bursting apart", [(H("w_crash", 0.14), 0, 0), (H("w_i2", 0.15), 0, -1)])]},
 "toxin": {
  "cast": [
   ("Acid rising: a hiss that thickens", [(C("t_cast"), 0, 0), (bed("t_acid", 0.3, 0.9, 0, 2500, 7500, crest=0.56), 0, -13)]),
   ("Swamp gas: bubbles coming up through mud", [(C("t_mud"), 0, 0), (C("t_bubl", at=2.1, p=1.0), 0, -4), (C("t_cast", 0.8), 0, -5)]),
   ("Rot: slime crawling over the hand", [(C("t_b3", rev=True), 0, 0), (bed("t_wrig", 9.6, 0.9, 0, 300, 6000, crest=0.56), 0, -5)]),
   ("Venom: low and thick, sickly", [(C("t_cast", 0.65), 0, 0), (C("t_mud", 0.8), 0, -3)])],
  "travel": [
   ("Thrown acid: a soft wet pass", [(T("t_cast", 1.3), 0, 0), (T("a_soft"), 0, -3)]),
   ("Spore drift: airy and dirty", [(T("a_spell"), 0, 0), (T("t_mud", 1.2), 0, -4)]),
   ("Glob: a wobbling lump of slime", [(T("a_buf", 1.7), 0, 0), (T("t_b3", hi=5000), 0, -5)])],
  "hit": [
   ("Acid splat: wet, with a burn after", [(H("t_b1", 0.13), 0, 0), (H("t_b3", 0.14), 0, -1), (sick(0.12), 0.03, -14)]),
   ("Sludge: heavy and thick", [(H("t_b2", 0.12, 0.8), 0, 0), (H("t_mud", 0.15), 0, -1), (H("v_bass", 0.08), 0, -7)]),
   ("Corrode: the splat dissolves into a sizzle", [(H("t_b4", 0.14, at=0.7), 0, 0), (H("t_drop", 0.15, hi=8000), 0.01, -9), (H("t_b1", 0.08), 0, -2)]),
   ("Boil: bursting and bubbling", [(H("t_b3", 0.14, 0.75), 0, 0), (H("w_elem", 0.10), 0, -3), (bub(2.0, 0.18), 0.04, -7)]),
   ("Spit: small, quick and nasty", [(H("t_jel", 0.08), 0, -3), (H("t_b1", 0.11, 0.8), 0, 0), (H("t_cast", 0.10), 0, -4)])]},
 "void": {
  "cast": [
   ("Hollowing: the air sucked out of the room", [(C("v_vac"), 0, 0), (C("v_port", at=2.46), 0, -2)]),
   ("Dead voices: breath rising from far off", [(C("v_gm3"), 0, 0), (C("v_cl", rev=True), 0, -5)]),
   ("Abyss: a deep tone bending upward", [(C("v_rmet", at=2.5), 0, 0), (C("v_dark", rev=True), 0, 0)]),
   ("Necromancer: a dark summons", [(C("v_necro"), 0, 0), (C("v_gf5", 0.7), 0, -8)])],
  "travel": [
   ("Nothing passing: a hollow, sucking whoosh", [(T("v_vac", hi=4000), 0, 0)]),
   ("Shade: a ghostly breath going by", [(T("v_gf5", 0.8, hi=4000), 0, 0), (T("a_buf", 1.6), 0, -2)]),
   ("Bending dark: low, warped air", [(T("v_rmet", at=2.5, hi=3000), 0, 0), (T("a_buf", 1.4, hi=3000), 0, -2)])],
  "hit": [
   ("Collapse: a dark blow falling inward", [(H("v_dark", 0.17), 0, 0), (H("v_bass", 0.10), 0, -3), (H("v_cl", 0.12), 0, -7)]),
   ("Dread: a heavy, distant thud with a cold tail", [(H("v_gimp", 0.17), 0, 0), (H("v_tap", 0.12), 0, -3)]),
   ("Life tap: something torn loose", [(H("v_tap", 0.15), 0, 0), (H("v_dark", 0.12), 0, -1)]),
   ("Hollow knock: short, dead, no echo", [(H("v_bass", 0.09, 0.75), 0, 0), (H("v_cl", 0.09), 0, -3), (H("v_hit", 0.08), 0, -3)]),
   ("Shade strike: the blow, and a voice leaving", [(H("v_dark", 0.13, 0.85), 0, 0), (H("v_gm10", 0.20, at=2.27), 0, -6), (H("v_bass", 0.06), 0, -5)])]},
}

CONJ = {
 "fire+frost": ("Thermal Shock", [
   ("Ice bursting in the heat, a breath of steam", [(H("i_i2", 0.20), 0, 0), (H("f_i5", 0.25), 0, -1), (steam(0.3), 0.05, -14)]),
   ("Fire first, then everything cracks", [(H("f_trap", 0.2), 0, 0), (H("i_esm", 0.25), 0.09, 0), (H("i_sh", 0.2), 0.12, -7)]),
   ("Boiler split: the heaviest", [(H("f_i2", 0.28), 0, 0), (H("i_crush", 0.25), 0.02, 0), (H("i_i3", 0.2), 0, -2)]),
   ("Flash-thaw: sharp crack, long hiss", [(H("i_snap", 0.12, at=1.18), 0, 0), (H("f_ball1", 0.2), 0, -1), (steam(0.45, 1200, 6000), 0.03, -16)])]),
 "fire+water": ("Scald", [
   ("Splash onto fire: a burst of steam", [(H("w_i5", 0.18), 0, 0), (H("f_i5", 0.15), 0, -3), (steam(0.4, 1200, 6500), 0.03, -12)]),
   ("Boilover: rolling and wet", [(H("w_spl", 0.25), 0, 0), (H("f_trap", 0.2), 0, -3), (bub(2.6, 0.35), 0.08, -7), (steam(0.35), 0.05, -12)]),
   ("Geyser: pressure let go upward", [(H("w_crash", 0.22), 0, 0), (H("f_l1", 0.25, at=0.45), 0, -4), (steam(0.45, 900, 5000), 0, -13)]),
   ("Quench: hot iron into water", [(H("w_dd", 0.12), 0, 0), (H("w_blast", 0.2), 0, -2), (steam(0.5, 1500, 7500), 0.02, -10)])]),
 "fire+toxin": ("Combust", [
   ("Gas catching: a whump, then flame", [(H("f_i1", 0.28), 0, 0), (H("f_ball2", 0.2), 0, -1), (H("t_b1", 0.1), 0, -5)]),
   ("Fume blast: dirty and wide", [(H("f_i2", 0.28), 0, 0), (H("t_mud", 0.2), 0, -4), (sparks(1.3, 0.3), 0.04, -10)]),
   ("Burning bile: wet fire that spits", [(H("f_trap", 0.25), 0, 0), (H("t_b3", 0.2), 0.02, -2), (sick(0.35), 0.04, -13)]),
   ("Chain fire: one burst sets off another", [(H("f_ball1", 0.12), 0, 0), (H("f_i5", 0.25), 0.13, 1), (H("t_b2", 0.1), 0, -5), (sparks(2.0, 0.25), 0.15, -10)])]),
 "fire+void": ("Hollow Flame", [
   ("Flame swallowed: fire pulled into nothing", [(H("f_i5", 0.22), 0, 0), (H("v_dark", 0.3), 0, 0), (T("v_vac", 0.8, up=0.3, down=0.2, hi=3500), 0.1, -6)]),
   ("Black fire: low, breathing", [(H("v_gimp", 0.3), 0, 0), (H("f_torch", 0.3), 0, -3), (H("f_i2", 0.2), 0, -3)]),
   ("Ghost pyre: a voice inside the burn", [(H("f_trap", 0.22), 0, 0), (H("v_gm10", 0.35, at=2.27), 0.03, -7), (H("v_dark", 0.2), 0, -2)]),
   ("Ember grave: a dull burst that dies cold", [(H("f_ball1", 0.15, 0.75), 0, 0), (H("v_bass", 0.12, 0.7), 0, -1), (H("v_port", 0.4, at=2.46), 0, -8)])]),
 "frost+lightning": ("Lockdown", [
   ("Shackle: ice clamps shut with a jolt", [(H("i_i4", 0.15), 0, 0), (bolt(0.07), 0, -2), (H("x_chain", 0.25, at=1.09, lo=500, hi=8000), 0.03, -14), (crackle(1.05, 0.25), 0.1, -8)]),
   ("Frozen arc: electricity caught in ice", [(H("i_esm", 0.18), 0, 0), (zap(0.18), 0, -2), (siz(0.25), 0.05, -14)]),
   ("Bars of ice: three hard cracks closing", [(H("i_snap", 0.08, at=1.18), 0, 0), (H("i_i2", 0.09), 0.12, -1), (H("i_crush", 0.18), 0.24, 0), (bolt(0.05), 0, -4)]),
   ("Dead stop: one heavy lock", [(H("i_i3", 0.18), 0, 0), (H("l_i1", 0.15), 0, -3), (H("x_chain", 0.2, at=0.88, lo=500, hi=7000), 0.02, -15)])]),
 "frost+water": ("Freeze", [
   ("Splash caught: water, then ice running through it", [(H("w_i5", 0.10), 0, 0), (crackle(0.9, 0.35), 0.10, 0), (H("i_i4", 0.12), 0.12, -3)]),
   ("Lake sealing: long cracks underfoot", [(H("i_fiss", 0.35, at=0.35), 0.04, 0), (H("w_dd", 0.09), 0, -2), (H("i_i3", 0.15), 0.04, -5)]),
   ("Snap freeze: fast and hard", [(H("w_blast", 0.07), 0, -2), (H("i_esm", 0.22), 0.07, 0), (H("i_hit", 0.2, at=0.08), 0.09, -6)]),
   ("Drowned in ice: heavy, wet, closing", [(H("i_bw", 0.35, at=1.52), 0.02, 0), (H("w_i1", 0.15), 0, -1), (H("i_crush", 0.2), 0.1, -4)])]),
 "frost+toxin": ("Cryo-rot", [
   ("Frozen slime splitting", [(H("i_crush", 0.2), 0, 0), (H("t_b3", 0.2), 0.02, -1)]),
   ("Brittle flesh: a wet crack", [(H("t_b1", 0.12), 0, 0), (H("i_i2", 0.18), 0.02, -1), (H("t_b4", 0.2, at=1.16), 0.08, -4)]),
   ("Black frost: creeping and sick", [(H("i_i3", 0.18), 0, 0), (H("t_mud", 0.3), 0.02, -2), (crackle(1.1, 0.35), 0.08, -7)]),
   ("Spoiled ice: sharp, then sagging", [(H("i_snap", 0.1, at=1.18), 0, 0), (H("t_b2", 0.2, 0.75), 0.06, -1), (H("i_thin", 0.2), 0.03, -12)])]),
 "frost+void": ("Absolute Zero", [
   ("Everything stops: a blow, then a cold hum", [(H("v_dark", 0.25), 0, 0), (H("i_i3", 0.2), 0, 0), (H("i_amb9", 0.5, at=1.1), 0.02, -7)]),
   ("Star death: glass falling into the dark", [(H("i_esm", 0.2), 0, 0), (H("v_gimp", 0.3), 0, -1), (H("i_evo", 0.4, at=0.46, hi=6000), 0.08, -9)]),
   ("Stillness: a deep crack, no echo", [(H("i_snap", 0.12, at=1.18), 0, 0), (H("v_bass", 0.14, 0.7), 0, -1), (H("v_hit", 0.15), 0, -3)]),
   ("Last breath: the warmth leaving", [(H("i_i4", 0.15), 0, 0), (H("v_gm3", 0.4, at=1.51), 0.04, -7), (H("v_dark", 0.2), 0, -1)])]),
 "lightning+void": ("Discharge", [
   ("Dark bolt: thunder with the light taken out", [(bolt(0.10), 0, 0), (H("v_dark", 0.28), 0, 0), (zap(0.15), 0, -7)]),
   ("Rift: a charge tearing free", [(H("l_i2", 0.22, at=0.99), 0, 0), (H("v_tap", 0.25), 0, -1)]),
   ("Grounded: a huge, low release", [(H("l_i4", 0.25, at=0.96), 0, 0), (H("v_gimp", 0.3), 0, -1), (siz(0.2), 0.03, -14)]),
   ("Implosion: pulled in, then let go", [(C("v_vac", crest=0.16, fall=0.05), 0, -3), (bolt(0.09), 0.16, 0), (H("v_dark", 0.25), 0.16, 0), (zap(0.14), 0.16, -5)])]),
 "toxin+water": ("Toxic Pool", [
   ("Spill: a splash that turns foul", [(H("w_i5", 0.15), 0, 0), (H("t_b3", 0.2), 0.03, -1), (bub(2.6, 0.35), 0.1, -6)]),
   ("Bubbling mire: slow and thick", [(H("t_mud", 0.3), 0, 0), (H("w_elem", 0.18), 0, -1), (bub(0.6, 0.45), 0.06, -4)]),
   ("Acid rain: spray and hiss", [(H("w_spl", 0.25), 0, 0), (H("t_b1", 0.1), 0, -2), (sick(0.35), 0.04, -13)]),
   ("Sewer surge: heavy and dirty", [(H("w_i1", 0.22), 0, 0), (H("t_b2", 0.15, 0.7), 0.02, -1), (H("t_wrig", 0.3, at=1.0), 0.06, -10)])]),
 "void+water": ("Drown", [
   ("Pulled under: the surface closing overhead", [(H("w_i1", 0.2), 0, 0), (H("v_dark", 0.25), 0, -1), (H("w_des", 0.4, at=2.6), 0.08, -4)]),
   ("Deep pressure: dark water, no light", [(H("w_sub", 0.3), 0, 0), (H("v_gimp", 0.3), 0, -1), (H("w_bub", 0.4, at=1.35), 0.1, -8)]),
   ("Last air: a gasp of bubbles", [(H("w_dd", 0.13), 0, 0), (H("w_bub", 0.4, at=1.35), 0.05, -3), (H("v_gf5", 0.35, 0.7), 0.05, -10), (H("v_dark", 0.15), 0, -3)]),
   ("Whirlpool: dragged down and round", [(H("w_strong", 0.25, 0.7), 0, 0), (H("v_port", 0.45, at=2.46), 0, -3), (H("w_elem", 0.15), 0, -1)])]),
 "toxin+void": ("Blight", [
   ("Withering: a dark blow and dry rot", [(H("v_dark", 0.25), 0, 0), (H("t_b4", 0.3, at=1.03), 0.02, -2)]),
   ("Plague breath: a sick exhale", [(H("v_gm10", 0.35, at=2.27), 0, -3), (H("t_mud", 0.25), 0, 0), (H("v_bass", 0.12), 0, -3)]),
   ("Decay: slime falling into the dark", [(H("t_b3", 0.22, 0.7), 0, 0), (H("v_gimp", 0.28), 0, -1), (sick(0.3), 0.05, -16)]),
   ("Carrion: wet, low and wrong", [(H("t_b2", 0.18, 0.7), 0, 0), (H("v_tap", 0.25), 0.02, -2), (H("t_wrig", 0.3, at=10.08), 0.06, -9)])]),
}
SPEC = {"cast": (0.9, -19.0), "travel": (0.5, -23.0), "hit": (0.55, -16.0), "conj": (1.15, -14.0)}


def soft_end(x, s=0.08):
    k = min(int(s * SR), x.shape[1])
    x = x.copy()
    x[:, -k:] *= np.linspace(1, 0, k)[None]
    return x


def main(out):
    meta = []
    jobs = [("%s.%s" % (part, el), part, takes) for el, p in COURSES.items() for part, takes in p.items()]
    jobs += [("conj." + k, "conj", t) for k, (_, t) in CONJ.items()]
    for ev, part, takes in jobs:
        CUR[0] = ev
        n, lufs = SPEC[part]
        if ev == "travel.lightning":
            n = 0.32
        for i, (text, layers) in enumerate(takes):
            layers = [(soft_end(x), at, db) for x, at, db in layers]
            p = os.path.join(out, ev.replace("+", "_").replace(".", "_"), "take_%s.wav" % "ABCDE"[i])
            LC.dsp.save(p, LC.build(n, layers, lufs, fade=0.12 if n > 0.4 else 0.08, top=9500))
            meta.append({"event": ev, "take": "ABCDE"[i], "text": text, "path": p})
    json.dump({"takes": meta, "names": {k: v[0] for k, v in CONJ.items()}, "sources": {k: sorted(v) for k, v in USED.items()}}, open(os.path.join(out, "meta.json"), "w"), indent=1, ensure_ascii=False)


if __name__ == "__main__":
    main(sys.argv[2])
