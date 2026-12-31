#!/usr/bin/env python3
"""Who moves how: data/motions/character.json, read by MotionPlayer (Cole, 2026-12-30: "create rules for how characters move and behave, and that way I don't have
to tell you every single time if an enemy should be heavy and lumbering or swift and agile [...] build the framework from my feedback now and your understanding of
the game [...] visually assessing them and how we talk about them"). The rules are written out in docs/MOVEMENT_RULES.md.
Every figure gets one temper, worked out in this order: SEEN (looked at and set by hand), its body (rooted, flying, coiled), what the game says of it (name, lore, names
of its moves), then its weight (mass.json). Run again when figures change: python3 tools/anim/character.py [--print]"""
import json, os, re, sys, collections
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
RIGS = os.path.join(ROOT, "data", "rigs_li")

# lead: seconds it may set off before a blow's own gathering, to have time for its steps; step: length of a step in leg lengths; beat: seconds a step takes; lift: how high the foot comes, in leg lengths; sink: how far the body drops onto each step (leg
# lengths); roll: how far the trunk rocks over the standing foot (degrees); start: how the run builds (1 even, more: slow away and fastest at the blow; less: off at
# once); pace, idle: how fast its clips and its waiting run; give: how far a blow moves it; limp: one step short and one long; crouch: how low it goes (leg lengths); push: how far the heel is up as the foot leaves the floor,
# heel: how far the toes are up as it comes down (degrees; less than 0 it comes down on the ball of the foot, as one who does not want to be heard)
TEMPER = {
    "lumbering": dict(lead=0.9, step=1.12, beat=0.42, lift=0.13, sink=0.05, roll=5.0, start=1.7, pace=0.86, idle=0.68, give=0.55, push=34, heel=15),
    "stately":   dict(lead=0.5, step=0.95, beat=0.34, lift=0.09, sink=0.030, roll=1.5, start=1.15, pace=0.92, idle=0.76, give=0.7, push=30, heel=18),
    "steady":    dict(lead=0.32, step=0.95, beat=0.25, lift=0.14, sink=0.045, roll=3.0, start=1.2, pace=1.0, idle=0.95, give=1.0, push=38, heel=20),
    "swift":     dict(lead=0.12, step=1.35, beat=0.15, lift=0.22, sink=0.040, roll=3.0, start=0.75, pace=1.1, idle=1.12, give=1.15, push=48, heel=10),
    "skulking":  dict(lead=0.25, step=0.90, beat=0.20, lift=0.10, sink=0.030, roll=2.0, start=0.9, pace=1.04, idle=1.0, give=1.05, crouch=0.09, push=40, heel=-12),
    "skittering": dict(lead=0.12, step=0.55, beat=0.07, lift=0.16, sink=0.010, roll=1.0, start=0.7, pace=1.12, idle=1.25, give=1.25, push=20, heel=0),
    "shambling": dict(lead=0.5, step=0.80, beat=0.33, lift=0.07, sink=0.060, roll=6.0, start=1.35, pace=0.92, idle=0.82, give=1.0, limp=0.35, push=30, heel=7),
    "frail":     dict(lead=0.4, step=0.62, beat=0.23, lift=0.08, sink=0.025, roll=3.0, start=1.1, pace=0.95, idle=0.9, give=1.3, push=24, heel=8),
    "clockwork": dict(lead=0.4, step=0.80, beat=0.26, lift=0.16, sink=0.015, roll=0.0, start=1.0, pace=0.98, idle=0.9, give=0.8, push=30, heel=16),
    "drifting":  dict(step=9.0, beat=0.5, lift=0.0, sink=0.0, roll=0.0, start=1.0, pace=0.94, idle=0.8, give=0.9, glide=1.0),
    "flying":    dict(step=9.0, beat=0.5, lift=0.0, sink=0.0, roll=0.0, start=0.85, pace=1.06, idle=1.1, give=1.2, glide=1.0),
    "slithering": dict(step=9.0, beat=0.5, lift=0.0, sink=0.0, roll=0.0, start=0.9, pace=1.0, idle=0.9, give=0.9, glide=1.0),
    "rooted":    dict(step=0.9, beat=0.3, lift=0.1, sink=0.03, roll=2.0, start=1.0, pace=0.94, idle=0.8, give=0.5),
}
SAID = [   # what its name, lore and moves say of it: the first that fits
    ("clockwork", r"automat|clockwork|clock_|wound the|talos|\bgears?\b|gear_spider|mechan|puppet|orrery|cuckoo"),
    ("drifting", r"\bghost|wraith|spirit\b|shade\b|apparition|\bfloats?\b|hover|\bshrouds?\b|phantom|spectre"),
    ("skittering", r"spider|roach|beetle|\brats?\b|\bmice|\blice|imp\b|crab|scorpion|\bants?\b|antlion|termite|weasel|centipede|mantis|salamander"),
    ("swift", r"\bhounds?\b|\bwolf|wolves|\bcat\b|\bhare\b|\bfox|\bdeer|\bstag\b|\bfalcon|berserk|duelist|dancer|courier|runner|leaps?\b|pounc|sprint|harpy|lapdog|mastiff|\bswan\b|monkey"),
    ("skulking", r"highwayman|thief|thieves|robb|stalk|lurk|poach|ambush|assassin|smuggl|creep|sneak|hunter|catcher|wrecker\b|cut-?throat"),
    ("lumbering", r"brute|ogre|troll|giant|golem|colossus|titan|\bbull\b|\box\b|mammoth|walrus|\bbear\b|butcher|swollen|hauler|heaver|anchor|\btoad\b|boar|tortoise|whale|jotun|draugr|thane|sledge|\bcow\b|dray"),
    ("shambling", r"drowned|thrall|husk|corpse|rotting|\brot\b|leper|stagger|lurch|plague|bog body|starved|scalded|boiled|frostbit|hollow|the dead|risen|limp"),
    ("frail", r"\bchild|orphan|\bboy\b|\bgirl\b|grandmother|\bhag\b|old woman|old man|crone|beggar|penitent|pilgrim|novice|elderly|cripple"),
    ("stately", r"\bknight|\bking\b|\bqueen|\blady\b|\blord\b|abbess|abbot|bishop|priest|chaplain|deacon|saint|confessor|inquisitor|jarl|countess|patroness|herald|porter of heaven|halberdier|warden|seraph|judge|captain|matron|mistress|physic|steward|skald|sentry|marine|guard\b"),
]
SEEN = {   # looked at, one by one (2026-12-30), where the words or the weight gave the wrong answer
    "bulwark": "lumbering", "duelist": "swift", "elementalist": "stately", "alchemist": "steady", "hexweaver": "skulking", "oracle": "stately", "vessel": "stately", "billman": "steady", "pursuivant": "steady",
    "thrall": "shambling", "barnacle_knight": "lumbering", "siren": "slithering",
    **dict.fromkeys("courier charred_destrier gate_mastiff lead_dog glacier_wolverine berserker pond_swan snow_hare storm_shade flower_strewer ladys_fool mantis_duelist".split(), "swift"),
    **dict.fromkeys("abbess antlered_mother silence_stag old_heron horologist recording_angel questioner tithe_reeve twin_seeress voiceless_chief thunder_seraph fallen_angel herald_of_heaven coven_mother stilt_fowler star_lighter physic_of_the_waters porter_of_heaven censer_deacon barrow_chaplain skald patroness".split(), "stately"),
    **dict.fromkeys("pearl_diver pale_hunter frost_selkie familiar hypocaust_stoker gas_burner highwayman dowser mole_catcher eel_catcher frog_catcher rat_catcher leech_barber wrecker".split(), "skulking"),
    **dict.fromkeys("anvil_titan barrow_mason barrow_thane cyclops_smith cauldron_bearer faggot_bearer pest_house_watchman ship_breaker shrine_bearer speculum_bearer strigil_master warden crab galvanic_beetle pyre_knight skywreck_knight green_lion powder_ogre the_swollen".split(), "lumbering"),
    **dict.fromkeys("barrow_draugr ash_penitent mold_wight spore_deer puppet_host slag_slave struck_shepherd stopped_pilgrim bellringer rot_witch sin_eater".split(), "shambling"),
    **dict.fromkeys("bellows_sister rodwarden the_gardener timberman frozen_whaler ships_surgeon automaton_tender wire_drawer beekeeper fleet_marine ephemeris_clerk lighthouse_keeper lamp_room_girl mead_bearer nail_wife obsidian_maiden orchard_picker road_warden sailmaker scold tinker turf_wife weighman drum_seer mounted_overseer".split(), "steady"),
    **dict.fromkeys("ash_pardoner choirboy old_sexton recanter fen_hag votive_pilgrim pit_boy".split(), "frail"),
    **dict.fromkeys("clock_sentry talos_sentinel rime_colossus gear_spider bronze_automaton".split(), "clockwork"),
    **dict.fromkeys("crypt_rats rift_crawler road_centipede pit_crawler kettle_crab tide_crab brood_mother venom_spider fuse_imp salamander".split(), "skittering"),
    **dict.fromkeys("throne_lion blight_dryad capstan_gang hearth_grandmother iron_bull lady_of_the_bower silent_singers spire_termites hush_child court_fool cicada_under_the_road hive_queen fourfold_beast frozen_saint antlion mould_sitter rock_octopus root_horror scarecrow burning_lung stilled_college grave_worm lamprey".split(), "rooted"),
    **dict.fromkeys("weeping_nun miasma_matriarch rime_shade weigher_of_souls steam_nymph steam_wraith spark_swarm".split(), "drifting"),
    **dict.fromkeys("scorched_doves belfry_bats undercroft_bats moth_witch putto pyre_seraph lantern_gnats storm_petrels harpy_matron".split(), "flying"),
    **dict.fromkeys("blight_snails leech_swarm sea_lice bath_leech".split(), "slithering"),
}


def plan(j):      # as Motion.body_plan says it, near enough
    B = j["bones"]; words = {w.rstrip("0123456789") for b in B for w in b.split("_")}
    root = next((b for b in B if B[b].get("parent") is None), "")
    rooted = any(w.rstrip("0123456789") in "floor base throne pool hole heap mound nest plinth pedestal shaft hull sea water road mill case pier stake web hall spire disc wheel stack ice firebox curtain lap swing".split() for w in root.split("_"))
    p = "humanoid" if "upperarm" in words else "flier" if "wing" in words else "beast" if words & {"leg", "claw"} and not words & {"seg", "tentacle"} else "coil" if words & {"seg", "tentacle", "coil", "arm", "neck", "tail"} else "mass"
    return p, rooted and p != "flier", ("thigh_n" in B or "leg_fn_1" in B or any(b.startswith("leg") for b in B))


def main():
    en = json.load(open(os.path.join(ROOT, "data", "enemies.json"))); mass = json.load(open(os.path.join(ROOT, "data", "motions", "mass.json")))["rigs"]
    out = {}
    for f in sorted(os.listdir(RIGS)):
        k = f[:-5]
        if k.startswith("rest_"): continue
        j = json.load(open(os.path.join(RIGS, f)))
        if "bones" not in j: continue
        e = en.get(k, {}); m = mass.get(k, 1.0); p, rooted, legs = plan(j); base = k.split("__")[0]
        name = (k.replace("_", " ") + " " + e.get("name", "")).lower(); rest = (e.get("lore", "") + " " + " ".join(i["name"] for i in e.get("intents", {}).values())).lower()
        t, why = None, ""
        if k in SEEN or base in SEEN: t, why = SEEN.get(k, SEEN.get(base)), "seen"
        elif rooted or "immovable" in e.get("flags", []): t, why = "rooted", "sits or stands fast"
        elif p == "flier" and not re.search(r"swan|heron|gulls_walk", k): t, why = "flying", "wings"
        elif p == "coil": t, why = "slithering", "no legs"
        else:
            for src, txt in (("name", name), ("lore", rest)):
                for q, r in SAID:
                    w = re.search(r, txt)
                    if w: t, why = q, "%s: %s" % (src, w.group(0)); break
                if t: break
            if not t: t, why = ("lumbering", "weight") if m >= 2.0 else ("swift", "beast") if p == "beast" and m < 1.6 else ("steady", "nothing said")
            elif t in ("swift", "skulking", "steady") and m >= 2.3: t, why = "lumbering", why + ", but heavy"
            elif t == "stately" and m >= 2.6: t, why = "lumbering", why + ", but heavy"
            elif t == "lumbering" and m < 1.0: t, why = "steady", why + ", but light"
        if not legs and why != "seen" and t not in ("rooted", "flying", "slithering", "drifting"): t, why = "drifting", why + "; no legs to be seen"
        out[k] = {"temper": t, "why": why}
    json.dump({"note": "made by tools/anim/character.py; the rules are in docs/MOVEMENT_RULES.md", "tempers": TEMPER, "rigs": out}, open(os.path.join(ROOT, "data", "motions", "character.json"), "w"), indent=0)
    c = collections.defaultdict(list)
    for k, v in out.items(): c[v["temper"]].append((k, v["why"], mass.get(k)))
    for t in c:
        print(t, len(c[t]))
        if "--print" in sys.argv: print("   ", "; ".join("%s (%s, %s)" % q for q in c[t]))


main()
