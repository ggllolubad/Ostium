# Generic combat: the fallback for every world until a world gets its own. Fights are turn-based and long, so
# the music drives without exhausting: 84 bpm, E minor with a phrygian F (menace), 24 bars of 4 = 96 beats (68.6 s).
# A: string ostinato alone. B: brass line over it. C: tremolo build to B major, which turns back into E minor.
#
# Round 15: Cole liked take 2 (horns doubled by trombones and tuba) most, but "a little bright", wants "a slightly
# more menacing tone". Round 16 takes all start from take 2 and get darker step by step.
EVENT = "mus.combat"
LOCKED = ["combat_03"]   # Cole: round 16 take 3 (most menacing)
TEMPO = 84
BEATS = 96
SEED = 5

E, F, C, D, B, A = 52, 53, 48, 50, 47, 45
PROG_15 = [(E, 1), (E, 1), (F, 0), (E, 1), (E, 1), (E, 1), (F, 0), (E, 1),      # A
           (C, 0), (C, 0), (D, 0), (D, 0), (E, 1), (E, 1), (B, 0), (B, 0),      # B
           (A, 1), (A, 1), (C, 0), (C, 0), (F, 0), (F, 0), (B, 0), (B, 0)]      # C
# the heroic D major (bVII) in B becomes F major (the flat second): darker, no lift
PROG_DARK = PROG_15[:10] + [(F, 0), (F, 0)] + PROG_15[12:]

HORN_15 = [(32, 1.5, 60, 84), (33.5, 0.5, 64, 80), (34, 2, 67, 90), (36, 3, 67, 86), (39, 1, 64, 78),
           (40, 2, 66, 88), (42, 2, 69, 94), (44, 4, 69, 90),
           (48, 3, 71, 100), (51, 1, 69, 86), (52, 4, 67, 88),
           (56, 2, 66, 90), (58, 2, 63, 84), (60, 4, 59, 80)]
# over F: F and A instead of F# and A; the line falls instead of climbing at the end of the phrase
HORN_DARK = HORN_15[:5] + [(40, 2, 65, 88), (42, 2, 64, 90), (44, 4, 65, 92),
                           (48, 3, 71, 100), (51, 1, 69, 86), (52, 2, 67, 88), (54, 2, 65, 84),
                           (56, 2, 66, 90), (58, 2, 63, 84), (60, 4, 59, 80)]


def triad(root, minor):
    return [root, root + (3 if minor else 4), root + 7]


def build(prog, horn, low=0, tremolo="ViolinEnsTrem", stabs_on="FHornStac", pedal=False):
    """All parts for one arrangement. low: semitones the brass line moves (-12 = an octave down)."""
    ost, bass, violas, trem, timp, roll, tuba = [], [], [], [], [], [], []
    for i, (r, mi) in enumerate(prog):
        b0, sec, third = i * 4, i // 8, 3 if mi else 4
        acc = [96, 70, 74, 84, 92, 70, 80, 74]
        for k, off in enumerate([0, 0, 0, third, 0, 0, 1, 0]):
            ost.append((b0 + k * 0.5, 0.4, r + off, acc[k] - (8 if sec == 0 else 0)))
        bass += [(b0, 1, r - 12, 96), (b0 + 2, 1, r - 12, 84), (b0 + 3.5, 0.5, r - 12, 80)]
        t = triad(r, mi)
        if sec >= 1:
            violas += [(b0, 4, t[1] + 12, 50 + 6 * sec), (b0, 4, t[2] + 12 if t[2] + 12 <= 74 else t[2], 46 + 6 * sec)]
        if sec == 2:
            up = 24 if tremolo == "ViolinEnsTrem" else 12
            trem += [(b0, 4, t[0] + up, 54 + 3 * (i - 16)), (b0, 4, t[2] + up - 12, 50 + 3 * (i - 16))]
        tr = r - 12 if r - 12 >= 40 else r
        if sec >= 1 or i % 2 == 0:
            timp.append((b0, 1, tr, 92 if i % 2 == 0 else 74))
        if i in (22, 23):
            roll.append((b0, 4, 47, 70 + 12 * (i - 22)))
        tuba.append((b0, 1.5, r - 24 if r - 24 >= 29 else r - 12, 92))
    stabs = []
    for i in (20, 21, 22, 23):
        root = prog[i][0] + 12 if prog[i][0] < 50 else prog[i][0]
        for bt in (0, 1.5, 3):
            stabs += [(i * 4 + bt, 0.5, n - (12 if stabs_on == "TromboneStac" else 0), 96)
                      for n in triad(root, prog[i][1])[:2]]
    line = [(b, d, m + low, v) for b, d, m, v in horn]
    parts = {
        "bass": {"inst": "ContrabassSpic", "notes": bass, "sustain": False, "release": 0.25, "gain_db": 2, "pan": 0.1,
                 "human": (0.008, 5)},
        "violas": {"inst": "ViolaEnsSusVib", "notes": violas, "attack": 0.3, "release": 0.8, "gain_db": -9, "pan": -0.3},
        "timp": {"inst": "Timpani", "notes": timp, "sustain": False, "release": 1.5, "gain_db": 3, "pan": 0.0,
                 "human": (0.006, 4)},
        "roll": {"inst": "TimpaniRolls", "notes": roll, "attack": 0.8, "release": 0.6, "gain_db": -4, "pan": 0.0},
        "ost": {"inst": "CelloEnsSpic", "notes": ost, "sustain": False, "release": 0.18, "gain_db": 0, "pan": 0.25,
                "human": (0.008, 5)},
        "horns": {"inst": "FHornSus", "notes": line, "attack": 0.08, "release": 0.6, "gain_db": -10 if not low else -2, "pan": -0.2},
        "bones": {"inst": "TromboneSus", "notes": line if low else [(b, d, m - 12, v) for b, d, m, v in horn],
                  "attack": 0.06, "release": 0.5, "gain_db": -12 if not low else -2, "pan": 0.2},
        "tuba": {"inst": "TubaSus", "notes": tuba, "attack": 0.03, "release": 0.4, "gain_db": -6, "pan": 0.0},
        "trem": {"inst": tremolo, "notes": trem, "attack": 0.4, "release": 0.6,
                 "gain_db": -5 if tremolo == "CelloEnsTrem" else -2, "pan": -0.4},
        "stab": {"inst": stabs_on, "notes": stabs, "sustain": False, "release": 0.3, "gain_db": -9, "pan": -0.15},
    }
    if pedal:
        # a low tremolo E under section A and a sustained tuba pedal under the build: dread under the drive
        parts["dread"] = {"inst": "ContrabassTrem", "notes": [(0, 32, 40, 70)], "attack": 2.0, "release": 1.5,
                          "gain_db": 2, "pan": -0.1}
        parts["tuba"]["notes"] = tuba + [(64, 32, 28, 64)]
    return parts


ROOM = [{"fx": "hpf", "hz": 32}, {"fx": "reverb", "room": 0.72, "damp": 0.5, "wet": 0.22, "dry": 0.9, "width": 1.0}]
DARK = [{"fx": "hpf", "hz": 32}, {"fx": "highshelf", "hz": 2500, "db": -5},
        {"fx": "reverb", "room": 0.78, "damp": 0.7, "wet": 0.24, "dry": 0.9, "width": 1.0}]
DARKER = [{"fx": "hpf", "hz": 30}, {"fx": "highshelf", "hz": 2000, "db": -7}, {"fx": "lpf", "hz": 9000},
          {"fx": "reverb", "room": 0.82, "damp": 0.8, "wet": 0.26, "dry": 0.9, "width": 1.0}]

VARIANTS = [
    {"note": "round 15 take 2, mix darkened: top end rolled off, viola tremolo, trombone stabs",
     "parts": build(PROG_15, HORN_15, tremolo="ViolaEnsTrem", stabs_on="TromboneStac"), "chain": DARK},
    {"note": "darker harmony: the hopeful D major becomes F major, brass line falls; brass an octave lower",
     "parts": build(PROG_DARK, HORN_DARK, low=-12, tremolo="ViolaEnsTrem", stabs_on="TromboneStac"), "chain": DARK},
    {"note": "most menacing: take 2 plus a low tremolo drone and tuba pedal, darkest mix",
     "parts": build(PROG_DARK, HORN_DARK, low=-12, tremolo="CelloEnsTrem", stabs_on="TromboneStac", pedal=True),
     "chain": DARKER},
]

CHAIN = ROOM
