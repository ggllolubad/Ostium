# Generic map: choosing the next room between fights, in every world until a world gets its own. Uneasy travel,
# not battle: A minor, 72 bpm, 24 bars of 4 = 96 beats (80 s). Plucked basses walk; low strings hold the chords.
# Phrase 1 is the road alone, the melody enters in phrase 2, phrase 3 thins out and turns on E back to A minor.
# Takes the abbey theme's lesson (chant-like, stepwise) and the combat lesson (no hopeful lifts, dark top end).
EVENT = "mus.map"
LOCKED = ["map_03"]   # Cole: round 17 take 3 (muted horn and bassoon)
TEMPO = 72
BEATS = 96
SEED = 11

A, F, C, G, D, Bb, E = 45, 41, 48, 43, 38, 46, 40
PROG = [(A, 1), (F, 0), (C, 0), (G, 0), (A, 1), (F, 0), (D, 1), (E, 0),       # 1: the road
        (A, 1), (D, 1), (F, 0), (C, 0), (D, 1), (Bb, 0), (E, 0), (E, 0),      # 2: the melody
        (A, 1), (F, 0), (A, 1), (G, 0), (F, 0), (D, 1), (E, 0), (E, 0)]       # 3: thinning, turning home

MELODY = [(32, 2, 76, 70), (34, 1, 74, 64), (35, 1, 72, 62), (36, 3, 74, 68), (39, 1, 69, 60),
          (40, 2, 72, 66), (42, 2, 69, 62), (44, 4, 67, 60),
          (48, 2, 69, 64), (50, 1, 65, 60), (51, 1, 69, 62), (52, 3, 74, 70), (55, 1, 72, 64),
          (56, 2, 71, 66), (58, 2, 68, 64), (60, 4, 64, 58),
          (64, 2, 69, 60), (66, 2, 72, 62), (68, 2, 72, 60), (70, 2, 69, 58), (72, 3, 76, 66), (75, 1, 74, 60),
          (76, 4, 74, 58), (80, 2, 72, 58), (82, 2, 69, 56), (84, 2, 65, 54), (86, 2, 69, 54),
          (88, 4, 68, 54), (92, 3, 71, 50)]


def triad(r, mi):
    return [r, r + (3 if mi else 4), r + 7]


walk, celli, violas, harp = [], [], [], []
for i, (r, mi) in enumerate(PROG):
    b0, sec = i * 4, i // 8
    t = triad(r, mi)
    # plucked walk: root, fifth, octave, fifth; quieter and sparser in the last phrase
    pat = [(0, r, 72), (1, r + 7, 58), (2, r + 12, 64), (3, r + 7, 56)] if sec < 2 else [(0, r, 64), (2, r + 7, 52)]
    walk += [(b0 + b, 0.9, m, v) for b, m, v in pat]
    celli += [(b0, 4, t[0] + 12 if t[0] + 12 <= 57 else t[0], 50), (b0, 4, t[2] if t[2] >= 48 else t[2] + 12, 46)]
    violas.append((b0, 4, t[1] + 12 if t[1] + 12 >= 50 else t[1] + 24, 44 + 4 * (sec == 1)))
    if sec != 1 or i % 2 == 1:
        for k, (bt, n) in enumerate([(0, t[0] + 24), (1, t[1] + 24), (2, t[2] + 24), (3.5, t[1] + 36)]):
            harp.append((b0 + bt, 2, n, 50 - 4 * k))

BASE = {
    "walk": {"inst": "ContrabassPizz", "notes": walk, "sustain": False, "release": 0.6, "gain_db": 3, "pan": 0.1,
             "human": (0.012, 5)},
    "celli": {"inst": "CelloEnsSusVib-Quiet", "notes": celli, "attack": 0.7, "release": 1.4, "gain_db": -4, "pan": 0.3},
    "violas": {"inst": "ViolaEnsSusVib-Quiet", "notes": violas, "attack": 0.8, "release": 1.4, "gain_db": -6,
               "pan": -0.3},
    "harp": {"inst": "Harp", "notes": harp, "sustain": False, "release": 2.0, "gain_db": 2, "pan": -0.45},
}

DARK = [{"fx": "hpf", "hz": 32}, {"fx": "highshelf", "hz": 2500, "db": -4},
        {"fx": "reverb", "room": 0.8, "damp": 0.65, "wet": 0.26, "dry": 0.9, "width": 1.0}]

VARIANTS = [
    {"note": "melody on oboe: a traveller's tune", "chain": DARK,
     "parts": dict(BASE, lead={"inst": "OboeSusVib", "notes": MELODY, "attack": 0.12, "release": 0.6,
                               "gain_db": 5, "pan": 0.05})},
    {"note": "melody on solo violin, sparser and eerier (kin to the abbey theme)", "chain": DARK,
     "parts": dict(BASE, lead={"inst": "SViolinVib-Quiet", "notes": MELODY, "attack": 0.25, "release": 0.9,
                               "gain_db": -2, "pan": 0.05},
                   walk=dict(BASE["walk"], gain_db=0))},
    {"note": "melody low on muted horn with a bassoon under it, darkest", "chain": DARK,
     "parts": dict(BASE, lead={"inst": "FHornMute", "notes": [(b, d, m - 12, v + 8) for b, d, m, v in MELODY],
                               "attack": 0.15, "release": 0.7, "gain_db": -4, "pan": 0.05},
                   under={"inst": "BassoonSus", "notes": [(b, d, m - 24, v) for b, d, m, v in MELODY[::2]],
                          "attack": 0.1, "release": 0.6, "gain_db": -5, "pan": -0.1})},
]
