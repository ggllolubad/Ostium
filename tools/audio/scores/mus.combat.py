# Generic combat: the fallback for every world until a world gets its own. Fights are turn-based and long, so
# the music drives without exhausting: 84 bpm, E minor with a phrygian F (menace), 24 bars of 4 = 96 beats (68.6 s).
# A: string ostinato alone. B: horn line over it. C: tremolo build to B major, which turns back into E minor.
EVENT = "mus.combat"
TEMPO = 84
BEATS = 96
SEED = 5

# (root in octave 3, minor?) per bar
E, F, C, D, B, A = 52, 53, 48, 50, 47, 45
PROG = [(E, 1), (E, 1), (F, 0), (E, 1), (E, 1), (E, 1), (F, 0), (E, 1),      # A
        (C, 0), (C, 0), (D, 0), (D, 0), (E, 1), (E, 1), (B, 0), (B, 0),      # B
        (A, 1), (A, 1), (C, 0), (C, 0), (F, 0), (F, 0), (B, 0), (B, 0)]      # C


def triad(root, minor):
    return [root, root + (3 if minor else 4), root + 7]


ostinato, pizz, bass, bass_pizz, violas, vtrem, timp, timp_roll = [], [], [], [], [], [], [], []
for i, (r, mi) in enumerate(PROG):
    b0 = i * 4
    third = 3 if mi else 4
    sec = i // 8                       # 0 A, 1 B, 2 C
    acc = [96, 70, 74, 84, 92, 70, 80, 74]
    for k, off in enumerate([0, 0, 0, third, 0, 0, 1, 0]):
        ostinato.append((b0 + k * 0.5, 0.4, r + off, acc[k] - (8 if sec == 0 else 0)))
        if k % 2 == 0:
            pizz.append((b0 + k * 0.5, 0.5, r + off, acc[k] - 6))
    bass += [(b0, 1, r - 12, 96), (b0 + 2, 1, r - 12, 84), (b0 + 3.5, 0.5, r - 12, 80)]
    bass_pizz += [(b0, 1, r - 12, 96), (b0 + 2, 1, r - 12, 80)]
    t = triad(r, mi)
    if sec >= 1:
        violas += [(b0, 4, t[1] + 12, 50 + 6 * sec), (b0, 4, t[2] + 12 if t[2] + 12 <= 74 else t[2], 46 + 6 * sec)]
    if sec == 2:
        vtrem += [(b0, 4, t[0] + 24, 54 + 3 * (i - 16)), (b0, 4, t[2] + 12, 50 + 3 * (i - 16))]
    tr = r - 12 if r - 12 >= 40 else r          # timpani roots in its range
    if sec >= 1 or i % 2 == 0:
        timp.append((b0, 1, tr, 92 if i % 2 == 0 else 74))
    if i in (22, 23):
        timp_roll.append((b0, 4, 47 - 12 if 47 - 12 >= 36 else 47, 70 + 12 * (i - 22)))

# the horn line over section B (beats 32-63)
horn = [(32, 1.5, 60, 84), (33.5, 0.5, 64, 80), (34, 2, 67, 90), (36, 3, 67, 86), (39, 1, 64, 78),
        (40, 2, 66, 88), (42, 2, 69, 94), (44, 4, 69, 90),
        (48, 3, 71, 100), (51, 1, 69, 86), (52, 4, 67, 88),
        (56, 2, 66, 90), (58, 2, 63, 84), (60, 4, 59, 80)]
# section C stabs: short chords on the off-beats of the last bars
stabs = []
for i in (20, 21, 22, 23):
    for bt in (0, 1.5, 3):
        stabs += [(i * 4 + bt, 0.5, n, 96) for n in triad(PROG[i][0] + 12 if PROG[i][0] < 50 else PROG[i][0], PROG[i][1])[:2]]

BASE = {
    "bass": {"inst": "ContrabassSpic", "notes": bass, "sustain": False, "release": 0.25, "gain_db": 2, "pan": 0.1,
             "human": (0.008, 5)},
    "violas": {"inst": "ViolaEnsSusVib", "notes": violas, "attack": 0.3, "release": 0.8, "gain_db": -9, "pan": -0.3},
    "timp": {"inst": "Timpani", "notes": timp, "sustain": False, "release": 1.5, "gain_db": 0, "pan": 0.0,
             "human": (0.006, 4)},
    "roll": {"inst": "TimpaniRolls", "notes": timp_roll, "attack": 0.8, "release": 0.6, "gain_db": -4, "pan": 0.0},
}
ost = {"inst": "CelloEnsSpic", "notes": ostinato, "sustain": False, "release": 0.18, "gain_db": 0, "pan": 0.25,
       "human": (0.008, 5)}
horns = {"inst": "FHornSus", "notes": horn, "attack": 0.08, "release": 0.6, "gain_db": -10, "pan": -0.2}
trem = {"inst": "ViolinEnsTrem", "notes": vtrem, "attack": 0.4, "release": 0.6, "gain_db": -2, "pan": -0.4}
stab = {"inst": "FHornStac", "notes": stabs, "sustain": False, "release": 0.3, "gain_db": -9, "pan": -0.15}

VARIANTS = [
    {"note": "strings ostinato, horn line, timpani",
     "parts": dict(BASE, ost=ost, horns=horns, trem=trem, stab=stab)},
    {"note": "heavier: horns doubled by trombones and tuba, louder drums",
     "parts": dict(BASE, ost=ost, horns=horns, trem=trem, stab=stab,
                   bones={"inst": "TromboneSus", "notes": [(b, d, m - 12, v) for b, d, m, v in horn],
                          "attack": 0.06, "release": 0.5, "gain_db": -12, "pan": 0.2},
                   tuba={"inst": "TubaSus", "notes": [(b, 1.5, r - 24 if r - 24 >= 29 else r - 12, 92)
                                                      for b, _, r, _ in bass[::3]],
                         "attack": 0.03, "release": 0.4, "gain_db": -6, "pan": 0.0},
                   timp=dict(BASE["timp"], gain_db=3))},
    {"note": "lighter, for long fights: pizzicato ostinato, no brass",
     "parts": dict(BASE, ost={"inst": "CelloEnsPizz", "notes": pizz, "sustain": False, "release": 0.4, "gain_db": 0,
                              "pan": 0.25},
                   bass={"inst": "ContrabassPizz", "notes": bass_pizz, "sustain": False, "release": 0.5,
                         "gain_db": 2, "pan": 0.1},
                   trem=trem, timp=dict(BASE["timp"], gain_db=-4))},
]

CHAIN = [{"fx": "hpf", "hz": 32}, {"fx": "reverb", "room": 0.72, "damp": 0.5, "wet": 0.22, "dry": 0.9, "width": 1.0}]
