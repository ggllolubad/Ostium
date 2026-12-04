"""Conjunctions designed around their names (Cole 2026-12-03: the fire ones all sound alike; think less of the two
elements and more of the Conjunction's name). Each is its own event first; the two elements are only a faint tell.
python3 tools/audio/sfx2015/conj.py [conj.a+b ...] writes the recipes (locked ones are left alone); render.py renders them."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import catalog, dsp  # noqa: E402
import numpy as np  # noqa: E402

SR = dsp.SR
G, X = "Sonniss GDC 2026/", "2015/"
S = {
    "lighter": X + "Soundopolis - Foley Plus_Full/Lighter_Blue Flame_E_Light_Fienup_001.wav",
    "breath": G + "344 Audio - Haunting Ambiences Vol. 5/HMNBrth_Respirator, Specimen Breathing, Mad Scientist Lab_344 Audio_Haunting Ambiences Vol 5.wav",
    "cauldron": G + "344 Audio - Haunting Ambiences Vol. 5/FIRECrkl_Fire Crackling, Popping, Witch's Cauldron_344 Audio_Haunting Ambiences Vol 5.wav",
    # 2015
    "glass_smash": X + "Coll Anderson - Car Destruction/EFX EXT Shattered Glass Impact 10 A.wav",
    "quench": X + "Eiravaein Works - Ilmarinen/Ilmarinen,blacksmith,forge,hotiron,water,squelch,sizzle,rough,popping.M.wav",
    "plate": X + "Coll Anderson - Metal Plate/EFX SD Metal plate bang 01 B.M.wav",
    "magic_blast": X + "Mechanical Wave - Sci-Fi-Invaders/Heavy Magical Explosion_SI 03.wav",
    "current": X + "Soundopolis - Sci-Fi Electric/Electrical_Current_Texture_Fienup_004.wav",
    "streetlight": X + "Soundopolis - Sci-Fi Electric/StreetLight_Buzz_Fienup_002.wav",
    "zaps": X + "Soundopolis - Sci-Fi Electric/Electrical_Current_MouthNoises_Fienup_001.wav",
    "bugs": X + "Soundopolis - Sci-Fi Electric/Texture_Alien_Bugs_Fienup_003.wav",
    "mortar": X + "Coll Anderson - Guns/EFX EXT Mortar Explosion 08.wav",
    "guts": X + "Timothy McHugh - Gorification [HD]/gore - flesh guts gore impact blood squirt wet - medium - 104.wav",
    "splash_dive": X + "Soundopolis - Water 01/Splash_Dive_Fienup_002.wav",
    "sizzle_pan": X + "Soundopolis - Foley Plus_Full/Sizzle_Frying Pan_Fienup_001.wav",
    "boil": X + "Sound Ex Machina - Kitchen Sounds 1.2/Boiling Water in a Coffee Pot.wav",
    "suitcase": G + "344 Audio - Antique Luggage/OBJLug_Suitcase Being Locked, Antique Suitcase 1_344 Audio_Antiques - Luggage.wav",
    "chain": X + "Mechanical Wave - Foley Session 01/Chain Metal Drop On Floor_VS 02.wav",
    "ice_crackle": X + "Eiravaein Works - Vaeyan II/AeroratedIce,crackle,three,pulses,gurgling,dynamic,harsh,medium.M.wav",
    "slime_move": X + "Mattia Cellotto - The Borax Experiment/Gore,Slime,Creature,Meat,Blood,Medium,Movement,Various09.wav",
    "slime_hit": X + "Mattia Cellotto - The Borax Experiment/Borax,Impact,Slime,Gore,Various22.wav",
    "frozen_celery": X + "Mattia Cellotto - Crunch Mode/Frozen,Celery,Crunch,Break,Ice,Sheet,Various01.wav",
    "leeks": X + "Mattia Cellotto - Crunch Mode/Leeks,Break,Bone,Crack,Body,Arm13.wav",
    "risers": X + "SoundMorph - Sinematic/Sinematic - Risers_02.wav",
    "knife_ring": X + "Timothy McHugh - Gorification [HD]/gore - large metal knife ring - 8.wav",
    "ice_cube": X + "Membrans - Ice Cold Sound Pack 01/Ice Cube In The Glass 09.wav",
    "iceblocks": X + "Eiravaein Works - Vaeyan I/IceBlocks,impact,cracked,tinypieces,scatter,slide,concrete,chunky,ambiance.M.wav",
    "thunder_crack": X + "Soundopolis - Natures Fury_Thunder/Thunder_Crack_Fienup_016.wav",
    "hiss_dry": X + "RDGSFX002 - Creatures/Hisses Dry 11.M.wav",
    "creature_hiss": X + "RDGSFX002 - Creatures/Creature Hiss 4.M.wav",
    "gristle": X + "Coll Anderson - Gore/EFX SD Flesh Pry Gristle 05.wav",
    "fizz": X + "Eiravaein Works - Vaeyan II/Liquids,gingerbeer,pour,plop,gurgling,fizzy,effervescent,close.M.wav",
    "uw_bubbles": X + "Soundopolis - Underwater/Underwater_Bubbles_Deep_Fienup_016.wav",
    "uw_breath": X + "Soundopolis - Underwater/Underwater_Breathing_Fienup_002.wav",
    "whale_low": X + "Varazuvi - Underwater Whale/Whale Call Low (echo) 9.wav",
    # GDC 2026
    "anime_blast": G + "Epic Stock Media - Anime Game/EXPLDsgn_Explosion Small Blast Enemy Death Crunchy Boom Cartoon Noisy Crash Impact Delay 03_ESM_AG.wav",
    "tentacle": G + "Epic Stock Media - Anime Game/DSGNMisc_Misc Monster Tentacle Modulated Creature Shadow Abstract Swept Wobble Lfo 02_ESM_AG.wav",
    "freeze_shatter": G + "Epic Stock Media - Tower Defense Game/ICEBrk_Skill Freeze Whoosh Break Impact Layered Movement Shatter 03_ESM_TDG.wav",
    "pipe": G + "InMotionAudio - Sinister Textures 5/GOREMisc_Concrete_MetalPipe02_InMotionAudio_SinisterTextures5.wav",
    "horn_braam": G + "Jake Fielding - Cinematic Horn Braams/DSGNBram____Cinematic Horn Braam, Epic, Cinematic, Dark, Instrument, Huge-32.wav",
    "mech": G + "Epic Stock Media - HD Lock And Mechanism Sound Design Kit/MECHLtch_Click Deep Mechanism Latch Button Nearfield Thunk 02_ESM_HDLM.wav",
    "fire_whoosh": G + "Epic Stock Media - Elemental Mutation Whooshes and Impacts/FIREWhsh_Whoosh Fire Deep Growl Monster Saturated Crisp 03_ESM_EMWI.wav",
    "ice_crush": G + "Alexander Kopeikin - 100 kHz Designed Ice/ice, block of ice crushed, heavy-015.wav",
    "ice_snap": G + "Alexander Kopeikin - 100 kHz Designed Ice/ice, crack, ice block snapping-001.wav",
    "arc": G + "InMotionAudio - Arc/ELECArc_ArcDesign15_InMotionAudio_Arc.wav",
    "buzz": G + "InMotionAudio - Arc/ELECBuzz_Buzz27_InMotionAudio_Arc.wav",
    "elec_hit": G + "Epic Stock Media - Elemental Mutation Whooshes and Impacts/ELECMisc_Impact Electric Tonal Deep Movement Motion Hiss Glitch 01_ESM_EMWI.wav",
    "debris": G + "Cinematic Sound Design - Colossal Impacts/Woosh Debris.wav",
    "whistle_drone": G + "InMotionAudio - The Death Whistle/CREAEthr_Aztec Death Whistle Drone_05_IMA_Death Whistle Samples.wav",
    "water_hit": G + "Epic Stock Media - Elemental Mutation Whooshes and Impacts/WATRImpt_Impact Water Deep Submerge Bubble Drown Ship Hit 05_ESM_EMWI.wav",
    "insect": G + "SoundBits - Vox Bestiae - Source Elements/CREAInsc_Insectoid Creature Tremble Attack Long 1_SNDBTS_VB-SE.wav",
    "gurgle": G + "SoundBits - Vox Bestiae - Source Elements/CREAAqua_Aquatic Creature Gurgling 2_SNDBTS_VB-SE.wav",
    "spellbound": G + "Alexander Kopeikin - Emotion and Magic/magic, drone, tension, spellbound, evanescence-002.wav",
}
_a = {}


def P(key, t, length, pre=0.004, win=0.25):
    """A cut starting just before the loudest instant within `win` s of t, so every layer's peak lines up."""
    rel = S[key]
    if rel not in _a:
        _a[rel] = dsp.load(catalog.local_path(rel))
    a = _a[rel]
    s0 = max(0, int((t - 0.01) * SR))
    pk = (s0 + int(np.abs(a[:, s0:s0 + int(win * SR)]).max(0).argmax())) / SR
    b = max(0.0, pk - pre)
    return [round(b, 4), round(b + length, 4)]


def L(key, region, gain=0.0, pitch=(-1, 1), chain=(), start=0.0, **kw):
    d = {"src": S[key], "gain_db": gain, "pitch": list(pitch), "chain": list(chain), "start": start}
    if isinstance(region, list) and region and isinstance(region[0], list):
        d["regions"] = region
    elif region is not None:
        d["region"] = region
    d.update(kw)
    return d


env = lambda a, h, d, c=1.5: {"fx": "env", "attack": a, "hold": h, "decay": d, "curve": c}  # noqa: E731
hp = lambda hz: {"fx": "hpf", "hz": hz}  # noqa: E731
lp = lambda hz: {"fx": "lpf", "hz": hz}  # noqa: E731
REV = {"fx": "reverse"}


def recipe(ev, name, idea, layers, max_len=1.3, room=0.35, post=(), seed=31):
    return {"event": ev, "bus": "sfx", "variants": 4, "seed": seed, "lufs": -14,
            "note": "%s: %s" % (name, idea), "layers": layers,
            "chain": [hp(45)] + list(post) + [{"fx": "comp", "thresh": -18, "ratio": 3, "attack": 3, "release": 90},
                                             {"fx": "reverb", "room": room, "damp": 0.5, "wet": 0.14, "dry": 1.0}],
            "tail": 0.4, "max_len": max_len, "fade_out": 0.15}


def build():
    R = {}
    R["conj.fire+frost"] = recipe("conj.fire+frost", "Thermal Shock",
        "heat meeting cold so fast the armour cracks: a pane shattering, a steel plate buckling, hot iron hissing in water.", [
        L("glass_smash", P("glass_smash", 0.533, 1.0), 0, (-3, -1), [hp(300), lp(8000), env(0, 0.1, 0.6)]),
        L("plate", P("plate", 0.30, 0.8), -1, (-4, -2), [hp(90), lp(5000), env(0, 0.08, 0.5)]),
        L("quench", [0.085, 1.2], -7, (-1, 1), [hp(1200), env(0.01, 0.15, 0.5)], start=0.04),
        L("ice_snap", "hit:*", -12, (0, 2), [hp(800), env(0, 0.02, 0.2)], len=0.3)])
    R["conj.fire+lightning"] = recipe("conj.fire+lightning", "Plasma",
        "ionised energy bursting: a heavy magical blast with a humming, searing current hanging in the air after.", [
        L("magic_blast", P("magic_blast", 0.288, 1.0), 0, (0, 2), [hp(60), env(0, 0.1, 0.6)]),
        L("current", "slice:2:50", -4, (0, 2), [hp(800), lp(10000), env(0.01, 0.35, 0.5)], start=0.02, len=1.0),
        L("streetlight", "slice:2:48", -7, (5, 7), [hp(400), lp(6000), env(0.02, 0.4, 0.4)], start=0.02, len=1.0),
        L("fire_whoosh", [0.7, 1.3], -13, (1, 3), [hp(200), env(0, 0.05, 0.3)])], seed=32)
    R["conj.fire+toxin"] = recipe("conj.fire+toxin", "Combust",
        "the toxin detonates: a real explosion, a crunchy blast and wet matter thrown out, debris falling.", [
        L("mortar", P("mortar", 0.277, 1.2), 0, (-1, 1), [hp(40), env(0, 0.15, 0.8)]),
        L("anime_blast", P("anime_blast", 0.021, 0.9), -5, (-2, 0), [hp(100), env(0, 0.08, 0.5)]),
        L("guts", P("guts", 0.04, 0.4), -8, (-2, 0), [hp(200), env(0, 0.05, 0.25)], start=0.02),
        L("debris", [0.3, 1.2], -11, (0, 2), [hp(600), env(0.02, 0.2, 0.5)], start=0.12)], seed=33)
    R["conj.fire+void"] = recipe("conj.fire+void", "Hollow Flame",
        "a fire in an empty cavern that will not go out: a deep gas whump, a slow roar breathing in and out of the dark, embers ticking. No buzz, no whistle (you: the last one was too electric).", [
        L("lighter", P("lighter", 1.077, 0.9), 0, (-13, -11), [hp(50), lp(2500), env(0, 0.15, 0.6)]),
        L("fire_whoosh", [0.65, 1.6], -2, (-6, -4), [hp(60), lp(2200), env(0.02, 0.25, 0.6)]),
        L("breath", "slice:2:60", -7, (-8, -6), [hp(80), lp(1100), env(0.1, 0.3, 0.5)], start=0.1, len=1.0),
        L("cauldron", "slice:5:170", -14, (-2, 0), [hp(1500), lp(7000), env(0.05, 0.4, 0.4)], start=0.15, len=1.0)],
        room=0.85, max_len=1.4, seed=34)
    R["conj.fire+water"] = recipe("conj.fire+water", "Scald",
        "boiling water flung on skin: a splash that bursts into a hiss of steam, then a rolling boil.", [
        L("splash_dive", [P("splash_dive", 1.099, 0.5), P("splash_dive", 6.816, 0.5), P("splash_dive", 12.736, 0.5)],
          0, (0, 2), [hp(200), env(0, 0.05, 0.3)]),
        L("quench", [0.085, 1.2], -3, (-1, 1), [hp(700), env(0.005, 0.2, 0.6)], start=0.03),
        L("sizzle_pan", "slice:1:23", -6, (-1, 1), [hp(1500), env(0.02, 0.3, 0.5)], start=0.04, len=1.0),
        L("boil", "slice:5:200", -8, (-2, 0), [hp(150), lp(5000), env(0.1, 0.4, 0.4)], start=0.1, len=1.0)], seed=35)
    R["conj.frost+lightning"] = recipe("conj.frost+lightning", "Lockdown",
        "bound in place: a heavy bolt slamming home, a lock catching, chains dropping, the current cut dead.", [
        L("mech", P("mech", 0.012, 0.3), 0, (-5, -3), [hp(60), env(0, 0.05, 0.25)]),
        L("suitcase", P("suitcase", 2.219, 0.25), -3, (-4, -2), [hp(100), env(0, 0.05, 0.15)], start=0.06),
        L("chain", P("chain", 0.192, 0.6), -12, (-4, -2), [hp(300), lp(6000), env(0, 0.1, 0.4)], start=0.1),
        L("buzz", "slice:1:9", -9, (0, 2), [hp(600), lp(7000), env(0, 0.06, 0.01)], start=0.0, len=0.1),
        L("ice_snap", "hit:*", -12, (-2, 0), [hp(800), env(0, 0.02, 0.2)], start=0.06, len=0.3)], seed=36)
    R["conj.frost+toxin"] = recipe("conj.frost+toxin", "Cryo-rot",
        "flesh freezing as it rots: frost crackling across something wet, a slow creak, a brittle snap of dead tissue.", [
        L("ice_crackle", "slice:0:6.5", 0, (-4, -2), [hp(200), env(0.02, 0.3, 0.6)], len=1.0),
        L("slime_move", "slice:0:1.6", -4, (-5, -3), [hp(150), lp(6000), env(0.02, 0.25, 0.5)], len=0.7),
        L("frozen_celery", [P("frozen_celery", 1.451, 0.14), P("frozen_celery", 0.48, 0.14)], -6, (-3, -1),
          [hp(1200), env(0, 0.02, 0.1)]),
        L("leeks", [P("leeks", 0.256, 0.12), P("leeks", 0.352, 0.12)], -8, (-6, -4), [hp(300), env(0, 0.02, 0.1)],
          start=0.35),
        L("gurgle", "slice:0.5:3.8", -12, (-6, -4), [lp(2000), env(0.05, 0.2, 0.4)], start=0.1, len=0.7)], seed=37)
    R["conj.frost+void"] = recipe("conj.frost+void", "Absolute Zero",
        "everything stops: a deep implosive drop, the ice splitting open, then one cold ring into silence.", [
        L("risers", P("risers", 2.528, 0.9), 0, (-3, -1), [lp(2000), env(0, 0.15, 0.6)]),
        L("ice_crush", [1.3, 1.9], -3, (-7, -5), [hp(100), env(0, 0.05, 0.4)]),
        L("knife_ring", P("knife_ring", 0.149, 1.2), -8, (-5, -3), [hp(800), env(0, 0.1, 0.9)], start=0.05),
        L("horn_braam", "slice:6:12", -10, (-3, -1), [lp(600), env(0.01, 0.2, 0.6)], len=1.0)], max_len=1.5, seed=38)
    R["conj.frost+water"] = recipe("conj.frost+water", "Freeze",
        "water seizing solid: a rush, the crack of it locking, crystals tinkling as it sets.", [
        L("freeze_shatter", P("freeze_shatter", 0.405, 1.0), 0, (-1, 1), [hp(80), env(0, 0.1, 0.6)]),
        L("water_hit", [0.0, 0.5], -9, (0, 2), [hp(150), lp(3000), env(0, 0.05, 0.2)]),
        L("ice_cube", "slice:0:1.1", -10, (2, 4), [hp(1500), env(0, 0.1, 0.4)], start=0.15, len=0.6),
        L("iceblocks", P("iceblocks", 0.021, 0.5), -9, (-1, 1), [hp(500), env(0, 0.05, 0.3)], start=0.22)], seed=39)
    R["conj.lightning+toxin"] = recipe("conj.lightning+toxin", "Neurotoxin",
        "nerves misfiring: stuttering zaps, something skittering under the skin, a dry hiss.", [
        L("zaps", [P("zaps", 1.237, 0.09), P("zaps", 2.443, 0.09)], 0, (-2, 2), [hp(400), env(0, 0.03, 0.05)]),
        L("zaps", [P("zaps", 2.443, 0.09), P("zaps", 1.237, 0.09)], -3, (0, 3), [hp(400), env(0, 0.03, 0.05)], start=0.08),
        L("zaps", [P("zaps", 1.237, 0.09), P("zaps", 4.032, 0.09)], -5, (1, 4), [hp(400), env(0, 0.03, 0.05)], start=0.17),
        L("bugs", "slice:1:30", -6, (-1, 2), [hp(800), env(0.02, 0.25, 0.4)], start=0.04, len=0.8),
        L("hiss_dry", P("hiss_dry", 0.736, 0.45), -6, (-2, 0), [hp(1000), env(0.01, 0.1, 0.3)], start=0.2),
        L("insect", [0.4, 1.0], -11, (-2, 1), [hp(800), env(0.02, 0.1, 0.2)], start=0.05)], seed=40)
    R["conj.lightning+void"] = recipe("conj.lightning+void", "Discharge",
        "all the stored charge let go at once: one huge close thunder crack driven through a deep blast.", [
        L("thunder_crack", [P("thunder_crack", 9.707, 1.0), P("thunder_crack", 12.853, 1.0)], 0, (-2, 0),
          [hp(40), env(0, 0.1, 0.7)]),
        L("arc", [0.6, 1.04], -2, (-3, -1), [hp(300), env(0, 0.03, 0.3)]),
        L("magic_blast", P("magic_blast", 0.757, 0.9), -5, (-4, -2), [lp(1500), env(0, 0.1, 0.6)]),
        L("elec_hit", [0.0, 0.7], -9, (-2, 0), [hp(150), env(0, 0.03, 0.35)])], seed=41)
    R["conj.lightning+water"] = recipe("conj.lightning+water", "Electrocute",
        "current running through water from body to body: a sustained crackle with arcs jumping one after another.", [
        L("current", "slice:2:50", 0, (0, 2), [hp(300), env(0, 0.5, 0.4)], len=1.0),
        L("arc", [0.6, 1.04], 0, (0, 1), [hp(300), env(0, 0.03, 0.2)]),
        L("arc", [0.6, 1.04], -4, (2, 3), [hp(400), env(0, 0.03, 0.2)], start=0.22),
        L("arc", [0.6, 1.04], -8, (4, 5), [hp(500), env(0, 0.03, 0.2)], start=0.44),
        L("splash_dive", [P("splash_dive", 12.352, 0.25)], -6, (-1, 1), [lp(3000), env(0, 0.03, 0.15)]),
        L("uw_bubbles", "slice:0.8:3.0", -12, (2, 4), [hp(200), env(0.05, 0.2, 0.3)], start=0.1, len=0.6)], seed=42)
    R["conj.toxin+void"] = recipe("conj.toxin+void", "Blight",
        "a withering curse: a sickly wobbling swell, a long rotten exhale, dry tissue cracking as it dies.", [
        L("tentacle", P("tentacle", 0.491, 0.9), 0, (-5, -3), [hp(80), env(0.01, 0.3, 0.5)]),
        L("creature_hiss", P("creature_hiss", 0.907, 0.9), -5, (-7, -5), [hp(200), lp(4000), env(0.02, 0.3, 0.5)]),
        L("gristle", "slice:0:2", -8, (-3, -1), [hp(500), env(0.02, 0.2, 0.4)], start=0.1, len=0.7),
        L("spellbound", "slice:20:60", -9, (-5, -3), [lp(1500), env(0.05, 0.3, 0.5)], len=1.0)], seed=43)
    R["conj.toxin+water"] = recipe("conj.toxin+water", "Toxic Pool",
        "poison spreading across the floor: a slimy splat, then a pool that fizzes and bubbles where it lies.", [
        L("slime_hit", P("slime_hit", 1.195, 0.35), 0, (-3, -1), [hp(120), env(0, 0.05, 0.25)]),
        L("water_hit", [0.0, 0.5], -5, (0, 2), [hp(150), env(0, 0.05, 0.25)]),
        L("fizz", "slice:0.5:9", -4, (-2, 0), [hp(300), env(0.05, 0.4, 0.5)], start=0.08, len=1.0),
        L("gurgle", "slice:0.5:3.8", -7, (-4, -2), [hp(120), lp(3000), env(0.05, 0.3, 0.4)], start=0.1, len=0.9)], seed=44)
    R["conj.void+water"] = recipe("conj.void+water", "Drown",
        "pulled under: the plunge, everything muffled, bubbles rising past, a choked breath, something vast below.", [
        L("water_hit", [0.0, 1.2], 0, (-3, -1), [hp(60), lp(2500), env(0, 0.15, 0.7)]),
        L("uw_bubbles", "slice:0.7:2.6", -3, (-1, 1), [lp(2500), env(0.02, 0.4, 0.4)], start=0.1, len=1.0),
        L("uw_breath", P("uw_breath", 0.629, 0.3), -8, (-2, 0), [lp(1500), env(0, 0.05, 0.2)], start=0.3),
        L("whale_low", "slice:0:4", -10, (-5, -3), [lp(800), env(0.1, 0.4, 0.5)], start=0.05, len=1.1)],
        post=[lp(3200)], max_len=1.5, seed=45)
    return R


if __name__ == "__main__":
    import write
    write.write(build(), sys.argv[1:])
