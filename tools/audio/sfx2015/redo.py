"""Redos of the round-33 spell sounds Cole marked "redo", with his notes. python3 tools/audio/sfx2015/redo.py writes the recipes; render.py renders them."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from conj import P, L, env, hp, lp, S, G, X  # noqa: E402

S.update({
    "riser": X + "SoundMorph - Sinematic/Sinematic - Risers_02.wav",
    "slide15": X + "Coll Anderson - Sliding Whoosh By/EFX SD Sliding Whoosh By 15.wav",
    "slide06": X + "Coll Anderson - Sliding Whoosh By/EFX SD Sliding Whoosh By 06.wav",
    "swish02": X + "Mechanical Wave - Hits Whoosh/Action Swish_HW 02.wav",
    "crepitus": X + "Eiravaein Works - Crepitus/Crepitus,fingers,flex,pop,snap,crack,singles,variety.M.wav",
    "bubbles26": X + "Soundopolis - Underwater/Underwater_Bubbles_Fienup_026.wav",
    "shimmer": G + "Epic Stock Media - Strange Game Ambient Loops 3/MAGShim_Shimmer Loop Small Bell Metal Taps_ESM_SGA3.wav",
    "light_spell": G + "Epic Stock Media - Fantasy Game 2 - Sound Kit for Enchanted Realms/MAGAngl_Magic Light Spell Enchantment Potion Effect Tonal Bright 03_ESM_FG2.wav",
    "arc_up": G + "InMotionAudio - Arc/ELECArc_ArcPowerUpDesign04_InMotionAudio_Arc.wav",
    "chord_hit": G + "Cinematic Sound Design - Ultra Transitions & Impacts/Impact Hit Rapid Chord Reverb.wav",
})
REV = {"fx": "reverse"}


def rec(ev, note, layers, lufs, max_len, seed=51, room=0.25):
    return {"event": ev, "bus": "sfx", "variants": 4, "seed": seed, "lufs": lufs, "note": note, "layers": layers,
            "chain": [hp(70), {"fx": "comp", "thresh": -18, "ratio": 3, "attack": 3, "release": 80},
                      {"fx": "reverb", "room": room, "damp": 0.5, "wet": 0.12, "dry": 1.0}],
            "tail": 0.3, "max_len": max_len, "fade_out": 0.08}


def build():
    R = {}
    R["cast.lightning"] = rec("cast.lightning",
        "Redo (you: more of a crackle, like electricity): live electrical crackle swelling up, sputtering zaps on top, released with an arc.", [
        L("current", "slice:2:50", 0, (-1, 2), [hp(500), lp(10000), env(0.35, 0.15, 0.12)], len=0.75),
        L("zaps", [P("zaps", 1.237, 0.09), P("zaps", 2.443, 0.09)], -4, (-1, 3), [hp(400), env(0, 0.03, 0.05)], start=0.3),
        L("zaps", [P("zaps", 4.032, 0.09), P("zaps", 1.237, 0.09)], -3, (1, 4), [hp(400), env(0, 0.03, 0.05)], start=0.45),
        L("arc", [0.6, 1.0], -3, (0, 2), [hp(400), lp(8000), env(0, 0.03, 0.2)], start=0.55)], -19, 0.9, seed=52)
    R["cast"] = recipe_cast = rec("cast",
        "Redo, no element: takes 1-2 a soft rising sweep that lands in a light chord; takes 3-4 a reversed bell shimmer drawn in and let go with a gentle whoosh.", [
        L("riser", [0.35, 1.2], 0, (-2, 0), [hp(300), lp(8000), env(0.4, 0.2, 0.1)], only=[0, 1]),
        L("chord_hit", [0.7, 1.4], -8, (-2, 0), [hp(400), env(0, 0.05, 0.4)], start=0.6, only=[0, 1]),
        L("shimmer", "slice:2:60", 0, (-6, -4), [hp(600), lp(6000), REV, env(0.3, 0.2, 0.05)], len=0.6, only=[2, 3]),
        L("slide06", [0.25, 0.85], -6, (0, 2), [hp(200), lp(5000), env(0.1, 0.15, 0.25)], start=0.45, only=[2, 3])],
        -19, 0.95, seed=53)
    R["element.apply.void"] = rec("element.apply.void",
        "Redo: a short dark pull, a reversed swell sucked into a small low thump.", [
        L("horn_braam", "slice:6:12", 0, (-3, -1), [lp(1500), REV, env(0.2, 0.02, 0.03)], len=0.25),
        L("magic_blast", P("magic_blast", 0.149, 0.25), -2, (-5, -3), [lp(800), env(0, 0.03, 0.15)], start=0.22),
        L("pipe", P("pipe", 0.021, 0.3), -12, (-12, -10), [hp(200), env(0, 0.03, 0.15)], start=0.22)], -21, 0.5, seed=54)
    R["element.apply.water"] = rec("element.apply.water",
        "Redo: a small clean drop, a single plip and a bubble.", [
        L("splash_dive", [P("splash_dive", 12.245, 0.18), P("splash_dive", 12.352, 0.18)], 0, (2, 4), [lp(5000), env(0, 0.03, 0.12)]),
        L("bubbles26", [P("bubbles26", 1.024, 0.25), P("bubbles26", 1.867, 0.25), P("bubbles26", 2.677, 0.25)], -4, (2, 5),
          [hp(200), env(0, 0.05, 0.15)], start=0.05)], -21, 0.45, seed=55)
    R["element.volatile"] = rec("element.volatile",
        "Redo: unstable, about to go: a fizzing fuse with sharp little pops snapping out of it.", [
        L("sizzle_pan", "slice:1:23", 0, (1, 3), [hp(2000), lp(11000), env(0.02, 0.2, 0.15)], len=0.45),
        L("crepitus", [P("crepitus", 0.15, 0.08), P("crepitus", 0.54, 0.08), P("crepitus", 0.86, 0.08)], -2, (2, 5),
          [hp(800), env(0, 0.02, 0.05)], start=0.08),
        L("crepitus", [P("crepitus", 1.19, 0.08), P("crepitus", 1.54, 0.08)], -4, (3, 6), [hp(800), env(0, 0.02, 0.05)], start=0.22),
        L("zaps", [P("zaps", 1.237, 0.07)], -10, (2, 4), [hp(1500), env(0, 0.02, 0.04)], start=0.32)], -20, 0.5, seed=56)
    R["heal"] = rec("heal",
        "Redo: takes 1-2 small bells tapped softly over a warm low glow; takes 3-4 a reversed bell shimmer opening into a gentle chord.", [
        L("shimmer", "slice:2:60", 0, (-6, -4), [hp(600), lp(6000), env(0.08, 0.3, 0.5)], len=1.0, only=[0, 1]),
        L("light_spell", [0.0, 1.0], -7, (-7, -5), [lp(2500), env(0.1, 0.2, 0.5)], only=[0, 1]),
        L("shimmer", "slice:2:60", -2, (-6, -4), [hp(600), lp(6000), REV, env(0.3, 0.05, 0.05)], len=0.4, only=[2, 3]),
        L("chord_hit", [0.7, 1.6], -4, (-5, -3), [hp(300), lp(6000), env(0.02, 0.2, 0.5)], start=0.35, only=[2, 3])],
        -20, 1.1, seed=57)
    R["projectile"] = rec("projectile",
        "Redo (you: not tearing, a gentle whoosh, less like a real object in flight): a soft airy pass, low-passed, no rattle.", [
        L("slide06", [[0.2, 0.75], [1.35, 1.9]], 0, (0, 2), [hp(150), lp(3500), env(0.12, 0.1, 0.2)], only=[0, 1]),
        L("swish02", [[0.05, 0.6], [1.0, 1.55]], 0, (-2, 0), [hp(200), lp(2800), env(0.1, 0.1, 0.2)], only=[2, 3]),
        L("shimmer", "slice:2:60", -22, (0, 2), [hp(3000), env(0.1, 0.1, 0.2)], len=0.45)], -21, 0.6, seed=58)
    return R


if __name__ == "__main__":
    import write
    write.write(build(), sys.argv[1:])
