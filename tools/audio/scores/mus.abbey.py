# The abbey hub: the last bastion. Eerie but alive; no bells (the abbey's bell fell into the Drowned Kingdom).
# D dorian, 60 bpm, 8 bars of 8 beats = 64 s loop. Organ pedal under a slow string chorale; the last chord (A)
# leans back into the first (Dm) so the loop turns over.
EVENT = "mus.abbey"
LOCKED = ["abbey_01"]   # Cole chose the violin chant (round 14)
TEMPO = 60
BEATS = 64
SEED = 3

# chord per bar: (contrabass root, cello pair, viola pair)
BARS = [
    (38, [50, 57], [62, 65]),   # Dm
    (36, [48, 55], [60, 64]),   # C
    (35, [47, 55], [62, 67]),   # G/B (the dorian major IV: the "alive" lift)
    (38, [50, 57], [65, 69]),   # Dm
    (34, [46, 53], [62, 65]),   # Bb
    (41, [41, 48], [60, 65]),   # F
    (31, [43, 50], [58, 62]),   # Gm
    (33, [45, 52], [61, 64]),   # A
]


def _block(i, notes, vel, beats=8):
    return [(i * 8, beats, m, vel) for m in notes]


bass = [(i * 8, 8, b[0], 62) for i, b in enumerate(BARS)]
celli = sum((_block(i, b[1], 58 if i < 4 else 66) for i, b in enumerate(BARS)), [])
violas = sum((_block(i, b[2], 50 if i < 4 else 60) for i, b in enumerate(BARS)), [])
organ = [(0, 32, 38, 70), (0, 32, 45, 64), (32, 32, 38, 74), (32, 24, 45, 66), (56, 8, 45, 70)]

# harp: a slow broken chord each bar, never on every beat
harp = []
for i, (r, c, v) in enumerate(BARS):
    tones = [c[0] + 12, c[1] + 12, v[0] + 12, v[1] + 12]
    for k, (beat, t) in enumerate([(0, 0), (1.5, 1), (3, 2), (5, 3)]):
        if i in (2, 6) and k == 3:
            continue
        harp.append((i * 8 + beat, 2.5, tones[t], 54 - 3 * k))

# the chant: stepwise, from bar 3 to the end, a rest before the loop
chant = [(18, 2, 69, 60), (20, 2, 71, 64), (22, 2, 69, 60),
         (24, 2, 65, 58), (26, 2, 64, 56), (28, 4, 62, 56),
         (33, 2, 65, 62), (35, 1, 67, 64), (36, 4, 70, 70),
         (40, 3, 72, 74), (43, 1, 70, 66), (44, 4, 69, 66),
         (48, 2, 70, 64), (50, 2, 69, 60), (52, 4, 67, 58),
         (56, 2, 64, 56), (58, 2, 61, 56), (60, 3, 64, 50)]

horn = [(32, 8, 58, 48), (40, 8, 57, 52), (48, 8, 58, 54), (56, 7, 57, 46)]
timp = [(0, 6, 38, 60), (32, 6, 46, 54), (56, 6, 45, 64)]

BASE = {
    "organ": {"inst": "OrganQuietPedal", "notes": organ, "attack": 1.2, "release": 2.0, "gain_db": -3, "pan": 0.0},
    "bass": {"inst": "ContrabassSusVB-Quiet", "notes": bass, "attack": 0.4, "release": 1.2, "gain_db": -4, "pan": 0.15},
    "celli": {"inst": "CelloEnsSusVib-Quiet", "notes": celli, "attack": 0.5, "release": 1.5, "gain_db": -3, "pan": 0.3},
    "violas": {"inst": "ViolaEnsSusVib-Quiet", "notes": violas, "attack": 0.6, "release": 1.5, "gain_db": -5, "pan": -0.25},
    "harp": {"inst": "Harp", "notes": harp, "sustain": False, "release": 2.5, "gain_db": 6, "pan": -0.45},
    "timp": {"inst": "Timpani", "notes": timp, "sustain": False, "release": 3.0, "gain_db": 3, "pan": 0.1},
}

VARIANTS = [
    {"note": "chant on solo violin", "parts": dict(BASE, chant={
        "inst": "SViolinVib-Quiet", "notes": chant, "attack": 0.25, "release": 0.9, "gain_db": -2, "pan": 0.1},
        horn={"inst": "FHornMute", "notes": horn, "attack": 1.5, "release": 1.5, "gain_db": -7, "pan": -0.3})},
    {"note": "chant on low clarinet, darker", "parts": dict(BASE, chant={
        "inst": "ClarinetSus", "notes": [(b, d, m - 12, v) for b, d, m, v in chant], "attack": 0.15, "release": 0.8,
        "gain_db": -3, "pan": 0.1},
        horn={"inst": "FHornMute", "notes": horn, "attack": 1.5, "release": 1.5, "gain_db": -7, "pan": -0.3})},
    {"note": "no melody: chorale, organ and harp only (for long hub stays)", "parts": dict(BASE)},
]

CHAIN = [{"fx": "hpf", "hz": 35}, {"fx": "reverb", "room": 0.88, "damp": 0.55, "wet": 0.32, "dry": 0.85, "width": 1.0}]
