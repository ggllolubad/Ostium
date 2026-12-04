"""Writes the recipes for every spell sound (Cole, 2026-12-03: "i dont think we did any spells"): the cast (a charge
that swells into the release), the element landing on a target, the course stacks being applied, every
Conjunction (two elements meeting), the projectile in flight, Ward, healing and a fizzle.

Each element has a character, carried through its cast, hit and mark, so a player can tell them apart blind:
  fire       roaring whoosh, crackle, a warm thump          frost   glass shards, ice cracking, a cold ring
  lightning  arc and buzz, a dry electric crack             water   bubbles, a deep submerging splash
  toxin      wet splat, gurgle, a hiss                      void    a reversed dark swell, a braam, a sucking drop
Conjunctions stack both elements' hits over a heavier impact, so each pair is its two parts plus weight.

python3 tools/audio/spells.py   (writes recipes/*.json; then render.py renders them)
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
G = "Sonniss GDC 2026/"
SRC = {
    "fire_whoosh": "Epic Stock Media - Elemental Mutation Whooshes and Impacts/FIREWhsh_Whoosh Fire Deep Growl Monster Saturated Crisp 03_ESM_EMWI.wav",
    "cauldron": "344 Audio - Haunting Ambiences Vol. 5/FIRECrkl_Fire Crackling, Popping, Witch's Cauldron_344 Audio_Haunting Ambiences Vol 5.wav",
    "campfire": "Ivo Vicic - Campfire - Bonfire FX/24 Campfire, Dropping Fresh Pine Branches in Fire, Crackling, Sizzling Strong, Close 02.wav",
    "glass": "Epic Stock Media - Elemental Mutation Whooshes and Impacts/GLASMvmt_Whoosh Glass Crystal Fragments Sharp Shards Dry 05_ESM_EMWI.wav",
    "ice_crush": "Alexander Kopeikin - 100 kHz Designed Ice/ice, block of ice crushed, heavy-015.wav",
    "ice_snap": "Alexander Kopeikin - 100 kHz Designed Ice/ice, crack, ice block snapping-001.wav",
    "ice_fissure": "Alexander Kopeikin - 100 kHz Designed Ice/ice, surface cracking, fissure, fast, hard-003.wav",
    "arc_up": "InMotionAudio - Arc/ELECArc_ArcPowerUpDesign04_InMotionAudio_Arc.wav",
    "arc": "InMotionAudio - Arc/ELECArc_ArcDesign15_InMotionAudio_Arc.wav",
    "buzz": "InMotionAudio - Arc/ELECBuzz_Buzz27_InMotionAudio_Arc.wav",
    "elec_hit": "Epic Stock Media - Elemental Mutation Whooshes and Impacts/ELECMisc_Impact Electric Tonal Deep Movement Motion Hiss Glitch 01_ESM_EMWI.wav",
    "thunder": "Epic Stock Media - Public Spaces - Storms Lakes Parks and Rural Nature Exteriors/STORM_Texas Rain Thunder Initial Crash Boom Storm 01 Clap Lightning_ESM_CPS.wav",
    "water_hit": "Epic Stock Media - Elemental Mutation Whooshes and Impacts/WATRImpt_Impact Water Deep Submerge Bubble Drown Ship Hit 05_ESM_EMWI.wav",
    "bubble": "344 Audio - Elemental Palette Designed Vol. 1/WATRMisc_Water, Liquid Impact, Bubble, Sci Fi, Hit 04_344 Audio_Elemental Palette Designed Vol 1.wav",
    "gurgle": "SoundBits - Vox Bestiae - Source Elements/CREAAqua_Aquatic Creature Gurgling 2_SNDBTS_VB-SE.wav",
    "splat": "Epic Stock Media - Halloween Game - Haunted House and Horror Audio Scare Kit/GORESplt_Gore Designed Transient Heavy Impact Smash 01_ESM_HALG.wav",
    "insect": "SoundBits - Vox Bestiae - Source Elements/CREAInsc_Insectoid Creature Tremble Attack Long 1_SNDBTS_VB-SE.wav",
    "spellbound": "Alexander Kopeikin - Emotion and Magic/magic, drone, tension, spellbound, evanescence-002.wav",
    "braam": "Cinematic Sound Design - Ultra Transitions & Impacts/Transition Braam Slow Dark Creepy.wav",
    "noisebox": "InMotionAudio - Sinister Textures 4/DSGNErie_NoiseBoxHit_36_InMotionAudio_SinisterTextures4.wav",
    "ethereal": "SoundBits - Vox Bestiae - Source Elements/CREAEthr_Ethereal Entity Grim Pain Long 4_SNDBTS_VB-SE.wav",
    "whistle": "InMotionAudio - The Death Whistle/CREAEthr_Aztec Death Whistle Distortion_02_IMA_Death Whistle Samples.wav",
    "astonish": "Alexander Kopeikin - Emotion and Magic/magic, energy flow, astonishment-001.wav",
    "onslaught": "Alexander Kopeikin - Emotion and Magic/magic, action gesture, evil presence, onslaught-004.wav",
    "light_spell": "Epic Stock Media - Fantasy Game 2 - Sound Kit for Enchanted Realms/MAGAngl_Magic Light Spell Enchantment Potion Effect Tonal Bright 03_ESM_FG2.wav",
    "creation": "CB_Sounddesign - Applicable Sounds - Organic UI and Building Games SFX/GAMEMisc_Magic Creation 23_CB Sounddesign_APPlicable Sounds.wav",
    "kalimba": "CB_Sounddesign - Applicable Sounds - Organic UI and Building Games SFX/UIMisc_Kalimba 3 Up_CB Sounddesign_APPlicable Sounds.wav",
    "chord_hit": "Cinematic Sound Design - Ultra Transitions & Impacts/Impact Hit Rapid Chord Reverb.wav",
    "boom1": "Federico Soler - Effective Trailer Booms Vol. 2/EffectiveTrailer_Booms_Vol2_011.wav",
    "boom2": "Federico Soler - Effective Trailer Booms Vol. 2/EffectiveTrailer_Booms_Vol2_075.wav",
    "boom3": "Federico Soler - Effective Trailer Booms Vol. 2/EffectiveTrailer_Booms_Vol2_214.wav",
    "wind_rush": "344 Audio - Elemental Palette Designed Vol. 1/WINDDsgn_Wind, Rush, Whoosh, Long x5 01_344 Audio_Elemental Palette Designed Vol 1.wav",
    "debris": "Cinematic Sound Design - Colossal Impacts/Woosh Debris.wav",
    "cut_sweep": "Cinematic Sound Design - Colossal Impacts/Impact Cut Sweep.wav",
}


def L(src, region=None, gain=0.0, pitch=(-1.0, 1.0), chain=(), start=0.0, **kw):
    d = {"src": G + SRC[src], "gain_db": gain, "pitch": list(pitch), "chain": list(chain), "start": start}
    if region is not None:
        d["region"] = region
    d.update(kw)
    return d


def env(a, h, d, curve=1.5):
    return {"fx": "env", "attack": a, "hold": h, "decay": d, "curve": curve}


hp = lambda hz: {"fx": "hpf", "hz": hz}  # noqa: E731
lp = lambda hz: {"fx": "lpf", "hz": hz}  # noqa: E731
REV = {"fx": "reverse"}


def recipe(ev, layers, note, lufs=-16.0, max_len=1.0, variants=4, seed=7, tail=0.3, room=0.25):
    return {"event": ev, "bus": "sfx", "variants": variants, "seed": seed, "note": note, "lufs": lufs,
            "layers": layers, "chain": [hp(70), {"fx": "comp", "thresh": -18, "ratio": 3, "attack": 3, "release": 80},
                                        {"fx": "reverb", "room": room, "damp": 0.5, "wet": 0.12, "dry": 1.0}],
            "tail": tail, "max_len": max_len, "fade_out": 0.08}


# ------------------------------------------------------------------------------------------------- per element
# each: cast (charge swelling into the release), hit (landing), mark (course stacks applied: a small tell)
EL = {
    "fire": dict(
        cast=[L("fire_whoosh", [0.2, 0.85], 0, (-2, 0), [hp(120), env(0.35, 0.1, 0.15)]),
              L("cauldron", "slice:5:170", -8, (0, 2), [hp(800), env(0.3, 0.1, 0.2)], len=0.6)],
        hit=[L("fire_whoosh", [0.7, 1.3], 0, (-1, 1), [hp(100), env(0, 0.05, 0.4)]),
             L("campfire", "hit:*", -6, (0, 3), [hp(600), env(0, 0.02, 0.3)], len=0.4, hit0=10),
             L("boom3", [0.25, 0.7], -10, (2, 4), [hp(80), lp(800), env(0, 0.02, 0.25)])],
        mark=[L("campfire", "hit:*", 0, (1, 4), [hp(700), env(0, 0.02, 0.2)], len=0.3, hit0=20),
              L("fire_whoosh", [0.75, 1.0], -8, (2, 4), [hp(500), env(0.02, 0.02, 0.15)])]),
    "frost": dict(
        cast=[L("glass", [0.9, 1.6], 0, (0, 2), [hp(400), lp(8000), REV, env(0.3, 0.05, 0.1)]),
              L("ice_fissure", [0.3, 1.0], -8, (2, 4), [hp(1500), env(0.2, 0.1, 0.2)])],
        hit=[L("ice_crush", [1.3, 1.9], 0, (-1, 1), [hp(150), env(0, 0.03, 0.35)]),
             L("glass", [1.45, 2.0], -4, (0, 2), [hp(900), env(0, 0.02, 0.35)]),
             L("ice_snap", "hit:*", -6, (0, 2), [hp(500), env(0, 0.02, 0.25)], len=0.35)],
        mark=[L("ice_snap", "hit:*", 0, (2, 5), [hp(1200), lp(8000), env(0, 0.01, 0.15)], len=0.25, hit0=3),
              L("glass", [1.5, 1.8], -6, (3, 5), [hp(2000), env(0, 0.01, 0.2)])]),
    "lightning": dict(
        cast=[L("arc_up", [4.7, 5.5], 0, (-1, 1), [hp(200), lp(7000), env(0.3, 0.05, 0.1)]),
              L("buzz", "slice:1:9", -8, (2, 5), [hp(1500), lp(7000), env(0.4, 0.1, 0.1)], len=0.6)],
        hit=[L("arc", [0.6, 1.04], 0, (-1, 2), [hp(300), env(0, 0.03, 0.3)]),
             L("elec_hit", [0.0, 0.7], -4, (0, 2), [hp(150), env(0, 0.03, 0.35)]),
             L("thunder", [0.0, 0.6], -10, (0, 2), [hp(200), lp(4000), env(0, 0.02, 0.3)])],
        mark=[L("buzz", "slice:1:9", 0, (1, 4), [hp(1200), lp(6500), env(0.01, 0.05, 0.12)], len=0.22),
              L("arc", [0.62, 0.8], -6, (1, 4), [hp(1000), lp(7000), env(0, 0.01, 0.12)])]),
    "water": dict(
        cast=[L("water_hit", [0.0, 1.0], 0, (-2, 0), [hp(150), REV, env(0.3, 0.05, 0.1)]),
              L("bubble", [0.0, 1.0], -6, (3, 6), [hp(400), env(0.1, 0.1, 0.3)])],
        hit=[L("water_hit", [0.0, 0.9], 0, (-1, 1), [hp(90), env(0, 0.05, 0.45)]),
             L("bubble", "hit:*", -6, (0, 4), [hp(300), env(0, 0.02, 0.3)], len=0.4)],
        mark=[L("bubble", "hit:*", 0, (3, 7), [hp(500), env(0, 0.01, 0.18)], len=0.3),
              L("gurgle", "slice:0.2:3.8", -10, (4, 7), [hp(800), env(0.02, 0.05, 0.12)], len=0.25)]),
    "toxin": dict(
        cast=[L("gurgle", "slice:0.5:3.8", 0, (-3, -1), [hp(150), env(0.25, 0.1, 0.15)], len=0.7),
              L("insect", [0.4, 1.2], -8, (-2, 1), [hp(800), env(0.3, 0.05, 0.1)])],
        hit=[L("splat", [0.0, 0.6], 0, (-1, 1), [hp(120), env(0, 0.03, 0.35)]),
             L("gurgle", "slice:0.5:3.8", -6, (-2, 1), [hp(200), env(0.02, 0.1, 0.3)], len=0.5)],
        mark=[L("gurgle", "slice:0.5:3.8", 0, (0, 3), [hp(400), env(0.01, 0.05, 0.15)], len=0.3),
              L("splat", [0.0, 0.2], -8, (3, 5), [hp(600), env(0, 0.01, 0.1)])]),
    "void": dict(
        cast=[L("spellbound", "slice:20:60", 0, (-5, -3), [hp(80), REV, env(0.4, 0.05, 0.1)], len=0.8),
              L("ethereal", [0.0, 0.9], -10, (-6, -3), [hp(300), REV, env(0.3, 0.05, 0.1)])],
        hit=[L("braam", [2.3, 3.3], 0, (-2, 0), [hp(90), env(0, 0.05, 0.45)]),
             L("noisebox", "hit:*", -4, (-3, 0), [hp(150), env(0, 0.02, 0.3)], len=0.5),
             L("whistle", [0.3, 0.9], -12, (-7, -4), [hp(400), REV, env(0.2, 0.0, 0.05)])],
        mark=[L("noisebox", "hit:*", 0, (-2, 2), [hp(300), env(0, 0.01, 0.2)], len=0.3, hit0=5),
              L("ethereal", [0.0, 0.4], -8, (-4, -1), [hp(500), REV, env(0.1, 0.0, 0.05)])]),
}


def build():
    R = {}
    for e, D in EL.items():
        R["cast." + e] = recipe("cast." + e, D["cast"], "Casting %s: the charge swells into the release." % e,
                                lufs=-19, max_len=0.9)
        R["hit." + e] = recipe("hit." + e, D["hit"], "%s damage landing." % e.capitalize(), lufs=-16, max_len=0.9)
        R["element.apply." + e] = recipe("element.apply." + e, D["mark"], "%s course stacks land: a small tell." %
                                         e.capitalize(), lufs=-21, max_len=0.5)
    R["cast"] = recipe("cast", [L("astonish", "slice:2:18", 0, (-1, 1), [hp(200), env(0.3, 0.1, 0.15)], len=0.7),
                                L("light_spell", [0.0, 0.8], -8, (-2, 0), [hp(500), env(0.2, 0.1, 0.2)])],
                       "Casting with no element: a rising shimmer.", lufs=-19, max_len=0.9)
    R["element.volatile"] = recipe("element.volatile", [L("arc", [0.6, 0.95], 0, (0, 3), [hp(400), env(0, 0.02, 0.2)]),
                                                        L("campfire", "hit:*", -4, (1, 4), [hp(700), env(0, 0.02, 0.2)],
                                                          len=0.3, hit0=30)],
                                   "Volatile course: an unstable crackle.", lufs=-20, max_len=0.5)
    R["projectile"] = recipe("projectile", [L("wind_rush", [0.0, 0.55], 0, (-1, 2), [hp(300), env(0.15, 0.05, 0.2)]),
                                            L("debris", [0.3, 0.8], -10, (2, 4), [hp(1500), env(0.15, 0.05, 0.15)])],
                             "A spell or missile in flight: a short whoosh.", lufs=-20, max_len=0.6)
    R["ward.gain"] = recipe("ward.gain", [L("light_spell", [0.0, 1.0], 0, (-1, 1), [hp(250), env(0.05, 0.2, 0.5)]),
                                          L("glass", [1.5, 2.0], -14, (4, 6), [hp(3000), env(0, 0.02, 0.3)])],
                            "Gaining Ward: a holy, glassy hum.", lufs=-19, max_len=1.0)
    R["ward.negate"] = recipe("ward.negate", [L("light_spell", [0.0, 0.6], 0, (1, 3), [hp(400), REV, env(0.1, 0.02, 0.05)]),
                                              L("glass", [1.45, 1.8], -6, (2, 4), [hp(1500), env(0, 0.01, 0.2)])],
                              "Ward stops a course: a bright deflection.", lufs=-19, max_len=0.6)
    R["heal"] = recipe("heal", [L("creation", [0.0, 1.1], 0, (-2, 0), [hp(300), env(0.1, 0.2, 0.5)]),
                                L("kalimba", [0.0, 0.55], -8, (-3, -1), [hp(400), env(0, 0.05, 0.4)])],
                       "Healing: a soft rising shimmer.", lufs=-20, max_len=1.1)
    R["fizzle"] = recipe("fizzle", [L("creation", [0.5, 1.2], 0, (-7, -5), [hp(200), REV, env(0.05, 0.05, 0.2)]),
                                    L("fire_whoosh", [1.6, 2.2], -10, (-2, 0), [hp(600), env(0, 0.05, 0.25)])],
                         "An action fizzles: a spell that collapses.", lufs=-21, max_len=0.6)
    # Conjunctions: both elements' hits, a heavier impact under them, a magic sweetener over
    els = list(EL)
    names = {}
    booms = ["boom1", "boom2", "boom3"]
    k = 0
    for i, a in enumerate(els):
        for b in els[i + 1:]:
            key = "+".join(sorted([a, b]))
            lay = []
            for j, x in enumerate((a, b)):
                for l0 in EL[x]["hit"][:2]:
                    l1 = json.loads(json.dumps(l0))
                    l1["gain_db"] = l1.get("gain_db", 0) - (2 if j else 0)
                    l1["start"] = 0.04 * j
                    lay.append(l1)
            bm = booms[k % 3]
            k += 1
            # the weight sits under the elements, not over them (a boom on top made every pair sound alike)
            lay.append(L(bm, [0.2, 1.2], -13, (-1, 1), [hp(80), lp(1200), env(0, 0.05, 0.6)]))
            lay.append(L("chord_hit", [0.7, 1.8], -15, (-2, 2), [hp(400), env(0, 0.05, 0.8)]))
            R["conj." + key] = recipe("conj." + key, lay, "Conjunction of %s and %s: both elements' hits over a "
                                      "heavy impact." % (a, b), lufs=-14, max_len=1.5, room=0.4)
    R["conj"] = recipe("conj", [L("boom2", [0.2, 1.4], 0, (-1, 1), [hp(60), lp(3000), env(0, 0.05, 0.9)]),
                                L("onslaught", "slice:28:34", -6, (-1, 1), [hp(200), env(0.05, 0.2, 0.6)], len=1.2),
                                L("chord_hit", [0.7, 1.8], -8, (-2, 2), [hp(400), env(0, 0.05, 0.8)])],
                       "Any Conjunction: a heavy magic impact.", lufs=-14, max_len=1.5, room=0.4)
    return R


if __name__ == "__main__":
    import sys
    sys.path.insert(0, HERE)
    import config
    inv = json.load(open(config.EVENTS_JSON))["events"]
    R = build()
    missing = [k for k in R if k not in inv]
    if missing:
        raise SystemExit("not in the inventory: %s" % missing)
    skipped = []
    for k, r in R.items():
        p = os.path.join(HERE, "recipes", k + ".json")
        if os.path.exists(p):
            old = json.load(open(p))
            if old.get("locked") or old.get("by") == "sfx2015":   # Cole's chosen takes, or rebuilt in sfx2015/
                skipped.append(k)
                continue
        with open(p, "w") as f:
            json.dump(r, f, indent=1)
    if skipped:
        print("left alone (locked or made in sfx2015/): %d" % len(skipped))
    print("wrote %d spell recipes" % (len(R) - len(skipped)))
