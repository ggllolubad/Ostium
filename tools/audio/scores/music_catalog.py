"""Every music event in the game as a composer spec (tools/audio/composer.py), built from MUSIC_VIBES.md.

Each world is a palette (mode, tempo, meter, motif, chords, instruments, percussion, signature colours, room). Eight
role builders arrange it into map, combat, elite, rulers, event, merchant, shrine and camp pieces. Each ruler takes
its world's ruler piece and reshapes it (tempo, meter, motif, chords, extra or fewer parts). The abbey rooms, the
generic fallbacks, the title and the victory and defeat cues are written out by hand at the end.

Roman numerals are relative to the major scale on the tonic: in a minor mode the third, sixth and seventh chords are
written bIII, bVI, bVII.
"""
import copy

# ------------------------------------------------------------------------------------------------- helpers
GM = "GM-StylePerc"
BD, SN, SNROLL, GONG, GONGSCR, CRASH, CYM, TAMB, TAMBROLL = 36, 38, 39, 46, 42, 49, 51, 54, 55
QUINTO, CONGA, TUMBA, TUMBAHIT, ANVIL, BRAKE, RATCHET, RATCHET_SLOW = 60, 62, 64, 65, 67, 68, 69, 71
GUIRO, CLAVES, LOGHI, LOGLO, TRI, BELLTREE, ALIEN, VIBRA, BOWCYM, BDRUB = 72, 75, 76, 77, 79, 83, 88, 94, 101, 33


def P(role, inst, **kw):
    d = {"role": role, "inst": inst}
    d.update(kw)
    return d


def perc(note, hits, **kw):
    kw.setdefault("release", 1.2)
    return P("perc", GM, note=note, hits=hits, sustain=False, **kw)


def timp(pattern, **kw):
    kw.setdefault("range", [40, 55])
    return P("bass", "Timpani", style="pattern", pattern=pattern, sustain=False, release=1.6, **kw)


def swell(**kw):
    """A reversed cymbal that rushes into the next section."""
    b = kw.pop("beats", 3.0)
    d = dict(min=0.55, when="end", at_end=b, dur=kw.pop("dur", b), reverse=True, sustain=False, vel=[70, 100])
    d.update(kw)
    return P("color", GM, note=CRASH, **d)


def gong(**kw):
    d = dict(min=0.6, when="section", dur=8, sustain=False, release=6, vel=[60, 100])
    d.update(kw)
    return P("color", GM, note=GONG, **d)


def with_dur(m, k):
    return [(d, t * k) for d, t in m]


# ------------------------------------------------------------------------------------------------- worlds
# Each world: tonic (midi), mode, tempo (map), fight (combat tempo), meter (beats per bar), motif [(scale step, beats)],
# chords per role, instruments, the fight ostinato, percussion per role, colours, heavy extras, room.
W = {}

W["drowned"] = dict(
    tonic=46, mode="aeolian", tempo=58, fight=80, meter=6,
    motif=[(4, 1.5), (3, 0.5), (2, 1), (0, 3)],
    prog=["i", "bVI", "iv", "v"], prog_fight=["i", "i", "bII", "i", "bVI", "iv", "V", "V"],
    prog_dark=["i", "bII", "i", "vii°", "bVI", "bII", "V", "V"], prog_calm=["i", "iv", "i", "bVI"],
    prog_camp=["bIII", "bVI", "i", "bVII"],
    drone="OrganQuietPedal", pad="CelloEnsSusVib-Quiet", pad2="ViolaEnsSusVib-Quiet", bass="ContrabassSusVB-Quiet",
    lead="ClarinetSus", lead_range=[55, 74], lead_fight="TromboneSus", lead_fight_range=[46, 65],
    lead_event="Glockenspiel", lead_merchant="ClarinetStac", lead_shrine="OrganQuiet", lead_camp="Harp",
    arp="Harp",
    ost=P("ost", "CelloEnsSpic", pattern=[(0, 0, .5, 15), (1, 4, .5, 0), (2, 2, .5, 0), (3, 0, .5, 8), (4, 4, .5, 0),
                                          (5, 3, .5, 0)], range=[43, 62], sustain=False, release=.2),
    merchant_ost=P("ost", "CelloEnsPizz", pattern=[(0, 0, 1, 10), (2, 4, 1, 0), (3, 2, 1, 0), (5, 4, 1, 0)],
                   range=[45, 62], sustain=False, release=.5),
    perc_fight=[perc(BD, [(0, 15), (3, 0)], vel=[60, 100]), timp([(0, 0, 1, 10), (4.5, 0, .5, 0)], min=.75),
                swell()],
    perc_merchant=[perc(TRI, [(0, 0)], every=2, vel=[30, 50], release=2)],
    colors=[P("color", "TubularBells", when="section", notes=["tonic"], range=[60, 72], dur=6, sustain=False,
              release=5, vel=[50, 80], chain=[{"fx": "lpf", "hz": 1800}], roles="map combat elite boss shrine"),
            P("color", "Glockenspiel", when="phrase", notes=["root"], offset=12, range=[72, 88], dur=3,
              sustain=False, release=3, vel=[30, 55], chain=[{"fx": "lpf", "hz": 3500}], roles="map event camp"),
            P("color", GM, note=BOWCYM, when="section", dur=10, sustain=False, release=4, vel=[40, 60],
              roles="event shrine")],
    heavy=[P("pad", "OrganLoud", range=[50, 70], voices=3, min=.85, vel=[55, 80]),
           P("bass", "TubaSus", style="hold", range=[29, 45], vel=[70, 100])],
    fx=dict(lpf=6500, chorus=.25, room=.9, wet=.3, damp=.7, tilt=-4),
)

W["baths"] = dict(
    tonic=52, mode="harmonic", tempo=96, fight=126, meter=3,
    motif=[(4, 1), (3, .5), (2, .5), (1, 1), (None, 0), (2, 2), (0, 1)],
    prog=["i", "iv", "V", "i", "bVI", "iv", "V7", "V7"], prog_fight=["i", "i", "iv", "iv", "bVI", "bII", "V7", "V7"],
    prog_dark=["i", "bII", "iv", "V", "i", "bII", "vii°", "V7"], prog_calm=["i", "bVI", "iv", "V"],
    prog_camp=["bIII", "bVI", "bIII", "V"], chord_bars=2,
    drone=None, pad="ViolinEnsSusVib-Quiet", pad2="CelloEnsSusVib-Quiet", bass="ContrabassPizz",
    lead="SViolinVib-Quiet", lead_range=[64, 86], lead_fight="ClarinetSus", lead_fight_range=[57, 79],
    lead_event="Glockenspiel", lead_merchant="ClarinetStac", lead_shrine="SViolinVib-Quiet", lead_camp="Harp",
    arp="Harp", waltz=True,
    ost=P("ost", "ViolaEnsSpic", pattern=[(0, 0, .3, 12), (.5, 2, .3, 0), (1, 4, .3, 4), (1.5, 2, .3, 0),
                                          (2, 4, .3, 4), (2.5, 7, .3, 0)], range=[52, 74], sustain=False, release=.15),
    merchant_ost=P("ost", "ViolinEnsPizz", pattern=[(1, 2, .5, 0), (2, 4, .5, 0)], range=[60, 76], sustain=False,
                   release=.4),
    perc_fight=[perc(TAMB, [(0, 10), (1, -10), (2, -10)], vel=[40, 75]),
                timp([(0, 0, 1, 10)], min=.7), swell(beats=2.0, dur=2.0)],
    perc_merchant=[perc(TAMB, [(0, 5)], vel=[30, 55])],
    colors=[P("color", "ViolinEnsTrem", when="section", notes=["chord"], range=[67, 84], dur=6, attack=1.5,
              vel=[35, 55], roles="map event combat elite"),
            P("color", "Glockenspiel", when="phrase", notes=["root"], offset=12, range=[76, 91], dur=2,
              sustain=False, release=2, vel=[30, 50], roles="map merchant camp")],
    heavy=[P("pad", "FHornSus", range=[52, 69], voices=3, min=.85, vel=[55, 85]),
           P("bass", "TubaStac", style="pattern", pattern=[(0, 0, .8, 10)], range=[28, 45], sustain=False,
             release=.3)],
    fx=dict(room=.8, wet=.28, damp=.45, tilt=-2),
)

W["mire"] = dict(
    tonic=43, mode="phrygian", tempo=80, fight=104, meter=5,
    motif=[(0, 1), (1, .5), (0, .5), (-2, 1.5), (0, 1.5)],
    prog=["i", "i", "bII", "i", "bvii", "i", "bII", "bVII"], prog_fight=["i", "bII", "i", "bII", "iv", "bII", "bvii", "bII"],
    prog_dark=["i5", "bII5", "i5", "bv5", "i5", "bII5", "iv5", "bII5"], prog_calm=["i", "bII", "i", "bvii"],
    prog_camp=["bIII", "bVI", "bVII", "i"],
    drone="ContrabassTrem", pad="CelloEnsSusVib-Quiet", pad2="ViolaEnsTrem", bass="ContrabassPizz",
    lead="BassoonSus", lead_range=[46, 67], lead_fight="ClarinetSus", lead_fight_range=[52, 72],
    lead_event="ClarinetSus", lead_merchant="BassoonStac", lead_shrine="ViolaEnsSusVib-Quiet", lead_camp="ClarinetSus",
    arp=None, pad_voicing="fifths",
    ost=P("ost", "CelloEnsSpic", pattern=[(0, 0, .4, 15), (.5, 0, .4, -5), (1, 1, .4, 0), (2, 0, .4, 8),
                                          (3, -1, .4, 0), (3.5, 0, .4, 0), (4, 1, .4, 5)], range=[40, 58],
           sustain=False, release=.15),
    merchant_ost=P("ost", "ContrabassPizz", pattern=[(0, 0, 1, 10), (2, 1, 1, 0), (3, 0, 1, 0)], range=[36, 52],
                   sustain=False, release=.5),
    perc_fight=[perc(TUMBAHIT, [(0, 15), (1.5, 0), (3, 8), (4, 0)], vel=[55, 95]),
                perc(CONGA, [(.5, -5), (2.5, 0), (3.5, -5), (4.5, 0)], vel=[40, 70], min=.75),
                perc(GUIRO, [(2, 0)], every=2, vel=[50, 80]), swell(beats=2.5, dur=2.5, min=.7)],
    perc_map=[perc(TUMBA, [(0, 5), (3, 0)], vel=[35, 55], min=.35)],
    perc_merchant=[perc(QUINTO, [(0, 5), (2, 0), (3, -5)], vel=[35, 55]), perc(GUIRO, [(4, 0)], every=2, vel=[35, 55])],
    colors=[P("color", GM, note=RATCHET_SLOW, when="bars:4", dur=3, sustain=False, release=1, vel=[30, 50],
              roles="map event combat"),
            P("color", GM, note=GUIRO, when="phrase", at=2.5, dur=1, sustain=False, vel=[40, 60], roles="map event")],
    heavy=[P("bass", "BassoonSus", style="hold", range=[34, 50], vel=[60, 90]),
           P("pad", "TromboneSus", range=[43, 60], voices=2, voicing="fifths", min=.85, vel=[55, 80])],
    fx=dict(room=.6, wet=.2, damp=.75, tilt=-5, lpf=8000),
)

W["foundry"] = dict(
    tonic=48, mode="dorian", tempo=104, fight=138, meter=7,
    motif=[(0, 1), (0, .5), (2, .5), (3, 1), (2, 1), (4, 2), (3, 1)],
    prog=["i", "IV", "i", "bVII"], prog_fight=["i", "i", "IV", "bv5", "i", "i", "bVII", "IV"],
    prog_dark=["i5", "bv5", "i5", "bv5", "bVI5", "bVII5", "i5", "IV"], prog_calm=["i", "IV", "i", "ii"],
    prog_camp=["bIII", "IV", "bVII", "i"],
    drone=None, pad="CelloEnsSusVib", pad2="ViolaEnsSusVib", bass="ContrabassSpic",
    lead="FHornSus", lead_range=[50, 70], lead_fight="TromboneSus", lead_fight_range=[43, 63],
    lead_event="FHornMute", lead_merchant="TromboneStac", lead_shrine="FHornSus", lead_camp="ViolaEnsSusVib-Quiet",
    arp=None,
    ost=P("ost", "CelloEnsSpic", pattern=[(0, 0, .4, 15), (1, 0, .4, 0), (2, 4, .4, 5), (3, 0, .4, 10),
                                          (4, 0, .4, 0), (5, 3, .4, 5), (6, 2, .4, 0)], range=[41, 58],
           sustain=False, release=.15),
    merchant_ost=P("ost", "ContrabassPizz", pattern=[(0, 0, 1, 10), (2, 4, 1, 0), (4, 0, 1, 5), (5, 4, 1, 0)],
                   range=[36, 52], sustain=False, release=.4),
    perc_fight=[perc(ANVIL, [(0, 15), (3, 5), (5, 0)], vel=[55, 95]),
                perc(BRAKE, [(2, 0), (6, 5)], vel=[50, 80], min=.7),
                perc(BD, [(0, 15), (3, 5)], vel=[60, 100]),
                perc(SNROLL, [(5, 0)], dur=2, every=4, offset=3, vel=[40, 70], min=.75),
                timp([(0, 0, 1, 10), (3, 0, .5, 0), (5, 7, .5, 5)], min=.8)],
    perc_map=[perc(ANVIL, [(0, 0)], every=2, vel=[30, 50], min=.35)],
    perc_merchant=[perc(ANVIL, [(0, 0), (4, -10)], vel=[25, 45]), perc(CLAVES, [(2, 0), (6, 0)], vel=[30, 50])],
    colors=[P("color", "TimpaniRolls", when="section", notes=["tonic"], range=[40, 52], dur=5, attack=1,
              vel=[50, 80], roles="map elite boss"),
            P("color", GM, note=SNROLL, when="phrase", at=4, dur=3, sustain=False, release=1, vel=[30, 55],
              roles="map event")],
    heavy=[P("bass", "TubaSus", style="hold", range=[29, 45], vel=[70, 105]),
           P("pad", "TromboneSus", range=[43, 62], voices=3, min=.85, vel=[60, 95], style="pulse",
             hits=[(0, 10), (3, 0)], dur=1.0)],
    fx=dict(room=.65, wet=.2, damp=.4, tilt=-1),
)

W["pits"] = dict(
    tonic=42, mode="phrygdom", tempo=66, fight=92, meter=4,
    motif=[(0, 1.5), (1, .5), (0, 1), (-1, 1)],
    prog=["I", "bII", "I", "iv"], prog_fight=["I", "bII", "I", "bII", "iv", "bII", "bvii°", "I"],
    prog_dark=["I5", "bII5", "I5", "bii", "iv", "bII", "V5", "bII"], prog_calm=["I", "bII", "iv", "I"],
    prog_camp=["iv", "bVI", "bII", "I"],
    drone="TubaSus", pad="CelloEnsSusVib-Quiet", pad2="TrumpetHarmonMuteSus", bass="ContrabassSusVB",
    lead="BassoonSus", lead_range=[43, 64], lead_fight="TromboneSus", lead_fight_range=[41, 60],
    lead_event="TrumpetHarmonMuteSus", lead_merchant="TubaStac", lead_shrine="TrumpetHarmonMuteSus",
    lead_camp="BassoonSus", arp=None, drone_range=[29, 42],
    ost=P("ost", "ContrabassSpic", pattern=[(0, 0, .6, 15), (1.5, 1, .4, 0), (2, 0, .6, 8), (3, -1, .6, 0)],
           range=[30, 46], sustain=False, release=.2),
    merchant_ost=P("ost", "BassoonStac", pattern=[(0, 0, .5, 10), (1, 1, .5, 0), (2, 0, .5, 5), (3, 4, .5, 0)],
                   range=[38, 55], sustain=False, release=.3),
    perc_fight=[perc(BD, [(0, 15), (2, 5)], vel=[60, 100]), perc(BRAKE, [(1, 0), (3, 5)], vel=[45, 80]),
                perc(GONGSCR, [(0, 0)], every=4, dur=4, vel=[40, 60], min=.8)],
    perc_map=[perc(BRAKE, [(0, 0)], every=2, vel=[25, 45]), perc(BDRUB, [(0, 0)], every=4, dur=4, vel=[40, 60])],
    perc_merchant=[perc(BRAKE, [(0, 0), (2, -5)], vel=[25, 40])],
    colors=[P("color", GM, note=GONGSCR, when="section", dur=5, sustain=False, release=3, vel=[40, 65],
              roles="map event combat elite"),
            P("color", "TrumpetHarmonMuteSus", when="phrase", notes=["root"], offset=13, range=[60, 76], dur=3,
              attack=.6, vel=[30, 50], roles="map")],
    heavy=[P("pad", "TromboneSus", range=[41, 60], voices=3, min=.85, vel=[60, 90]),
           P("bass", "TubaSus", style="pulse", every=2.0, range=[29, 42], vel=[70, 100])],
    fx=dict(room=.55, wet=.18, damp=.8, tilt=-6, lpf=7000),
)

W["coast"] = dict(
    tonic=47, mode="dorian", tempo=132, fight=156, meter=6,
    motif=[(0, 1), (2, 1), (4, 1), (5, 2), (4, 1), (3, 2), (2, 1), (0, 3)],
    prog=["i", "bVII", "IV", "i"], prog_fight=["i", "i", "bVII", "IV", "i", "bIII", "bVII", "V"],
    prog_dark=["i", "bVII", "bVI", "V", "i", "bII", "bVI", "V"], prog_calm=["i", "IV", "bVII", "i"],
    prog_camp=["bIII", "bVII", "IV", "i"], chord_bars=1,
    drone=None, pad="CelloEnsSusVib", pad2="ViolaEnsSusVib", bass="ContrabassSusVB",
    lead="FHornSus", lead_range=[52, 72], lead_fight="FHornSus", lead_fight_range=[50, 70],
    lead_event="PiccoloSus", lead_merchant="FluteStac", lead_shrine="FluteSusVib", lead_camp="FluteSusVib",
    arp=None,
    ost=P("ost", "CelloEnsSpic", pattern=[(0, 0, .8, 15), (1, 4, .5, 0), (2, 7, .5, 0), (3, 0, .8, 8),
                                          (4, 4, .5, 0), (5, 7, .5, 0)], range=[43, 64], sustain=False, release=.2),
    merchant_ost=P("ost", "CelloEnsPizz", pattern=[(0, 0, 1, 10), (2, 4, 1, 0), (3, 0, 1, 5), (5, 4, 1, 0)],
                   range=[43, 60], sustain=False, release=.4),
    perc_fight=[perc(BD, [(0, 15), (3, 5)], vel=[60, 100]),
                perc(SN, [(2, 0), (5, 5), (5.5, -10)], vel=[45, 85], min=.75),
                timp([(0, 0, 1, 10), (3, 7, 1, 0)], min=.7), swell(beats=4, dur=4)],
    perc_map=[P("color", GM, note=CYM, when="phrase", dur=6, sustain=False, release=3, vel=[30, 50])],
    perc_merchant=[perc(TAMB, [(0, 5), (3, 0)], vel=[30, 50])],
    colors=[swell(beats=6, dur=6, min=0, roles="map event"),
            P("color", "PiccoloSus", when="phrase", notes=["root"], offset=24, range=[74, 91], dur=3, attack=.4,
              vel=[30, 50], roles="map event")],
    heavy=[P("bass", "TubaSus", style="hold", range=[29, 45], vel=[70, 100]),
           P("pad", "TromboneSus", range=[45, 62], voices=3, min=.85, vel=[60, 95])],
    fx=dict(room=.85, wet=.28, damp=.5, tilt=-2),
)

W["rime"] = dict(
    tonic=49, mode="aeolian", tempo=76, fight=112, meter=4,
    motif=[(0, 1), (4, 1), (7, 1.5), (6, .5), (4, 2), (2, 1), (0, 1)],
    prog=["i5", "bVI", "bVII", "i5"], prog_fight=["i5", "i5", "bVI", "bVII", "i5", "iv", "bVI", "bVII"],
    prog_dark=["i5", "bII", "i5", "bVII", "bVI", "bII", "bVII", "V"], prog_calm=["i5", "bVII", "bVI", "bVII"],
    prog_camp=["bIII", "bVII", "bVI", "bVII"], chord_bars=2,
    drone="ContrabassSusVB", pad="CelloEnsSusVib", pad2="ViolinEnsTrem", bass="ContrabassSusVB",
    lead="FHornSus", lead_range=[50, 70], lead_fight="FHornSus", lead_fight_range=[48, 68],
    lead_event="Glockenspiel", lead_merchant="OboeStac", lead_shrine="FHornMute", lead_camp="ViolaEnsSusVib-Quiet",
    arp="Glockenspiel", arp_range=[72, 91], pad_voicing="fifths",
    ost=P("ost", "CelloEnsSpic", pattern=[(0, 0, .4, 15), (.5, 0, .4, -5), (1, 4, .4, 0), (2, 0, .4, 8),
                                          (2.5, 0, .4, -5), (3, 3, .4, 0), (3.5, 4, .4, 0)], range=[42, 61],
           sustain=False, release=.15),
    merchant_ost=P("ost", "Marimba", pattern=[(0, 0, .5, 10), (1, 4, .5, 0), (2, 7, .5, 0), (3, 4, .5, 0)],
                   range=[55, 72], sustain=False, release=.5),
    perc_fight=[perc(TUMBAHIT, [(0, 15), (1, 0), (2, 10), (2.5, -5), (3, 0)], vel=[60, 100]),
                perc(BD, [(0, 15), (2, 10)], vel=[65, 105]),
                perc(TRI, [(0, 0)], every=2, release=3, vel=[30, 50]), timp([(0, 0, 1, 10), (3.5, 7, .5, 0)], min=.75)],
    perc_map=[perc(TRI, [(0, 0)], every=4, release=4, vel=[25, 40])],
    perc_merchant=[perc(TRI, [(2, 0)], vel=[25, 40]), perc(TUMBA, [(0, 5)], vel=[30, 45])],
    colors=[P("color", "ViolinEnsTrem", when="section", notes=["tonic"], offset=24, range=[76, 88], dur=8, attack=2,
              vel=[30, 55], roles="map event combat elite boss"),
            P("color", "TimpaniRolls", when="phrase", notes=["tonic"], range=[40, 52], dur=4, attack=1.5,
              vel=[40, 70], roles="map elite")],
    heavy=[P("bass", "TubaSus", style="hold", range=[29, 45], vel=[70, 105]),
           P("pad", "TromboneSus", range=[44, 61], voices=2, voicing="fifths", min=.85, vel=[60, 95])],
    fx=dict(room=.92, wet=.3, damp=.35, tilt=-1),
)

W["fleet"] = dict(
    tonic=41, mode="aeolian", tempo=68, fight=100, meter=4,
    motif=[(0, .75), (0, .25), (2, 1), (4, 1), (4, 1)],
    prog=["i", "bVI", "iv", "V"], prog_fight=["i", "i", "iv", "V", "i", "bVI", "ii°", "V"],
    prog_dark=["i", "bII", "V", "i", "iv", "bII", "V", "V"], prog_calm=["i", "iv", "bVI", "V"],
    prog_camp=["bIII", "bVI", "bVII", "bIII"],
    drone=None, pad="ViolinEnsSusVib-Quiet", pad2="CelloEnsSusVib-Quiet", bass="ContrabassSusNV",
    lead="TrumpetStraightMuteSus", lead_range=[58, 77], lead_fight="TrumpetSus", lead_fight_range=[55, 74],
    lead_event="TrumpetStraightMuteSus", lead_merchant="FluteStac", lead_shrine="ViolaEnsSusVib-Quiet",
    lead_camp="FluteSusNV", arp=None,
    ost=P("ost", "ViolaEnsSpic", pattern=[(0, 0, .3, 15), (.75, 0, .2, -5), (1, 0, .3, 5), (2, 0, .3, 10),
                                          (2.75, 0, .2, -5), (3, 4, .3, 0)], range=[48, 65], sustain=False,
           release=.15),
    merchant_ost=P("ost", "ViolinEnsPizz", pattern=[(0, 0, .5, 5), (1, 4, .5, 0), (2, 2, .5, 0), (3, 4, .5, 0)],
                   range=[60, 74], sustain=False, release=.4),
    perc_fight=[perc(SN, [(0, 15), (.75, -10), (1, 0), (2, 10), (2.75, -10), (3, 0), (3.5, -5)], vel=[45, 90]),
                perc(BD, [(0, 15), (2, 5)], vel=[55, 95]), swell(beats=2, dur=2)],
    perc_map=[perc(SN, [(0, 0), (.75, -15), (1, -5)], every=2, vel=[25, 45]),
              P("color", GM, note=RATCHET_SLOW, when="bars:4", at=2, dur=4, sustain=False, vel=[25, 40])],
    perc_merchant=[perc(SN, [(0, -5), (2, -10)], vel=[25, 40])],
    colors=[P("color", GM, note=RATCHET_SLOW, when="section", at=1, dur=4, sustain=False, vel=[25, 45],
              roles="event combat elite"),
            P("color", GM, note=GUIRO, when="phrase", at=3, dur=1, sustain=False, vel=[25, 45], roles="map event")],
    heavy=[P("bass", "TubaSus", style="pulse", every=2.0, range=[29, 44], vel=[65, 100]),
           P("pad", "TromboneSus", range=[44, 62], voices=3, min=.85, vel=[60, 90])],
    fx=dict(room=.95, wet=.32, damp=.3, tilt=-3),
)

W["barrow"] = dict(
    tonic=45, mode="dorian", tempo=56, fight=96, meter=3,
    motif=[(0, 1), (1, 1), (2, 1), (1, 2), (0, 1)],
    prog=["i5", "bVII5", "i5", "IV"], prog_fight=["i5", "i5", "bVII5", "IV", "i5", "bIII", "bVII5", "v"],
    prog_dark=["i5", "bII5", "i5", "bVII5", "iv", "bII5", "v", "v"], prog_calm=["i5", "IV", "i5", "bVII5"],
    prog_camp=["bIII", "IV", "bVII", "i"], chord_bars=2,
    drone="OrganQuietPedal", pad="CelloEnsSusVib-Quiet", pad2="FHornMute", bass="ContrabassSusNV",
    lead="ViolaEnsSusVib", lead_range=[52, 72], lead_fight="FHornSus", lead_fight_range=[48, 67],
    lead_event="ViolaEnsSusVib-Quiet", lead_merchant="OboeStac", lead_shrine="FHornMute", lead_camp="OboeSusNV",
    arp=None, pad_voicing="fifths",
    ost=P("ost", "CelloEnsSpic", pattern=[(0, 0, .5, 15), (1, 0, .3, 0), (1.5, 1, .3, 0), (2, 0, .5, 5)],
           range=[42, 60], sustain=False, release=.2),
    merchant_ost=P("ost", "CelloEnsPizz", pattern=[(0, 0, 1, 10), (1, 4, 1, 0), (2, 4, 1, 0)], range=[43, 60],
                   sustain=False, release=.4),
    perc_fight=[perc(BD, [(0, 15), (2, 0)], vel=[60, 100]),
                perc(TUMBAHIT, [(0, 10), (1, 0), (1.5, -5), (2, 5)], vel=[45, 80], min=.75),
                timp([(0, 0, 1, 10)], min=.7)],
    perc_map=[perc(BDRUB, [(0, 0)], every=2, dur=3, vel=[35, 55])],
    perc_merchant=[perc(TUMBA, [(0, 0)], vel=[25, 40])],
    colors=[P("color", GM, note=BOWCYM, when="section", dur=10, sustain=False, release=4, vel=[35, 55],
              roles="map event shrine combat"),
            P("color", GM, note=BD, when="bars:2", dur=2, sustain=False, vel=[35, 55], roles="map shrine",
              chain=[{"fx": "lpf", "hz": 400}])],
    heavy=[P("bass", "TubaSus", style="hold", range=[29, 45], vel=[70, 100]),
           P("pad", "OrganLoud", range=[45, 64], voices=2, voicing="fifths", min=.85, vel=[50, 75])],
    fx=dict(room=.88, wet=.3, damp=.7, tilt=-4),
)

W["spire"] = dict(
    tonic=51, mode="lydian", tempo=96, fight=124, meter=4,
    motif=[(4, .5), (3, .5), (4, .5), (3, .5), (2, 1), (6, 1)],
    prog=["Imaj7", "II", "Imaj7", "vii"], prog_fight=["I", "II", "#iv°", "I", "vi", "II", "vii", "II"],
    prog_dark=["I+", "II", "#iv°", "bVI+", "I+", "II", "#iv°", "V+"], prog_calm=["Imaj7", "II", "iii", "II"],
    prog_camp=["Imaj7", "IV", "vi", "II"],
    drone=None, pad="ViolinEnsSusVib-Quiet", pad2="ViolaEnsSusVib-Quiet", bass="ContrabassPizz",
    lead="FluteSusNV", lead_range=[65, 86], lead_fight="ClarinetSus", lead_fight_range=[55, 77],
    lead_event="Glockenspiel", lead_merchant="Xylophone", lead_shrine="FluteSusNV", lead_camp="Harp",
    arp="Xylophone", arp_range=[67, 88],
    ost=P("ost", "ViolinEnsPizz", pattern=[(i * .5, (0, 4, 2, 4, 7, 4, 2, 4)[i], .3, 8 if i % 2 == 0 else 0)
                                           for i in range(8)], range=[60, 79], sustain=False, release=.3),
    merchant_ost=P("ost", "Marimba", pattern=[(0, 0, .5, 5), (.5, 4, .5, 0), (1.5, 2, .5, 0), (2.5, 4, .5, 0)],
                   range=[55, 76], sustain=False, release=.4),
    perc_fight=[perc(CLAVES, [(i * .5, 5 if i % 2 == 0 else -5) for i in range(8)], vel=[40, 70]),
                perc(LOGLO, [(0, 10), (1.5, 0), (3, 5)], vel=[50, 85]),
                perc(LOGHI, [(1, 0), (2.5, 0)], vel=[40, 70], min=.75), swell(beats=2, dur=2)],
    perc_map=[perc(CLAVES, [(0, 0), (1, -10), (2, -5), (3, -10)], vel=[25, 45])],
    perc_merchant=[perc(LOGHI, [(0, 0), (2, -5)], vel=[30, 50]), perc(CLAVES, [(1, -5), (3, -5)], vel=[25, 40])],
    colors=[P("color", "Glockenspiel", when="phrase", notes=["root"], offset=24, range=[79, 96], dur=4,
              sustain=False, release=3, vel=[30, 55], reverse=True, roles="map event combat elite boss shrine"),
            P("color", "ViolinEnsSusVib-Quiet", when="section", notes=["chord"], range=[72, 86], dur=6, attack=.1,
              reverse=True, vel=[40, 60], roles="map event")],
    heavy=[P("bass", "TubaSus", style="hold", range=[29, 45], vel=[65, 95]),
           P("pad", "FHornSus", range=[50, 67], voices=3, min=.85, vel=[55, 85])],
    fx=dict(room=.85, wet=.27, damp=.3, tilt=0),
)

W["silence"] = dict(
    tonic=50, mode="phrygian", tempo=48, fight=80, meter=4,
    motif=[(0, 3), (None, 1), (8, 3), (7, 1)],
    prog=["i", "i", "bII", "i"], prog_fight=["i", "bII", "i", "bvii", "i", "bII", "bvii", "bII"],
    prog_dark=["i", "bII", "bv5", "i", "bII", "bv5", "bII", "i"], prog_calm=["i", "bII"],
    prog_camp=["bIII", "bII", "bIII", "i"], chord_bars=2, lufs=-21,
    drone="ContrabassSusNV", pad="ViolinEnsSusVib-Quiet", pad2=None, bass="ContrabassSusNV",
    lead="FluteSusNV", lead_range=[67, 88], lead_fight="FluteSusVib", lead_fight_range=[62, 84],
    lead_event="FluteSusNV", lead_merchant="Harp", lead_shrine="SViolinVib-Quiet", lead_camp="FluteSusNV",
    arp=None, drone_range=[26, 40], sparse=.6,
    ost=P("ost", "ContrabassPizz", pattern=[(0, 0, 1, 15), (.75, 0, 1, -5)], range=[28, 45], sustain=False,
           release=1.0),
    merchant_ost=P("ost", "Harp", pattern=[(0, 0, 2, 5), (2, 4, 2, 0)], range=[50, 67], sustain=False, release=2),
    perc_fight=[perc(BDRUB, [(0, 15), (.75, -5)], dur=2, vel=[55, 90]),
                perc(BD, [(0, 10)], every=2, vel=[50, 85], min=.75)],
    perc_map=[perc(BDRUB, [(0, 0), (.75, -10)], every=2, dur=2, vel=[25, 45])],
    perc_merchant=[perc(BDRUB, [(0, 0)], every=2, dur=2, vel=[20, 35])],
    colors=[P("color", GM, note=BOWCYM, when="section", dur=12, sustain=False, release=6, vel=[30, 55],
              roles="map event combat elite boss shrine camp merchant"),
            P("color", GM, note=103, when="phrase", at=2, dur=8, sustain=False, release=4, vel=[20, 40],
              roles="map event")],
    heavy=[P("bass", "TubaSus", style="hold", range=[26, 40], vel=[55, 90]),
           P("pad", "FHornMute", range=[46, 62], voices=2, min=.85, vel=[40, 70])],
    fx=dict(room=.98, wet=.38, damp=.2, tilt=-2),
)

W["hive"] = dict(
    tonic=44, mode="octatonic", tempo=112, fight=148, meter=5,
    motif=[(0, .5), (1, .5), (0, .5), (2, .5), (1, 1), (4, 1), (3, 1)],
    prog=["i", "bIII", "i", "bv"], prog_fight=["i", "i", "bIII", "bv", "i", "VI", "bv", "bIII"],
    prog_dark=["i°", "bIII°", "bv°", "VI°", "i°", "bIII°", "bv°", "i"], prog_calm=["i", "bv"],
    prog_camp=["VI", "bIII", "bv", "i"],
    drone="ViolaEnsTrem", pad="ViolinEnsTrem", pad2="CelloEnsTrem", bass="ContrabassSpic",
    lead="OboeSusNV", lead_range=[62, 82], lead_fight="TrumpetHarmonMuteSus", lead_fight_range=[60, 79],
    lead_event="OboeSusNV", lead_merchant="Xylophone", lead_shrine="OboeSusVib", lead_camp="ClarinetSus",
    arp="Xylophone", arp_range=[67, 91], hpf_strings=True,
    ost=P("ost", "ViolinEnsSpic", pattern=[(i * .5, (0, 1, 0, 2, 1, 3, 1, 4, 2, 1)[i], .25, 8 if i % 2 == 0 else 0)
                                           for i in range(10)], range=[62, 82], sustain=False, release=.12),
    merchant_ost=P("ost", "Xylophone", pattern=[(0, 0, .5, 5), (1, 1, .5, 0), (2.5, 0, .5, 0), (3.5, 2, .5, 0)],
                   range=[67, 84], sustain=False, release=.3),
    perc_fight=[perc(RATCHET, [(0, 5), (2.5, 0)], vel=[40, 70]),
                perc(BD, [(0, 15), (1.5, 0), (3, 5)], vel=[60, 100]),
                perc(SN, [(1, 0), (2, 5), (4, 0), (4.5, -10)], vel=[40, 75], min=.75)],
    perc_map=[perc(RATCHET, [(0, 0)], every=2, vel=[25, 40])],
    perc_merchant=[perc(GUIRO, [(0, 0), (2.5, -5)], vel=[30, 45])],
    colors=[P("color", GM, note=ALIEN, when="phrase", dur=3, sustain=False, release=2, vel=[25, 45],
              roles="map event elite boss"),
            P("color", "ViolinEnsTrem", when="section", notes=["tonic"], offset=36, range=[80, 91], dur=6, attack=1,
              vel=[30, 50], chain=[{"fx": "hpf", "hz": 2500}], roles="map combat elite")],
    heavy=[P("bass", "TubaStac", style="pattern", pattern=[(0, 0, .5, 10), (2.5, 0, .5, 0)], range=[29, 44],
             sustain=False, release=.2),
           P("pad", "TromboneSus", range=[44, 62], voices=3, min=.85, vel=[60, 95])],
    fx=dict(room=.6, wet=.2, damp=.5, tilt=0),
)

W["sky"] = dict(
    tonic=48, mode="lydian", tempo=64, fight=96, meter=4,
    motif=[(0, 1), (2, 1), (3, 1.5), (4, .5), (6, 2), (4, 2)],
    prog=["I", "bVI", "III", "I"], prog_fight=["I", "bVI", "III", "bVI", "I", "bIII", "bVI", "II"],
    prog_dark=["i", "bVI", "iii", "bVI", "i", "bIII", "V+", "II"], prog_calm=["I", "II", "bVI", "II"],
    prog_camp=["I", "III", "bVI", "II"], chord_bars=2, lufs=-17,
    drone="OrganLoudPedal", pad="ViolinEnsSusVib", pad2="FHornSus", bass="ContrabassSusVB",
    lead="TrumpetSus", lead_range=[60, 79], lead_fight="FHornSus", lead_fight_range=[53, 72],
    lead_event="ViolinEnsSusVib-Quiet", lead_merchant="Glockenspiel", lead_shrine="OrganLoud", lead_camp="Harp",
    arp="Harp", arp_range=[60, 86],
    ost=P("ost", "CelloEnsSpic", pattern=[(0, 0, .6, 15), (1, 4, .4, 0), (1.5, 4, .4, 0), (2, 7, .6, 8),
                                          (3, 4, .4, 0), (3.5, 2, .4, 0)], range=[43, 64], sustain=False, release=.2),
    merchant_ost=P("ost", "Harp", pattern=[(0, 0, 1, 5), (1, 4, 1, 0), (2, 7, 1, 0), (3, 9, 1, 0)], range=[55, 79],
                   sustain=False, release=1.5),
    perc_fight=[perc(BD, [(0, 15), (2.5, 0)], vel=[65, 105]),
                timp([(0, 0, 1, 12), (2, 7, 1, 0), (3.5, 0, .5, 5)], min=.6),
                perc(CRASH, [(0, 0)], every=4, dur=4, release=4, vel=[45, 80], min=.8)],
    perc_map=[perc(BELLTREE, [(0, 0)], every=4, dur=4, release=3, vel=[30, 50])],
    perc_merchant=[perc(BELLTREE, [(0, 0)], every=2, dur=3, release=3, vel=[25, 40]),
                   perc(TRI, [(2, 0)], release=2, vel=[20, 35])],
    colors=[gong(min=0, roles="map combat elite boss event"),
            P("color", GM, note=ALIEN, when="phrase", at=2, dur=3, sustain=False, release=3, vel=[30, 50],
              roles="map event elite boss"),
            P("color", GM, note=BELLTREE, when="section", at=3, dur=4, sustain=False, release=3, vel=[40, 65],
              roles="combat shrine")],
    heavy=[P("pad", "OrganLoud", range=[48, 72], voices=4, min=.8, vel=[55, 85]),
           P("pad", "TromboneSus", range=[43, 62], voices=3, min=.85, vel=[60, 100]),
           P("bass", "TubaSus", style="hold", range=[29, 45], vel=[70, 105])],
    fx=dict(room=.97, wet=.34, damp=.25, tilt=0),
)

W["pyre"] = dict(
    tonic=49, mode="phrygdom", tempo=60, fight=100, meter=4,
    motif=[(0, 1), (0, 1), (1, 1.5), (0, .5), (-1, 2), (0, 2)],
    prog=["I", "bII", "iv", "I"], prog_fight=["I", "bII", "I", "iv", "bVI", "bII", "V5", "I"],
    prog_dark=["I", "bII", "bvii", "I", "iv", "bII", "V5", "bII"], prog_calm=["I", "iv", "bII", "I"],
    prog_camp=["iv", "bVI", "bII", "I"], chord_bars=2,
    drone="OrganLoudPedal", pad="OrganQuiet", pad2="TromboneSus", bass="ContrabassSusVB",
    lead="FHornSus", lead_range=[50, 69], lead_fight="TromboneSus", lead_fight_range=[43, 63],
    lead_event="SViolinVib-Quiet", lead_merchant="BassoonStac", lead_shrine="OrganQuiet", lead_camp="ViolaEnsSusVib-Quiet",
    arp=None, drone_range=[37, 49],
    ost=P("ost", "CelloEnsSpic", pattern=[(0, 0, .5, 15), (.5, 0, .5, 0), (1, 1, .5, 5), (1.5, 0, .5, 0),
                                          (2, 0, .5, 10), (2.5, 0, .5, 0), (3, -1, .5, 5), (3.5, 0, .5, 0)],
           range=[44, 61], sustain=False, release=.15),
    merchant_ost=P("ost", "CelloEnsPizz", pattern=[(0, 0, 1, 10), (1, 1, 1, 0), (2, 0, 1, 5), (3, -1, 1, 0)],
                   range=[44, 61], sustain=False, release=.4),
    perc_fight=[perc(BD, [(0, 15), (2, 5)], vel=[65, 105]),
                timp([(0, 0, 1, 12), (1, 0, .5, 0), (2, 1, 1, 8), (3, 0, .5, 0)], min=.7),
                gong(min=.75, when="phrase", dur=6)],
    perc_map=[perc(BDRUB, [(0, 0)], every=2, dur=3, vel=[30, 50])],
    perc_merchant=[perc(BDRUB, [(0, 0)], every=2, dur=2, vel=[20, 35])],
    colors=[P("color", "TubularBells", when="section", notes=["tonic", "root"], spread=1.5, range=[60, 76], dur=6,
              sustain=False, release=5, vel=[55, 90], roles="map combat elite boss shrine"),
            P("color", GM, note=GONGSCR, when="phrase", at=2, dur=4, sustain=False, release=3, vel=[30, 50],
              roles="map event")],
    heavy=[P("pad", "OrganLoud", range=[49, 72], voices=4, min=.8, vel=[60, 90]),
           P("bass", "TubaSus", style="hold", range=[29, 45], vel=[70, 105])],
    fx=dict(room=.96, wet=.34, damp=.55, tilt=-3),
)

W["garden"] = dict(
    tonic=44, mode="wholetone", tempo=88, fight=128, meter=3,
    motif=[(0, 1), (2, .5), (1, .5), (3, 1), (2, 2), (1, 1)],
    prog=["I+", "II+", "I+", "bVII+"], prog_fight=["I+", "II+", "#iv°", "II+", "I+", "bVII+", "bVI+", "II+"],
    prog_dark=["I+", "#IV+", "I+", "#IV+", "bVI+", "II+", "#IV+", "II+"], prog_calm=["Imaj7", "II", "I+", "II"],
    prog_camp=["Imaj7", "II", "IV", "II"], chord_bars=2,
    drone=None, pad="ViolinEnsSusVib-Quiet", pad2="FluteSusNV", bass="ContrabassPizz",
    lead="Glockenspiel", lead_range=[72, 91], lead_fight="BassoonSus", lead_fight_range=[43, 64],
    lead_event="FluteSusNV", lead_merchant="UprightPiano", lead_shrine="Glockenspiel", lead_camp="Harp",
    arp="Harp", arp_range=[60, 84], detune_lead=22, waltz=True,
    ost=P("ost", "CelloEnsPizz", pattern=[(0, 0, .5, 15), (1, 2, .5, 0), (1.5, 3, .5, 0), (2, 2, .5, 5)],
           range=[44, 62], sustain=False, release=.4),
    merchant_ost=P("ost", "UprightPiano", pattern=[(0, 0, .5, 5), (1, 4, .5, 0), (2, 4, .5, 0)], range=[48, 67],
                   sustain=False, release=.5),
    perc_fight=[perc(TRI, [(0, 5), (2, -5)], release=2, vel=[35, 60]),
                perc(BD, [(0, 15)], vel=[60, 100]), perc(TAMB, [(1, 0), (2, -5)], vel=[35, 65], min=.75),
                timp([(0, 0, 1, 10), (2, 7, .5, 0)], min=.8)],
    perc_map=[perc(TRI, [(0, 0)], every=2, release=3, vel=[25, 40])],
    perc_merchant=[perc(TRI, [(0, 0)], release=2, vel=[25, 40])],
    colors=[P("color", GM, note=VIBRA, when="phrase", dur=2, sustain=False, release=2, vel=[30, 50],
              roles="map event merchant combat"),
            P("color", "Glockenspiel", when="section", notes=["chord"], range=[79, 96], dur=3, spread=.33,
              sustain=False, release=3, vel=[30, 50], detune=-35, roles="map event combat elite boss")],
    heavy=[P("bass", "TubaSus", style="hold", range=[29, 45], vel=[65, 100]),
           P("pad", "FHornSus", range=[50, 67], voices=3, min=.85, vel=[55, 90])],
    fx=dict(room=.82, wet=.27, damp=.4, tilt=-1),
)


# ------------------------------------------------------------------------------------------------- roles
ROLES = {   # tempo factor of the world's map or fight tempo, target length (s), form [(bars share, intensity, lead)]
    "map": ("tempo", 1.0, 76, [(.25, .3, False), (.25, .45, True), (.25, .5, True), (.25, .3, False)]),
    "combat": ("fight", 1.0, 70, [(.25, .62, False), (.25, .78, True), (.25, .9, True), (.25, .7, True)]),
    "elite": ("fight", 1.06, 66, [(.25, .76, False), (.25, .9, True), (.25, 1.0, True), (.25, .86, True)]),
    "boss": ("fight", .94, 80, [(.2, .72, False), (.3, .9, True), (.3, 1.0, True), (.2, .85, True)]),
    "event": ("tempo", .85, 58, [(.33, .2, False), (.34, .32, True), (.33, .26, True)]),
    "merchant": ("tempo", 1.06, 56, [(.33, .4, True), (.34, .5, True), (.33, .42, False)]),
    "shrine": ("tempo", .72, 64, [(.33, .3, False), (.34, .42, True), (.33, .36, True)]),
    "camp": ("tempo", .8, 64, [(.33, .25, False), (.34, .36, True), (.33, .3, True)]),
}


def form(w, role, tempo, target, shares):
    """Sections in whole bars (even counts where there is room), summing to about the target length."""
    bar_s = w["meter"] * 60.0 / tempo
    total = max(2 * len(shares), int(round(target / bar_s / 2.0)) * 2)
    raw = [sh * total for sh, _, _ in shares]
    bars = [max(2, int(r // 2) * 2) for r in raw]
    i = 0
    while sum(bars) < total:
        bars[i % len(bars)] += 2 if total - sum(bars) >= 2 else 1
        i += 1
    while sum(bars) > total and max(bars) > 2:
        bars[bars.index(max(bars))] -= 2
    return [{"bars": n, "int": it, "lead": lead} for n, (sh, it, lead) in zip(bars, shares)]


def roles_ok(c, role):
    r = c.get("roles")
    return r is None or role in r.split()


def build(wk, role):
    w = W[wk]
    tkey, tf, target, shares = ROLES[role]
    tempo = round(w[tkey] * tf)
    secs = form(w, role, tempo, target, shares)
    prog = {"map": w["prog"], "merchant": w["prog"], "combat": w["prog_fight"], "elite": w["prog_dark"],
            "boss": w["prog_dark"], "event": w["prog_calm"], "shrine": w["prog_calm"], "camp": w["prog_camp"]}[role]
    cb = w.get("chord_bars", 1)
    if role in ("combat", "elite", "boss") and w["meter"] <= 4 and cb == 2:
        cb = 1
    motif = w["motif"]
    parts = {}
    meter = w["meter"]
    calm = role in ("event", "shrine", "camp")
    dr = w.get("drone_range", [33, 50])

    # the bed
    if w.get("drone") and role in ("map", "event", "shrine", "boss", "elite", "camp"):
        parts["drone"] = P("drone", w["drone"], range=dr, attack=2.0, release=2.0, vel=[45, 75],
                           level=-2 if calm else 0)
    pad_v = w.get("pad_voicing")
    parts["pad"] = P("pad", w["pad"], range=[50, 69] if role != "camp" else [48, 67], voices=3, attack=1.0,
                     release=1.5, vel=[40, 75], voicing=pad_v, style="swell" if role == "event" else "hold",
                     min=0 if role not in ("combat",) else .75, level=-1 if role in ("combat", "elite") else 0)
    if w.get("pad2") and role not in ("merchant",):
        parts["pad2"] = P("pad", w["pad2"], range=[55, 74], voices=2, attack=1.2, release=1.5, vel=[35, 65],
                          min=.4 if role in ("map", "event", "camp", "shrine") else .85, level=-4, pan=-.3)
    if w.get("hpf_strings"):
        for k in ("pad", "pad2", "drone"):
            if k in parts:
                parts[k]["chain"] = [{"fx": "hpf", "hz": 900}]

    # bass
    if role in ("map", "shrine", "event", "camp"):
        parts["bass"] = P("bass", w["bass"] if "Pizz" not in w["bass"] else "ContrabassSusNV", style="hold",
                          range=[31, 48], attack=.6, release=1.2, vel=[40, 70], min=.3 if role != "shrine" else 0)
    elif role == "merchant":
        parts["bass"] = P("bass", "ContrabassPizz", style="walk", range=[33, 50], sustain=False, release=.6,
                          vel=[50, 80])
    else:
        parts["bass"] = P("bass", w["bass"] if "Spic" in w["bass"] else "ContrabassSpic", style="pattern",
                          pattern=[(0, 0, .8, 12), (meter / 2, 0, .8, 0), (meter - .5, 0, .4, 0)], range=[31, 47],
                          sustain=False, release=.25, vel=[60, 100])

    # motion
    if role in ("combat", "elite", "boss"):
        parts["ost"] = copy.deepcopy(w["ost"])
        parts["ost"]["vel"] = [60, 105]
        if role == "boss":
            parts["ost"]["min"] = .8
    elif role == "merchant":
        parts["ost"] = copy.deepcopy(w["merchant_ost"])
        parts["ost"]["vel"] = [45, 80]
    if w.get("arp") and role in ("map", "camp", "event", "shrine"):
        ar = w.get("arp_range", [55, 79])
        parts["arp"] = P("arp", w["arp"] if role != "camp" else "Harp", range=ar, rate=1.0 if meter in (3, 5, 7)
                         else .5, shape="broken" if role != "shrine" else "up", sustain=False,
                         release=1.5, vel=[30, 60], min=.3 if role != "event" else .3, skip=.25 if role == "event" else 0)
    if role == "camp" and "arp" not in parts:
        parts["arp"] = P("arp", "Harp", range=[52, 76], rate=1.0, shape="updown", sustain=False, release=2.0,
                         vel=[30, 55])

    # the tune
    lead_inst = {"map": w["lead"], "combat": w["lead_fight"], "elite": w["lead_fight"], "boss": w["lead_fight"],
                 "event": w["lead_event"], "merchant": w["lead_merchant"], "shrine": w["lead_shrine"],
                 "camp": w["lead_camp"]}[role]
    lr = w["lead_range"] if role not in ("combat", "elite", "boss") else w["lead_fight_range"]
    if role == "elite":
        lr = [lr[0] - 5, lr[1] - 5]
    if role == "camp":
        lr = [lr[0] - 7, lr[1] - 7]
    lm = motif
    if role in ("shrine", "event", "camp"):
        lm = with_dur(motif, 2 if meter <= 4 else 1)
    plucked = any(x in lead_inst for x in ("Stac", "Glock", "Xylo", "Marimba", "Harp", "Piano", "Pizz"))
    parts["lead"] = P("lead", lead_inst, range=lr, motif=lm, attack=.12 if not plucked else None, release=.7,
                      sustain=not plucked, vel=[55, 95], sparse=w.get("sparse", .35 if role in ("event", "map") else 0),
                      legato=.6 if plucked else .98, invert=role in ("elite", "boss"))
    if w.get("detune_lead"):
        parts["lead2"] = P("lead", lead_inst, double="lead", sustain=not plucked, release=.7, softer=10,
                           detune=w["detune_lead"], level=-5, pan=.4)
    if role in ("elite", "boss"):
        parts["counter"] = P("counter", w["lead_fight"], range=[lr[0] - 12, lr[1] - 12], steps=-2, vel=[55, 95],
                             attack=.1, release=.6, level=-2, pan=.25)
    if role == "boss" and w.get("pad2"):
        parts["pad2"]["min"] = .85

    # drums and colours
    if role in ("combat", "elite", "boss"):
        for i, pc in enumerate(w["perc_fight"]):
            q = copy.deepcopy(pc)
            if role in ("elite", "boss"):
                lo, hi = q.get("vel", [50, 100])
                q["vel"] = [min(127, lo + 8), min(127, hi + 10)]
            parts["perc%d" % i] = q
        if role in ("elite", "boss"):
            for i, h in enumerate(w["heavy"]):
                parts["heavy%d" % i] = copy.deepcopy(h)
            if role == "boss":
                parts["gong"] = gong(min=.7)
                parts["swell"] = swell(min=.7, beats=min(4, meter), dur=min(4, meter))
    elif role == "map":
        for i, pc in enumerate(w.get("perc_map", [])):
            parts["perc%d" % i] = dict(copy.deepcopy(pc), level=pc.get("level", 0) - 5)   # a light touch on the road
    elif role == "merchant":
        for i, pc in enumerate(w.get("perc_merchant", [])):
            parts["perc%d" % i] = dict(copy.deepcopy(pc), level=pc.get("level", 0) - 4)
    for i, c in enumerate(w["colors"]):
        if roles_ok(c, role):
            q = copy.deepcopy(c)
            q.pop("roles", None)
            parts["color%d" % i] = q
    fx = dict(w["fx"])
    if role in ("shrine",):
        fx["wet"] = fx.get("wet", .22) + .06
    lufs = w.get("lufs", -18)
    if role in ("event", "shrine", "camp"):
        lufs -= 2
    if role in ("boss",):
        lufs += 1
    return {"event": "", "tonic": w["tonic"], "mode": w["mode"], "tempo": tempo, "meter": meter, "motif": motif,
            "prog": prog, "chord_bars": cb, "sections": secs, "parts": {k: v for k, v in parts.items() if v["inst"]},
            "fx": fx, "lufs": lufs}


# ------------------------------------------------------------------------------------------------- rulers
SHAPES = [   # the three rulers of a world stand apart: their own key, lead, chords and shape of build
    dict(shift=-5, lead="lead_fight", prog="prog_dark", ints=[.72, .9, 1.0, .85]),   # a fourth below the elites
    dict(shift=5, lead="lead", prog="prog_fight", ints=[.85, .7, .95, 1.0]),
    dict(shift=-3, lead="lead_event", prog="prog", ints=[.6, .78, .9, 1.0]),
]


def ruler(wk, key, tempo=1.0, meter=None, motif=None, prog=None, add=None, drop=(), fx=None, lufs=None, form_=None,
          invert=None):
    S = build(wk, "boss")
    w = W[wk]
    idx = [k for k in RULER_ORDER if k[0] == wk].index((wk, key)) if (wk, key) in RULER_ORDER else 0
    sh = SHAPES[idx % 3]
    S["tonic"] += sh["shift"]
    S["prog"] = w[sh["prog"]]
    li = w[sh["lead"]]
    if li != S["parts"]["lead"]["inst"]:
        rng_ = w["lead_range"] if sh["lead"] != "lead_fight" else w["lead_fight_range"]
        plucked = any(x in li for x in ("Stac", "Glock", "Xylo", "Marimba", "Harp", "Piano", "Pizz"))
        S["parts"]["lead"].update(inst=li, range=rng_, sustain=not plucked, legato=.6 if plucked else .98,
                                  attack=None if plucked else .12)
        if "counter" in S["parts"]:
            S["parts"]["counter"]["inst"] = w["lead_fight"]
    S["tempo"] = round(S["tempo"] * tempo)
    if meter:
        S["meter"] = meter
        for p in S["parts"].values():   # patterns written for the world's meter are clipped or repeat
            pass
    if motif:
        S["motif"] = motif
        S["parts"]["lead"]["motif"] = motif
    if prog:
        S["prog"] = prog
    if invert is not None:
        S["parts"]["lead"]["invert"] = invert
    for d in drop:
        S["parts"].pop(d, None)
    for k, v in (add or {}).items():
        S["parts"][k] = v
    if fx:
        S["fx"].update(fx)
    if lufs is not None:
        S["lufs"] = lufs
    if form_:
        S["sections"] = form_
    else:
        shares = [(sh_, it, lead) for (sh_, _, lead), it in zip(ROLES["boss"][3], sh["ints"])]
        S["sections"] = form(dict(w, meter=S["meter"]), "boss", S["tempo"], 80, shares)
    return S


RULER_ORDER = []   # (world, ruler) in the order RULERS lists them, filled below


RULERS = {
    # the Drowned Kingdom
    "drowned_king": lambda: ruler("drowned", "drowned_king", tempo=.8, motif=[(0, 2), (2, 1), (4, 1), (3, 2)],
                                  add={"bells": P("color", "TubularBells", when="chord", notes=["root"], range=[60, 72],
                                                  dur=6, sustain=False, release=5, vel=[50, 80],
                                                  chain=[{"fx": "lpf", "hz": 2000}]),
                                       "march": perc(BD, [(0, 10), (3, 0)], vel=[60, 90], chain=[{"fx": "lpf", "hz": 500}])}),
    "bell_below": lambda: ruler("drowned", "bell_below", tempo=.75, prog=["i", "bII", "i", "bII", "bvii", "bII", "i", "V"],
                                add={"bells": P("color", "TubularBells", when="bars:1", notes=["tonic", "root"], spread=3,
                                                range=[60, 76], dur=6, sustain=False, release=6, vel=[60, 95]),
                                     "choir": P("pad", "TromboneSus", range=[46, 62], voices=3, vel=[50, 85], attack=1)},
                                drop=("ost",), fx={"lpf": 5000}),
    "mother_of_brine": lambda: ruler("drowned", "mother_of_brine", tempo=.7, meter=3,
                                     motif=[(4, 1), (3, .5), (2, .5), (0, 1)], prog=["i", "iv", "i", "V", "bVI", "iv", "bII", "V"],
                                     add={"lullaby": P("arp", "Harp", range=[58, 79], rate=1.0, shape="updown",
                                                       sustain=False, release=2, vel=[40, 70])},
                                     drop=("ost", "perc0")),
    # the Boiling Baths
    "simmering_matron": lambda: ruler("baths", "simmering_matron", tempo=.7,
                                      add={"simmer": P("pad", "ViolaEnsTrem", range=[55, 72], voices=3, vel=[40, 70])}),
    "best_families": lambda: ruler("baths", "best_families", tempo=.85, prog=["i", "iv", "V", "i", "bVI", "bII", "V7", "i"],
                                   motif=[(0, 1), (2, .5), (4, .5), (7, 1)],
                                   add={"fanfare": P("pad", "TrumpetSus", range=[58, 74], voices=2, style="pulse",
                                                     hits=[(0, 10)], dur=.6, vel=[60, 95])}),
    "great_copper": lambda: ruler("baths", "great_copper", tempo=1.1, meter=6,
                                  add={"piston": perc(BRAKE, [(0, 10), (1.5, 0), (3, 10), (4.5, 0)], vel=[55, 90]),
                                       "hiss": perc(TAMBROLL, [(0, 0)], every=2, dur=3, vel=[30, 55])}),
    # the Rotmire
    "mire_mother": lambda: ruler("mire", "mire_mother", tempo=.85,
                                 add={"coven": P("pad", "ClarinetSus", range=[50, 66], voices=3, vel=[45, 80], attack=.5),
                                      "chant": perc(QUINTO, [(0, 10), (1, 0), (2, 5), (3, 0), (4, 0)], vel=[45, 80])}),
    "stilt_hall": lambda: ruler("mire", "stilt_hall", tempo=.9, meter=7,
                                add={"wade": perc(TUMBAHIT, [(0, 15), (2, 5), (3.5, 0), (5, 10)], vel=[60, 95])}),
    "old_heron": lambda: ruler("mire", "old_heron", tempo=.6, motif=[(0, 2), (None, 1), (4, .5), (3, .5), (0, 1)],
                               drop=("ost",), add={"stalk": perc(LOGLO, [(0, 5), (2.5, 0)], vel=[40, 70])}),
    # the Storm Foundry
    "anvil_titan": lambda: ruler("foundry", "anvil_titan", tempo=.55, meter=4, motif=[(0, 2), (3, 1), (2, 1)],
                                 add={"blow": perc(ANVIL, [(0, 15)], vel=[80, 120]),
                                      "fall": perc(BD, [(0, 15), (2, 5)], vel=[80, 120])}),
    "crucible": lambda: ruler("foundry", "crucible", tempo=.8, prog=["i", "bII", "ii", "bIII", "III", "IV", "bv5", "V"],
                              add={"molten": P("pad", "TromboneSus", range=[45, 62], voices=3, vel=[55, 100], attack=1.5)}),
    "storm_catcher": lambda: ruler("foundry", "storm_catcher", tempo=1.1,
                                   add={"spark": P("arp", "Xylophone", range=[67, 91], rate=.25, shape="updown",
                                                   sustain=False, release=.4, vel=[50, 85]),
                                        "thunder": perc(SNROLL, [(0, 0)], every=2, dur=3, vel=[50, 85])}),
    # the Sulphur Pits
    "burning_lung": lambda: ruler("pits", "burning_lung", tempo=.8,
                                  add={"breath": P("pad", "CelloEnsTrem", range=[43, 60], voices=3, style="swell",
                                                   vel=[45, 95], attack=2.5)}),
    "owner": lambda: ruler("pits", "owner", tempo=.8, meter=3, motif=[(0, 1), (1, 1), (0, 1)],
                           add={"swing": perc(RATCHET_SLOW, [(0, 0)], every=2, dur=3, vel=[40, 70]),
                                "lamp": P("color", "TrumpetHarmonMuteSus", when="bars:2", notes=["root"], offset=12,
                                          range=[60, 76], dur=2, vel=[40, 65])}),
    "powder_mill": lambda: ruler("pits", "powder_mill", tempo=1.0,
                                 add={"stone": P("ost", "BassoonStac", pattern=[(i * .5, (0, 2, 4, 2, 0, 2, 4, 2)[i], .4, 5)
                                                                                for i in range(8)], range=[38, 58],
                                                 sustain=False, release=.2, vel=[55, 90])}),
    # the Stormwrack Coast
    "thunder_whale": lambda: ruler("coast", "thunder_whale", tempo=.6, motif=[(0, 3), (4, 2), (7, 4), (5, 3)],
                                   add={"song": P("lead", "TromboneSus", range=[40, 60], motif=[(0, 6), (4, 3), (2, 3)],
                                                  vel=[60, 95], attack=.5, level=-3)}),
    "last_prize": lambda: ruler("coast", "last_prize", tempo=1.0,
                                add={"broadside": perc(BD, [(0, 15), (.5, 10), (1, 5)], every=2, vel=[70, 115]),
                                     "rigging": perc(SN, [(i * .5, 0) for i in range(12)], vel=[35, 65])}),
    "wind_seller": lambda: ruler("coast", "wind_seller", tempo=1.05,
                                 add={"knots": P("arp", "FluteStac", range=[67, 88], rate=.5, shape="updown",
                                                 sustain=False, release=.3, vel=[45, 75]),
                                      "gust": swell(beats=3, dur=3, min=0)}),
    # the Sundered Rime
    "riven_jarl": lambda: ruler("rime", "riven_jarl", tempo=.9,
                                add={"war": perc(TUMBAHIT, [(0, 15), (.5, 0), (1, 10), (2, 15), (3, 5)], vel=[70, 110]),
                                     "horns": P("pad", "FHornSus", range=[50, 67], voices=2, voicing="fifths",
                                                vel=[60, 100], attack=.3)}),
    "sleeper_under_the_hold": lambda: ruler("rime", "sleeper_under_the_hold", tempo=.6, drop=("ost",),
                                            add={"breath": P("pad", "CelloEnsTrem", range=[40, 58], voices=2,
                                                             style="swell", voicing="fifths", vel=[40, 90], attack=3)}),
    "firstbreaker": lambda: ruler("rime", "firstbreaker", tempo=.75, meter=3, motif=[(0, 1.5), (4, 1.5), (7, 3)],
                                  add={"blows": perc(BD, [(0, 15)], vel=[85, 125]),
                                       "ice": P("color", "Glockenspiel", when="bars:1", notes=["chord"], range=[79, 96],
                                                dur=2, spread=.2, sustain=False, vel=[40, 70])}),
    # the Icebound Fleet
    "leviathan_ice": lambda: ruler("fleet", "leviathan_ice", tempo=.55, motif=[(0, 4), (1, 2), (0, 2)], drop=("ost",),
                                   add={"eye": P("pad", "TubaSus", range=[29, 45], voices=2, vel=[60, 100], attack=2),
                                        "crack": perc(BRAKE, [(0, 0)], every=2, vel=[50, 80])}),
    "the_broadside": lambda: ruler("fleet", "the_broadside", tempo=1.05,
                                   add={"cannon": perc(BD, [(0, 15), (.25, 5), (2, 15), (2.25, 5)], vel=[80, 120]),
                                        "guns": timp([(0, 0, .5, 15), (.5, 0, .5, 5), (2, 7, .5, 15)])}),
    "the_shrouds": lambda: ruler("fleet", "the_shrouds", tempo=.85, meter=6,
                                 add={"shanty": P("pad", "TromboneSus", range=[45, 62], voices=3, style="pulse",
                                                  hits=[(0, 10), (3, 0)], dur=1.5, vel=[55, 95])}),
    # the Hollow Barrow
    "barrow_king": lambda: ruler("barrow", "barrow_king", tempo=.75,
                                 add={"throne": P("pad", "OrganLoud", range=[45, 64], voices=3, vel=[50, 85]),
                                      "dirge": perc(BD, [(0, 10)], vel=[60, 95], chain=[{"fx": "lpf", "hz": 600}])}),
    "rat_king": lambda: ruler("barrow", "rat_king", tempo=1.25, meter=4,
                              add={"scurry": P("ost", "ViolinEnsSpic", pattern=[(i * .25, (0, 1, 0, -1)[i % 4], .2, 0)
                                                                                for i in range(16)], range=[62, 79],
                                               sustain=False, release=.1, vel=[40, 70]),
                                   "claws": perc(GUIRO, [(1, 0), (3, 0)], vel=[45, 75])}),
    "dead_cart": lambda: ruler("barrow", "dead_cart", tempo=.9,
                               add={"wheel": P("ost", "BassoonStac", pattern=[(0, 0, .8, 10), (1, 2, .8, 0), (2, 4, .8, 0)],
                                               range=[40, 58], sustain=False, release=.3, vel=[55, 90]),
                                    "creak": perc(RATCHET_SLOW, [(0, 0)], every=4, dur=6, vel=[40, 65])}),
    # the Stilled Spire
    "last_hour": lambda: ruler("spire", "last_hour", tempo=1.1,
                               add={"tick": perc(CLAVES, [(i * .25, 5 if i % 4 == 0 else -5) for i in range(16)],
                                                 vel=[45, 80]),
                                    "toll": P("color", "TubularBells", when="section", notes=["tonic"], range=[60, 72],
                                              dur=6, sustain=False, release=5, vel=[60, 95])}),
    "stilled_college": lambda: ruler("spire", "stilled_college", tempo=.7, prog=["I", "II", "#iv°", "II"],
                                     add={"chapter": P("pad", "OrganQuiet", range=[51, 70], voices=4, vel=[45, 80])}),
    "great_refractor": lambda: ruler("spire", "great_refractor", tempo=.6, motif=[(0, 8)], drop=("ost",),
                                     add={"beam": P("pad", "ViolinEnsSusVib", range=[74, 91], voices=1, style="swell",
                                                    vel=[40, 95], attack=3)}),
    # the White Silence
    "cold_star": lambda: ruler("silence", "cold_star", tempo=.9, motif=[(7, 2), (6, 2), (5, 2), (4, 2)],
                               add={"descent": P("pad", "ViolinEnsSusVib-Quiet", range=[70, 88], voices=3, vel=[40, 80],
                                                 attack=2)}),
    "unspoken_bear": lambda: ruler("silence", "unspoken_bear", tempo=.8, drop=("ost", "perc0"), lufs=-20,
                                   add={"heart": perc(BDRUB, [(0, 10), (.6, 0)], dur=2, vel=[55, 90])}),
    "hearth_grandmother": lambda: ruler("silence", "hearth_grandmother", tempo=.85, meter=3,
                                        motif=[(4, 1), (3, 1), (2, 1), (0, 3)],
                                        add={"cradle": P("arp", "Harp", range=[55, 76], rate=1.0, shape="updown",
                                                         sustain=False, release=2, vel=[35, 70])}),
    # the Venom Spires
    "hive_queen": lambda: ruler("hive", "hive_queen", tempo=.85,
                                add={"throb": P("pad", "CelloEnsTrem", range=[40, 58], voices=3, vel=[55, 100],
                                                chain=[{"fx": "hpf", "hz": 200}])}),
    "procession": lambda: ruler("hive", "procession", tempo=.6, meter=4, prog=["i", "bIII", "bv", "i"],
                                add={"hymn": P("pad", "OrganQuiet", range=[50, 70], voices=4, vel=[45, 80]),
                                     "step": perc(BD, [(0, 10), (2, 0)], vel=[55, 90])}),
    "cicada_under_the_road": lambda: ruler("hive", "cicada_under_the_road", tempo=1.0,
                                           add={"drone": P("pad", "ViolinEnsTrem", range=[79, 91], voices=2,
                                                           style="swell", vel=[40, 100], attack=3,
                                                           chain=[{"fx": "hpf", "hz": 3000}]),
                                                "heave": perc(RATCHET, [(0, 0)], vel=[50, 85])}),
    # the Torn Sky
    "shattered_god": lambda: ruler("sky", "shattered_god", tempo=.8, invert=True,
                                   add={"fragments": P("color", "OrganLoud", when="bars:2", notes=["chord"],
                                                       range=[60, 79], dur=3, vel=[55, 90])}),
    "wheel_of_thrones": lambda: ruler("sky", "wheel_of_thrones", tempo=1.0, meter=6,
                                      add={"wheel": P("arp", "Harp", range=[55, 84], rate=.5, shape="updown",
                                                      sustain=False, release=1, vel=[45, 85]),
                                           "spoke": P("ost", "TromboneStac", pattern=[(0, 0, .6, 10), (2, 4, .6, 0),
                                                                                       (4, 7, .6, 0)], range=[43, 62],
                                                      sustain=False, release=.3, vel=[60, 100])}),
    "fourfold_beast": lambda: ruler("sky", "fourfold_beast", tempo=.9,
                                    add={"east": P("counter", "TrumpetSus", range=[60, 79], steps=2, delay=1.0,
                                                   vel=[55, 95], pan=.6),
                                         "west": P("counter", "ClarinetSus", range=[55, 74], steps=-3, delay=2.0,
                                                   vel=[50, 90], pan=-.6),
                                         "north": P("counter", "ViolinEnsSusVib", range=[67, 86], steps=4, delay=3.0,
                                                    vel=[50, 90], pan=.2)}),
    # the Black Pyre
    "saint_unending": lambda: ruler("pyre", "saint_unending", tempo=.8,
                                    add={"prayer": P("lead", "SViolinVib", range=[64, 86],
                                                     motif=with_dur(W["pyre"]["motif"], 1), vel=[55, 95], level=-2,
                                                     attack=.2),
                                         "flame": P("pad", "ViolinEnsTrem", range=[67, 84], voices=3, vel=[40, 80])}),
    "iron_bull": lambda: ruler("pyre", "iron_bull", tempo=1.15,
                               add={"charge": perc(ANVIL, [(0, 15), (1.5, 5), (3, 10)], vel=[70, 110]),
                                    "hooves": perc(BD, [(0, 15), (.5, 5), (2, 15), (2.5, 5)], vel=[70, 110])}),
    "confessor": lambda: ruler("pyre", "confessor", tempo=.75, drop=("perc0", "ost"),
                               add={"litany": P("ost", "ViolaEnsSpic", pattern=[(i * .5, (0, 0, 1, 0)[i % 4], .3, 0)
                                                                                for i in range(8)], range=[52, 68],
                                                sustain=False, release=.15, vel=[35, 65])}),
    # the Blighted Garden
    "antlered_mother": lambda: ruler("garden", "antlered_mother", tempo=.65, meter=4, prog=["Imaj7", "II", "I+", "II+"],
                                     add={"grove": P("pad", "OrganQuiet", range=[52, 72], voices=4, vel=[45, 80]),
                                          "horn": P("lead", "FHornSus", range=[50, 69], motif=with_dur(W["garden"]["motif"], 2),
                                                    vel=[55, 90], level=-2)}),
    "lady_of_the_bower": lambda: ruler("garden", "lady_of_the_bower", tempo=.9,
                                       add={"court": P("ost", "ViolinEnsPizz", pattern=[(0, 0, .5, 10), (1, 4, .5, 0),
                                                                                         (2, 4, .5, 0)],
                                                       range=[60, 79], sustain=False, release=.3, vel=[45, 85],
                                                       detune=-25)}),
    "green_lion": lambda: ruler("garden", "green_lion", tempo=.75, meter=4,
                                add={"roar": P("pad", "TromboneSus", range=[40, 58], voices=3, style="swell",
                                               vel=[55, 110], attack=1),
                                     "paws": perc(BD, [(0, 15), (2.5, 5)], vel=[70, 110])}),
}



for _k, _f in RULERS.items():
    _src = _f.__code__.co_consts
    _wk = next(c for c in _src if isinstance(c, str) and c in W)
    RULER_ORDER.append((_wk, _k))


# ------------------------------------------------------------------------------------------------- the abbey and the rest
ABBEY = dict(tonic=50, mode="dorian")


def chamber(prog, tempo, meter, motif, parts, target=64, lufs=-20, fx=None, form_=None, mode="dorian", tonic=50,
            loop=True):
    bar_s = meter * 60.0 / tempo
    total = max(8, int(round(target / bar_s / 4.0)) * 4)
    secs = form_ or [{"bars": total // 4, "int": .3, "lead": False}, {"bars": total // 4, "int": .45, "lead": True},
                     {"bars": total // 4, "int": .5, "lead": True}, {"bars": total - 3 * (total // 4), "int": .35,
                                                                       "lead": True}]
    return {"event": "", "tonic": tonic, "mode": mode, "tempo": tempo, "meter": meter, "motif": motif, "prog": prog,
            "chord_bars": 1, "sections": secs, "parts": parts, "fx": fx or dict(room=.78, wet=.26, damp=.6, tilt=-3),
            "lufs": lufs, "loop": loop}


CHANT = [(4, 2), (5, 2), (4, 2), (2, 2)]   # the abbey's violin chant, as a motif


def hub():
    H = {}
    H["mus.abbey.smithy"] = chamber(["i", "bVII", "IV", "i"], 132, 6, [(0, 1), (2, 1), (4, 1), (3, 2), (2, 1)], {
        "pad": P("pad", "CelloEnsSusVib-Quiet", range=[45, 62], vel=[40, 65], attack=.6),
        "bass": P("bass", "ContrabassPizz", style="pattern", pattern=[(0, 0, 1, 10), (3, 7, 1, 0)], range=[33, 48],
                  sustain=False, release=.5, vel=[50, 75]),
        "lead": P("lead", "FHornSus", range=[50, 69], vel=[45, 75], attack=.15),
        "tap": perc(ANVIL, [(0, 0), (3, -10)], vel=[20, 40], release=1.5, level=-8)})
    H["mus.abbey.infirmarium"] = chamber(["I", "IV", "vi", "V"], 60, 4, [(2, 2), (1, 1), (0, 1)], {
        "pad": P("pad", "ViolaEnsSusVib-Quiet", range=[55, 69], vel=[35, 55], attack=1.2),
        "arp": P("arp", "Harp", range=[50, 74], rate=1.0, shape="updown", sustain=False, release=2, vel=[30, 50]),
        "lead": P("lead", "CelloEnsSusVib-Quiet", range=[48, 67], vel=[45, 70], attack=.3)}, mode="mixolydian")
    H["mus.abbey.almonry"] = chamber(["i", "IV", "i", "v"], 92, 4, [(0, .5), (2, .5), (4, 1), (3, 1), (1, 1)], {
        "bass": P("bass", "ContrabassPizz", style="walk", range=[33, 50], sustain=False, release=.5, vel=[45, 70]),
        "ost": P("ost", "ViolaEnsPizz", pattern=[(1, 2, .5, 0), (3, 4, .5, 0)], range=[55, 70], sustain=False,
                 release=.4, vel=[35, 55]),
        "lead": P("lead", "ClarinetSus", range=[55, 76], vel=[45, 75], attack=.1)})
    H["mus.abbey.cellarium"] = chamber(["i", "bVII", "i", "IV"], 108, 3, [(0, 1), (2, 1), (1, 1), (4, 2), (2, 1)], {
        "bass": P("bass", "ContrabassPizz", style="pattern", pattern=[(0, 0, 1, 10), (1, 7, .5, 0), (2, 7, .5, 0)],
                  range=[33, 48], sustain=False, release=.5, vel=[45, 70]),
        "ost": P("ost", "Marimba", pattern=[(1, 2, .5, 0), (2, 4, .5, 0)], range=[55, 72], sustain=False,
                 release=.5, vel=[30, 50]),
        "lead": P("lead", "BassoonSus", range=[43, 64], vel=[50, 80], attack=.08, legato=.85),
        "shaker": perc(TAMB, [(0, 0)], vel=[15, 30], level=-8)})
    H["mus.abbey.sacristy"] = chamber(["i", "bVII", "bVI", "bVII"], 56, 4, [(0, 2), (4, 2), (3, 1), (2, 3)], {
        "drone": P("drone", "OrganQuietPedal", range=[36, 50], vel=[40, 60], attack=2),
        "pad": P("pad", "OrganQuiet", range=[55, 72], vel=[35, 55], attack=1),
        "lead": P("lead", "ViolaEnsSusVib-Quiet", range=[52, 72], vel=[45, 70], attack=.4),
        "glint": P("color", "Glockenspiel", when="phrase", notes=["root"], offset=24, range=[79, 94], dur=3,
                   sustain=False, release=3, vel=[25, 40])}, mode="aeolian")
    H["mus.abbey.scriptorium"] = chamber(["i", "IV", "bIII", "IV"], 76, 4, [(4, 1), (2, .5), (3, .5), (4, 2)], {
        "arp": P("arp", "Harp", range=[52, 76], rate=.5, shape="broken", sustain=False, release=1.5, vel=[30, 50]),
        "pad": P("pad", "CelloEnsSusVib-Quiet", range=[45, 60], voices=2, vel=[30, 50], attack=1),
        "quill": P("ost", "ViolinEnsPizz", pattern=[(.5, 4, .3, 0), (2.5, 2, .3, 0)], range=[67, 80], sustain=False,
                   release=.2, vel=[20, 35]),
        "lead": P("lead", "FluteSusNV", range=[65, 84], vel=[40, 65], attack=.1)})
    H["mus.abbey.chapter"] = chamber(["i", "bVII", "IV", "i", "bVI", "bVII", "IV", "V"], 66, 4, CHANT, {
        "pad": P("pad", "FHornSus", range=[50, 67], voices=3, vel=[40, 70], attack=.6),
        "low": P("pad", "CelloEnsSusVib", range=[38, 55], voices=2, vel=[40, 65], attack=.8),
        "bass": P("bass", "ContrabassSusVB-Quiet", style="hold", range=[31, 45], vel=[40, 65]),
        "lead": P("lead", "TrumpetStraightMuteSus", range=[60, 76], vel=[40, 70], attack=.15),
        "drum": P("color", "Timpani", when="phrase", notes=["tonic"], range=[38, 50], dur=2, sustain=False,
                  vel=[35, 55])})
    H["mus.abbey.guesthouse"] = chamber(["i", "IV", "i", "bVII"], 84, 3, [(0, 1), (2, .5), (3, .5), (4, 1), (2, 2),
                                                                          (0, 1)], {
        "drone": P("drone", "CelloEnsSusVib-Quiet", range=[38, 50], vel=[35, 55], attack=1.5),
        "arp": P("arp", "Harp", range=[50, 72], rate=1.0, shape="updown", sustain=False, release=2, vel=[30, 50]),
        "lead": P("lead", "SViolinVib-Quiet", range=[62, 81], vel=[45, 75], attack=.15)})
    # the church of doors: the threshold to every world. The abbey's family (D, no bells), but suspended and
    # waiting: an organ pedal, a slow tremolo, harp figures, the chant on low clarinet, doors opening backward.
    H["mus.doors"] = chamber(["i", "bVI", "IVsus", "i", "bVII", "bVI", "iv", "Vsus"], 54, 4, CHANT, {
        "drone": P("drone", "OrganQuietPedal", range=[36, 50], vel=[40, 60], attack=2),
        "trem": P("pad", "ViolaEnsTrem", range=[55, 70], voices=3, vel=[25, 45], attack=2, level=-4),
        "arp": P("arp", "Harp", range=[55, 81], rate=1.0, shape="broken", sustain=False, release=2.5, vel=[25, 45],
                 skip=.3),
        "lead": P("lead", "ClarinetSus", range=[50, 69], vel=[40, 65], attack=.3, sparse=.3),
        "swell": P("color", "Glockenspiel", when="phrase", notes=["root"], offset=24, range=[79, 94], dur=4,
                   sustain=False, release=3, vel=[30, 50], reverse=True),
        "bow": P("color", GM, note=BOWCYM, when="section", dur=10, sustain=False, release=5, vel=[30, 45])},
        mode="aeolian", target=72, lufs=-20, fx=dict(room=.93, wet=.32, damp=.45, tilt=-3))
    # the crypt beneath the church (Cole, 2026-12-03): the guided first fights, under the abbey. The abbey's family
    # (D, the chant) taken underground: dark, close and moving, but not dread; a first fight, not a ruler. Low
    # pizzicato and a soft spiccato pulse, the church's organ pedal heard through the floor, the chant on low clarinet
    # answered by a muted horn, a tolling harp low in the room, a soft heartbeat drum.
    H["mus.combat.crypt"] = chamber(["i", "bVII", "bVI", "bVII", "i", "iv", "bVI", "V"], 92, 4, CHANT, {
        "drone": P("drone", "OrganQuietPedal", range=[36, 50], vel=[35, 55], attack=2, chain=[{"fx": "lpf", "hz": 900}]),
        "pad": P("pad", "CelloEnsSusVib-Quiet", range=[45, 62], voices=3, vel=[35, 60], attack=1, min=.4),
        "bass": P("bass", "ContrabassPizz", style="pattern", pattern=[(0, 0, 1, 10), (1.5, 0, .5, 0), (2, 7, 1, 0)],
                  range=[31, 46], sustain=False, release=.5, vel=[55, 85]),
        "ost": P("ost", "ViolaEnsSpic", pattern=[(i * .5, (0, 2, 4, 2, 0, 2, 3, 2)[i], .35, 8 if i == 0 else 0)
                                                 for i in range(8)], range=[50, 67], sustain=False, release=.15,
                 vel=[40, 70], min=.45),
        "lead": P("lead", "ClarinetSus", range=[50, 69], vel=[45, 75], attack=.15),
        "counter": P("counter", "FHornMute", range=[45, 62], steps=-2, vel=[40, 65], min=.75, level=-3, pan=.25),
        "toll": P("color", "Harp", when="phrase", notes=["tonic"], range=[38, 50], dur=3, sustain=False, release=3,
                  vel=[45, 65]),
        "drum": perc(BD, [(0, 10), (.75, -15)], vel=[35, 60], level=-6, min=.5)},
        mode="aeolian", target=70, lufs=-19, fx=dict(room=.55, wet=.24, damp=.72, tilt=-4),
        form_=[{"bars": 4, "int": .55, "lead": False}, {"bars": 8, "int": .72, "lead": True},
               {"bars": 8, "int": .85, "lead": True}, {"bars": 4, "int": .65, "lead": True}])
    return H


def generic():
    G = {}
    # the generic fallbacks sit on neutral ground: G aeolian for the road, E for the fights (the combat theme's key)
    G["mus.event"] = chamber(["i", "bVI", "i", "bII"], 60, 4, [(0, 2), (4, 1), (3, 1), (1, 4)], {
        "drone": P("drone", "ContrabassSusNV", range=[31, 45], vel=[35, 55], attack=2),
        "pad": P("pad", "ViolinEnsSusVib-Quiet", range=[62, 79], voices=3, style="swell", vel=[30, 55], attack=1.5),
        "lead": P("lead", "OboeSusNV", range=[62, 79], vel=[40, 65], attack=.2, sparse=.4),
        "bow": P("color", GM, note=BOWCYM, when="section", dur=10, sustain=False, release=4, vel=[30, 45])},
        mode="aeolian", tonic=43, target=58)
    G["mus.merchant"] = chamber(["i", "iv", "bVII", "bIII", "bVI", "iv", "V", "V"], 100, 4,
                                [(0, .5), (2, .5), (4, .5), (3, .5), (2, 1), (1, 1)], {
        "bass": P("bass", "ContrabassPizz", style="walk", range=[33, 50], sustain=False, release=.5, vel=[45, 75]),
        "ost": P("ost", "ClarinetStac", pattern=[(1, 2, .4, 0), (3, 4, .4, 0)], range=[55, 72], sustain=False,
                 release=.3, vel=[35, 60]),
        "lead": P("lead", "OboeStac", range=[62, 81], vel=[45, 75], sustain=False, legato=.6),
        "tick": perc(CLAVES, [(0, 0), (2, -5)], vel=[20, 35], level=-6)}, mode="aeolian", tonic=43, target=56)
    G["mus.shrine"] = chamber(["i", "bVII", "bVI", "bVII"], 50, 4, [(0, 2), (2, 2), (4, 4)], {
        "drone": P("drone", "OrganQuietPedal", range=[36, 50], vel=[40, 60], attack=2),
        "pad": P("pad", "OrganQuiet", range=[55, 72], voices=4, vel=[35, 60], attack=1),
        "lead": P("lead", "FHornMute", range=[50, 69], vel=[40, 65], attack=.3)}, mode="aeolian", tonic=43, target=64)
    G["mus.camp"] = chamber(["bIII", "bVII", "IV", "i"], 66, 3, [(0, 1), (2, 1), (4, 1), (2, 3)], {
        "pad": P("pad", "CelloEnsSusVib-Quiet", range=[45, 62], vel=[30, 50], attack=1),
        "arp": P("arp", "Harp", range=[50, 74], rate=1.0, shape="updown", sustain=False, release=2, vel=[30, 50]),
        "lead": P("lead", "FluteSusNV", range=[62, 81], vel=[35, 60], attack=.15)}, mode="dorian", tonic=43, target=64)
    # generic elite and rulers: the combat theme's E minor with its phrygian F, heavier and broader
    el = chamber(["i", "bII", "i", "bVI", "iv", "bII", "V", "V"], 92, 4, [(0, 1), (1, 1), (0, .5), (-1, .5), (-2, 1)], {
        "bass": P("bass", "ContrabassSpic", style="pattern", pattern=[(0, 0, .8, 12), (2, 0, .8, 0), (3.5, 0, .4, 0)],
                  range=[31, 47], sustain=False, release=.25, vel=[65, 100]),
        "ost": P("ost", "CelloEnsSpic", pattern=[(i * .5, (0, 0, 0, 2, 0, 0, 1, 0)[i], .4, 10 if i == 0 else 0)
                                                 for i in range(8)], range=[40, 58], sustain=False, release=.15,
                 vel=[65, 100]),
        "lead": P("lead", "TromboneSus", range=[40, 60], vel=[65, 100], attack=.08, invert=True),
        "counter": P("counter", "FHornSus", range=[50, 67], steps=2, vel=[55, 90]),
        "tuba": P("bass", "TubaSus", style="hold", range=[28, 43], vel=[65, 100]),
        "drum": perc(BD, [(0, 15), (1.5, 0), (2, 10)], vel=[70, 110]),
        "timp": timp([(0, 0, 1, 12), (3, 0, .5, 0), (3.5, 7, .5, 5)]),
        "swell": swell(beats=4, dur=4)}, mode="phrygian", tonic=40, target=66, lufs=-18,
        form_=[{"bars": 4, "int": .75, "lead": False}, {"bars": 8, "int": .9, "lead": True},
               {"bars": 8, "int": 1.0, "lead": True}, {"bars": 4, "int": .85, "lead": True}],
        fx=dict(room=.75, wet=.22, damp=.6, tilt=-5))
    G["mus.elite"] = el
    bo = copy.deepcopy(el)
    bo["tempo"] = 76
    bo["prog"] = ["i", "bII", "bvii", "i", "bVI", "bII", "V", "bII"]
    bo["parts"]["organ"] = P("pad", "OrganLoud", range=[48, 70], voices=4, vel=[55, 85], min=.85)
    bo["parts"]["gong"] = gong()
    bo["parts"]["choir"] = P("pad", "FHornSus", range=[52, 69], voices=3, vel=[55, 95], min=.85)
    bo["sections"] = [{"bars": 4, "int": .72, "lead": False}, {"bars": 8, "int": .9, "lead": True},
                      {"bars": 8, "int": 1.0, "lead": True}, {"bars": 4, "int": .85, "lead": True}]
    bo["lufs"] = -17
    G["mus.boss"] = bo
    # title: the abbey chant made grand
    G["mus.title"] = chamber(["i", "bVII", "IV", "i", "bVI", "bVII", "IV", "V"], 66, 4, CHANT, {
        "drone": P("drone", "OrganLoudPedal", range=[36, 50], vel=[45, 75], attack=2),
        "pad": P("pad", "CelloEnsSusVib", range=[45, 64], voices=3, vel=[45, 85], attack=.8),
        "pad2": P("pad", "ViolinEnsSusVib", range=[62, 79], voices=3, vel=[40, 80], min=.6, attack=1),
        "brass": P("pad", "FHornSus", range=[50, 67], voices=3, vel=[45, 90], min=.75, attack=.6),
        "bass": P("bass", "ContrabassSusVB", style="hold", range=[31, 45], vel=[45, 80]),
        "lead": P("lead", "SViolinVib", range=[62, 84], vel=[50, 90], attack=.2),
        "counter": P("counter", "FHornSus", range=[50, 69], steps=-2, vel=[45, 80], min=.75, delay=2.0),
        "arp": P("arp", "Harp", range=[55, 79], rate=1.0, shape="updown", sustain=False, release=2, vel=[30, 60]),
        "timp": P("color", "TimpaniRolls", when="section", notes=["tonic"], range=[38, 50], dur=4, attack=1,
                  vel=[40, 80], min=.6),
        "swell": swell(beats=4, dur=4, min=.6)}, target=96, lufs=-17,
        form_=[{"bars": 6, "int": .35, "lead": False}, {"bars": 8, "int": .55, "lead": True},
               {"bars": 8, "int": .85, "lead": True}, {"bars": 6, "int": .6, "lead": True}],
        fx=dict(room=.9, wet=.3, damp=.5, tilt=-2))
    # victory and defeat: short cues that end
    G["mus.victory"] = chamber(["i", "bVII", "IV", "I"], 72, 4, [(0, 1), (2, 1), (4, 2)], {
        "brass": P("pad", "FHornSus", range=[50, 69], voices=3, vel=[60, 95], attack=.3),
        "pad": P("pad", "ViolinEnsSusVib", range=[62, 79], voices=3, vel=[50, 85], attack=.6),
        "bass": P("bass", "ContrabassSusVB", style="hold", range=[31, 45], vel=[55, 85]),
        "lead": P("lead", "TrumpetSus", range=[60, 79], vel=[60, 95], attack=.1),
        "timp": P("color", "TimpaniRolls", when="end", notes=["tonic"], range=[38, 50], dur=3, vel=[50, 85]),
        "cym": P("color", GM, note=CRASH, when="section", min=.85, dur=6, sustain=False, release=5, vel=[60, 90])},
        lufs=-17, loop=False,
        form_=[{"bars": 4, "int": .7, "lead": True, "prog": ["i", "bVII", "IV", "V"]},
               {"bars": 2, "int": .9, "lead": True, "prog": ["I", "I"]}])
    G["mus.defeat"] = chamber(["i", "bVI", "iv", "bII"], 52, 4, [(4, 2), (5, 2), (4, 2), (2, 2)], {
        "pad": P("pad", "CelloEnsSusVib-Quiet", range=[40, 57], voices=3, vel=[35, 60], attack=1),
        "bass": P("bass", "ContrabassSusNV", style="hold", range=[28, 42], vel=[35, 60]),
        "lead": P("lead", "SViolinVib-Quiet", range=[60, 79], vel=[35, 60], attack=.3),
        "end": P("color", GM, note=BOWCYM, when="section", dur=10, sustain=False, release=5, vel=[30, 45])},
        lufs=-21, loop=False, form_=[{"bars": 4, "int": .35, "lead": True}])
    return G


def specs():
    out = {}
    for wk in W:
        for role in ROLES:
            ev = "mus.%s.%s" % ({"boss": "boss"}.get(role, role), wk)
            S = build(wk, role)
            S["event"] = ev
            out[ev] = S
    for key, f in RULERS.items():
        S = f()
        S["event"] = "mus.ruler." + key
        out[S["event"]] = S
    for k, S in list(hub().items()) + list(generic().items()):
        S["event"] = k
        out[k] = S
    return out


# ------------------------------------------------------------------------------------------------- review notes
VIBE = {
    "drowned": "mournful, liturgical, submerged; bells heard through water",
    "baths": "decayed elegance, a ballroom gone to steam; warped waltz",
    "mire": "folk horror in a poison fen; limping 5/4, hand drums, low reeds",
    "foundry": "relentless forge in a thunderhead; 7/8, anvils, low brass",
    "pits": "oppressive brimstone trudge; sickly muted trumpets, picks",
    "coast": "storm and wreckers; rolling 6/8 shanty darkness, a lone piccolo",
    "rime": "half frozen, half burning; Norse fifths, ice above and war drums below",
    "fleet": "a naval march frozen in time; snare, distant muted trumpet, creaking",
    "barrow": "medieval dirge in open fifths; slow 3/4, funeral drum, viola lament",
    "spire": "time stopped; ticking clocks, lydian, reversed swells",
    "silence": "the quietest place; long silences, bowed cymbal, far-apart notes",
    "hive": "insectile and skittering; octatonic 5/8 swarms, buzzing strings",
    "sky": "vast and terrible; full brass, loud organ, chromatic-mediant chords",
    "pyre": "sacred horror; loud organ, cathedral bells, brass chorale",
    "garden": "a music box that learned to think; whole-tone waltz, detuned glockenspiel",
}
ROLE_NOTE = {"map": "the road", "combat": "ordinary fights", "elite": "elite fights", "boss": "its rulers (fallback)",
             "event": "an event", "merchant": "the merchant", "shrine": "a shrine", "camp": "a camp"}
NAMES = ["C", "D-flat", "D", "E-flat", "E", "F", "F-sharp", "G", "A-flat", "A", "B-flat", "B"]


def plain(inst):
    """VSCO instrument file name to plain words."""
    table = [("SViolin", "solo violin"), ("ViolinEns", "violins"), ("ViolaEns", "violas"), ("CelloEns", "cellos"),
             ("Contrabass", "double basses"), ("FHorn", "horn"), ("TrumpetHarmonMute", "harmon-muted trumpet"),
             ("TrumpetStraightMute", "muted trumpet"), ("Trumpet", "trumpet"), ("Trombone", "trombones"),
             ("Tuba", "tuba"), ("Flute", "flute"), ("Piccolo", "piccolo"), ("Oboe", "oboe"),
             ("Clarinet", "clarinet"), ("Bassoon", "bassoon"), ("OrganLoud", "full organ"), ("OrganQuiet", "quiet organ"),
             ("Harp", "harp"), ("Glockenspiel", "glockenspiel"), ("Xylophone", "xylophone"), ("Marimba", "marimba"),
             ("UprightPiano", "piano"), ("TubularBells", "tubular bells"), ("Timpani", "timpani")]
    for k, v in table:
        if inst.startswith(k):
            if inst.startswith("FHornMute"):
                return "muted horn"
            if "Pizz" in inst:
                return v + " (plucked)"
            if "Stac" in inst or "Spic" in inst:
                return v + " (short notes)"
            if "Trem" in inst:
                return v + " (tremolo)"
            return v
    return inst


def note_for(ev, S, ruler_names=None):
    parts = ev.split(".")
    key = "%s %s" % (NAMES[S["tonic"] % 12], {"phrygdom": "phrygian dominant", "harmonic": "harmonic minor",
                                               "lydaug": "lydian augmented", "wholetone": "whole-tone"}.get(S["mode"], S["mode"]))
    lead = plain(S["parts"].get("lead", {}).get("inst", ""))
    head = "%s, %d bpm, %d beats a bar; tune on %s." % (key, S["tempo"], S["meter"], lead)
    if len(parts) == 3 and parts[1] in ROLE_NOTE:
        return "%s: %s. %s" % (ROLE_NOTE[parts[1]].capitalize(), VIBE[parts[2]], head)
    if parts[1] == "ruler" and ruler_names:
        return "%s. %s" % (ruler_names.get(parts[2], parts[2]), head)
    return head
