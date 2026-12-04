"""Hits rebuilt or enhanced with the 2015 Sonniss bundle (round 35, Cole 2026-12-03).

Element landings: Cole asked for them "shorter, closer to how fast the course stack sounds are", so tighten() cuts
every layer to start on its peak and the whole hit to 0.5 s. He chose the fast versions of the round-33 sounds for
fire (with the sparks layer he asked for), frost, toxin, void and water, and the 2015 version for lightning (3 dB
quieter: "too loud"). Melee: bite rebuilt from crunch, bone and flesh sources; blade, lash and blunt got 2015 layers
over his kept takes. All of these are locked to his picks, so running this leaves them alone.

python3 tools/audio/sfx2015/hits.py [event ...]   (writes recipes; render.py renders them)"""
import copy, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import catalog, dsp  # noqa: E402
import numpy as np  # noqa: E402

SR = dsp.SR
RECIPES = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "recipes")
X = "2015/"
S = {
    "bite_bread": "Mattia Cellotto - Crunch Mode/Bread,Curst,Bite,Mouth,Close,Chew,Crunch,Various21.wav",
    "leeks": "Mattia Cellotto - Crunch Mode/Leeks,Break,Bone,Crack,Body,Arm13.wav",
    "bone34": "Membrans - Bone Crackings Sound Pack 01/Bone Cracking 34.wav",
    "bone18": "Membrans - Bone Crackings Sound Pack 01/Bone Cracking 18.wav",
    "thud_soft4": "Timothy McHugh - Gorification [HD]/gore - wood beating flesh wet blood splat - soft - 4.wav",
    "thud_med11": "Timothy McHugh - Gorification [HD]/gore - wood beating flesh wet blood splat - medium - 11.wav",
    "crunch_wet": "Timothy McHugh - Gorification [HD]/gore - flesh and bone crunch wet - hard - 4.wav",
    "crunch5": "Timothy McHugh - Gorification [HD]/gore - flesh and bone crunch - hard - 5.wav",
    "guts104": "Timothy McHugh - Gorification [HD]/gore - flesh guts gore impact blood squirt wet - medium - 104.wav",
    "knife_ring": "Timothy McHugh - Gorification [HD]/gore - large metal knife ring - 8.wav",
    "stab14": "Timothy McHugh - Gorification [HD]/gore - large metal blade wet stab slash and remove from flesh - medium - 14.wav",
    "punch_spurt": "Soundopolis - Gore Toolkit HD/Punch_Spurt Blood_Fienup_001.wav",
    "pole": "Soundopolis - Gore Toolkit HD/Whoosh_Swing_Fishing Pole_Full_Fienup_CLASSIC_001.wav",
    "snowball": "Mattia Cellotto - Crunch Mode/Ice,Impact,Throw,Snowball,Step,Snow,Stalactite,Various12.M.wav",
    "frozen_celery": "Mattia Cellotto - Crunch Mode/Frozen,Celery,Crunch,Break,Ice,Sheet,Various01.wav",
    "iceblocks": "Eiravaein Works - Vaeyan I/IceBlocks,impact,cracked,tinypieces,scatter,slide,concrete,chunky,ambiance.M.wav",
    "thunder_crack": "Soundopolis - Natures Fury_Thunder/Thunder_Crack_Fienup_016.wav",
    "elec_current": "Soundopolis - Sci-Fi Electric/Electrical_Current_Texture_Fienup_004.wav",
    "splash_dive": "Soundopolis - Water 01/Splash_Dive_Fienup_002.wav",
    "bubbles": "Soundopolis - Underwater/Underwater_Bubbles_Fienup_026.wav",
    "quench": "Eiravaein Works - Ilmarinen/Ilmarinen,blacksmith,forge,hotiron,water,squelch,sizzle,rough,popping.M.wav",
    "sizzle_pan": "Soundopolis - Foley Plus_Full/Sizzle_Frying Pan_Fienup_001.wav",
}
_a = {}


def P(key, t, length, pre=0.004, win=0.2):
    """A cut that starts `pre` before the loudest instant found within `win` s of t: lines every layer's peak up."""
    rel = X + S[key]
    if rel not in _a:
        _a[rel] = dsp.load(catalog.local_path(rel))
    a = _a[rel]
    s0 = max(0, int((t - 0.01) * SR))
    pk = (s0 + int(np.abs(a[:, s0:s0 + int(win * SR)]).max(0).argmax())) / SR
    b = max(0.0, pk - pre)
    return [round(b, 4), round(b + length, 4)]


def L(key, region, gain=0.0, pitch=(-1, 1), chain=(), start=0.0, **kw):
    d = {"src": X + S[key], "gain_db": gain, "pitch": list(pitch), "chain": list(chain), "start": start}
    if isinstance(region, list) and region and isinstance(region[0], list):
        d["regions"] = region
    elif region is not None:
        d["region"] = region
    d.update(kw)
    return d


env = lambda a, h, d, c=1.5: {"fx": "env", "attack": a, "hold": h, "decay": d, "curve": c}  # noqa: E731
hp = lambda hz: {"fx": "hpf", "hz": hz}  # noqa: E731
lp = lambda hz: {"fx": "lpf", "hz": hz}  # noqa: E731


def cur(ev):
    """The recipe these were built on: element hits from spells.py (round 33), melee from the recipe file as it was
    before round 35 (now locked, so only read while that is still the case)."""
    if ev.split(".")[-1] in ELEMS:
        import spells
        return copy.deepcopy(spells.build()[ev])
    return json.load(open(os.path.join(RECIPES, ev + ".json"), encoding="utf-8"))


def build():
    R = {}
    # ---- bite: rebuilt from crunch, bone and flesh sources. Big jaws pitched down, a sharp chomp, no snarl.
    mech = "Sonniss GDC 2026/Epic Stock Media - HD Lock And Mechanism Sound Design Kit/MECHLtch_Click Deep Mechanism Latch Button Nearfield Thunk 02_ESM_HDLM.wav"
    R["hit.bite"] = {
        "event": "hit.bite", "bus": "sfx", "variants": 4, "seed": 215,
        "note": "Bite rebuilt from the 2015 crunch and gore libraries: a real mouth-closing bite on crusty bread pitched down into big jaws, a bone crack and a dull flesh thud on the clamp, a short wet crunch after. No snarl.",
        "layers": [
            L("bite_bread", [P("bite_bread", 0.608, 0.24, 0.012), P("bite_bread", 0.512, 0.2, 0.012),
                             P("bite_bread", 0.107, 0.22, 0.012), P("bite_bread", 0.608, 0.24, 0.012)],
              0, (-6, -4), [hp(50), {"fx": "lowshelf", "hz": 150, "db": 3}, env(0, 0.07, 0.15)]),
            {"src": mech, "region": [0.012, 0.2], "gain_db": -6, "pitch": [-3, -1], "start": 0.0,
             "chain": [hp(150), env(0, 0.03, 0.1)]},
            L("leeks", [P("leeks", 0.256, 0.12), P("leeks", 0.352, 0.12), P("leeks", 0.149, 0.12),
                        P("leeks", 0.256, 0.12)], -5, (-3, -1), [hp(500), env(0, 0.02, 0.09)], start=0.008),
            L("thud_soft4", P("thud_soft4", 0.053, 0.25), -3, (-4, -2), [lp(900), env(0, 0.04, 0.18)], start=0.004),
            L("crunch_wet", "slice:0.66:1.1", -11, (-3, -1), [hp(400), lp(7000), env(0.01, 0.06, 0.14)], start=0.07, len=0.24),
        ],
        "chain": [{"fx": "comp", "thresh": -18, "ratio": 3, "attack": 5, "release": 70}],
        "max_len": 0.42, "fade_out": 0.12}

    # ---- blade (locked): the kept cut plus a steel ring after it; takes 3-4 also cut into flesh
    b = cur("hit.blade")
    b.update(seed=72, variants=4, note="Your kept blade cut with a knife's ring added after it (takes 1-2), and a wet cut into flesh under it as well (takes 3-4).")
    b.pop("locked", None); b.pop("kept", None)
    b["layers"] = b["layers"] + [
        L("knife_ring", P("knife_ring", 0.149, 0.5, 0.002), -11, (-2, 0), [hp(2500), lp(12000), env(0, 0.03, 0.38)], start=0.022),
        L("stab14", P("stab14", 0.064, 0.3), -9, (-2, 0), [hp(180), lp(6500), env(0, 0.04, 0.2)], start=0.02, only=[2, 3]),
    ]
    b["max_len"] = 0.6
    R["hit.blade"] = b

    # ---- lash (locked): the kept whip plus a flesh smack on the snap; takes 3-4 also a swish in front
    a = cur("hit.lash")
    a.update(variants=4, note="Your kept lash with a wet flesh smack on the snap (takes 1-2), and a rod swish leading in (takes 3-4).")
    a.pop("locked", None); a.pop("kept", None)
    a["layers"] = a["layers"] + [
        L("punch_spurt", P("punch_spurt", 0.021, 0.16), -4, (-2, 0), [hp(150), lp(7000), env(0, 0.02, 0.1)], start=0.074),
        L("pole", [0.0, 0.2], -10, (0, 2), [hp(400), lp(8000), env(0.04, 0.03, 0.06)], start=0.0, only=[2, 3]),
    ]
    R["hit.lash"] = a

    # ---- blunt (locked): the kept thud plus a heavy body hit
    u = cur("hit.blunt")
    u.update(variants=4, note="Your kept blunt thud with a deep wet body hit under it (takes 1-2); takes 3-4 also crack bone.")
    u.pop("locked", None); u.pop("kept", None)
    u["layers"] = u["layers"] + [
        L("thud_med11", P("thud_med11", 0.021, 0.3), -6, (-3, -1), [lp(2500), env(0, 0.05, 0.2)], start=0.004),
        L("crunch5", P("crunch5", 0.405, 0.14), -11, (-2, 0), [hp(700), env(0, 0.02, 0.1)], start=0.01, only=[2, 3]),
    ]
    R["hit.blunt"] = u

    # ---- element hits: the spell recipes with the new sources folded in
    f = cur("hit.frost")
    f["note"] = "Frost landing with a hard snowball-on-ice impact and a frozen crunch on top of the crushed ice; the glass is pulled back."
    f["layers"] = [f["layers"][0],
                   L("snowball", P("snowball", 0.021, 0.4), -2, (-3, -1), [hp(200), env(0, 0.03, 0.25)], start=0.088),
                   L("frozen_celery", [P("frozen_celery", 1.451, 0.14), P("frozen_celery", 1.536, 0.14),
                                       P("frozen_celery", 0.48, 0.14), P("frozen_celery", 1.195, 0.14)],
                     -6, (-2, 0), [hp(1200), env(0, 0.02, 0.1)], start=0.095),
                   dict(f["layers"][1], gain_db=-9)]
    R["hit.frost"] = f

    g = cur("hit.lightning")
    g["note"] = "Lightning landing with a real close thunder crack in place of the distant storm clap, and a live current crackling after."
    g["layers"] = g["layers"][:2] + [
        L("thunder_crack", [P("thunder_crack", 9.707, 0.6), P("thunder_crack", 12.853, 0.6), P("thunder_crack", 8.48, 0.6),
                            P("thunder_crack", 7.189, 0.6)], -3, (0, 2), [hp(120), lp(6000), env(0, 0.03, 0.4)], start=0.115),
        L("elec_current", "slice:2:50", -13, (0, 2), [hp(1500), lp(9000), env(0.02, 0.05, 0.25)], start=0.14, len=0.4),
    ]
    R["hit.lightning"] = g

    w = cur("hit.water")
    w["note"] = "Water landing on a real body splash (a dive into deep water) with the plunge thump under it and bubbles after."
    w["layers"] = [
        L("splash_dive", [P("splash_dive", 1.099, 0.85), P("splash_dive", 6.816, 0.85), P("splash_dive", 12.736, 0.85),
                          P("splash_dive", 1.099, 0.85)], 0, (-2, 0), [hp(90), env(0, 0.06, 0.5)], start=0.02),
        L("splash_dive", [P("splash_dive", 12.352, 0.22), P("splash_dive", 12.245, 0.22)], -4, (-3, -1),
          [lp(1800), env(0, 0.03, 0.15)], start=0.02),
        dict(w["layers"][0], gain_db=-7),
        L("bubbles", "slice:0:3.5", -12, (0, 3), [hp(200), env(0.05, 0.1, 0.3)], start=0.15, len=0.5),
    ]
    R["hit.water"] = w

    h = cur("hit.fire")
    h["note"] = "Fire landing with hot iron hissing as it bites (a quench sizzle) under the whoosh and crackle."
    h["layers"] = h["layers"] + [
        L("quench", [0.085, 1.1], -9, (-1, 1), [hp(1500), lp(10000), env(0.02, 0.12, 0.45)], start=0.11)]
    R["hit.fire"] = h

    t = cur("hit.toxin")
    t["note"] = "Toxin landing with a wet gore squirt in the splat and an acid hiss after (the hiss the design called for was missing)."
    t["layers"] = t["layers"] + [
        L("guts104", P("guts104", 0.04, 0.4), -5, (-2, 0), [hp(200), env(0, 0.05, 0.25)], start=0.013),
        L("sizzle_pan", "slice:1:23", -11, (-1, 1), [hp(1500), lp(9000), env(0.03, 0.12, 0.35)], start=0.05, len=0.6),
    ]
    R["hit.toxin"] = t
    return R


ELEMS = ["fire", "frost", "lightning", "water", "toxin", "void"]
_src = {}


def _pk_cut(rel, reg, length, pre=0.004):
    if rel not in _src:
        _src[rel] = dsp.load(catalog.local_path(rel))
    a = _src[rel]
    s0, s1 = int(reg[0] * SR), int(reg[1] * SR)
    pk = (s0 + int(np.abs(a[:, s0:s1]).max(0).argmax())) / SR
    b = max(0.0, pk - pre)
    return [round(b, 4), round(b + min(length, reg[1] - b), 4)]


def tighten(R, ev):
    """Course-stack speed (Cole 2026-12-03: element landings closer to how fast the course stacks are): every cut
    starts on its peak, decays are short, the whole hit is 0.5 s like element.apply."""
    R = copy.deepcopy(R)
    R["event"] = ev
    for L in R["layers"]:
        if "src" in L:
            if isinstance(L.get("region"), list):
                L["region"] = _pk_cut(L["src"], L["region"], 0.4)
            if L.get("regions"):
                L["regions"] = [_pk_cut(L["src"], r, 0.4) for r in L["regions"]]
            if isinstance(L.get("region"), str):
                L["len"] = min(L.get("len", 0.3), 0.28)
        for c in L.get("chain", []):
            if c.get("fx") == "env":
                c["attack"] = min(c["attack"], 0.01)
                c["hold"] = min(c["hold"], 0.04)
                c["decay"] = min(c["decay"], 0.2)
        st = L.get("start", 0.0)
        L["start"] = 0.004 if 0 < st < 0.2 and not isinstance(L.get("region"), str) else (0.03 if st else 0.0)
    R["max_len"], R["fade_out"], R["tail"] = 0.5, 0.1, 0.2
    return R


if __name__ == "__main__":
    R = build()
    for e in ELEMS:
        R["hit.%s_s" % e] = tighten(cur("hit." + e), "hit.%s_s" % e)   # current sources, made fast
        if "hit." + e in R:
            R["hit." + e] = tighten(R["hit." + e], "hit." + e)          # 2015 sources, made fast
    G_ = "Sonniss GDC 2026/"
    sparks = {"src": G_ + "344 Audio - Haunting Ambiences Vol. 5/FIRECrkl_Fire Crackling, Popping, Witch's Cauldron_344 Audio_Haunting Ambiences Vol 5.wav",
              "region": "slice:5:170", "len": 0.35, "gain_db": -5, "pitch": [1, 3], "start": 0.015,
              "chain": [hp(2500), lp(12000), env(0, 0.05, 0.25)]}   # Cole on hit.fire: "add a layer of sparks"
    for k in ("hit.fire_s", "hit.fire"):
        R[k]["layers"].append(dict(sparks))
    for k in ("hit.lightning_s", "hit.lightning"):   # Cole on hit.lightning: "too loud"
        R[k]["lufs"] = -19
        R[k]["chain"] = R[k]["chain"][:1] + [lp(7500)] + R[k]["chain"][1:]
    # Cole's picks: the fast current-source version for these, the 2015 version for lightning
    final = {"hit.lightning": R["hit.lightning"]}
    for e in ("fire", "frost", "toxin", "void", "water"):
        final["hit." + e] = dict(R["hit.%s_s" % e], event="hit." + e)
    for k in ("hit.bite", "hit.blade", "hit.lash", "hit.blunt"):
        final[k] = R[k]
    import write
    write.write(final, sys.argv[1:])
