"""Ward pass (playtest 2026-11-30): Block and Armor no longer stop Burn or Static, so Ward is the defence against
courses, and foes that work magic should raise it. Martial foes (knights, beasts, labourers) get none.

Run after any rebuild of data/enemies.json:   python3 tools/content/ward_pass.py
Idempotent: a foe already given its Ward is left alone.

SELF: the caster folds Ward into an existing move (its defend move if it has one, else its first spell, else its
      first attack), self-only.
SUPPORT: priests and support casters gain a new move that wards the weakest ally (themselves when alone), used
      every third round."""
import json, os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PATH = os.path.join(ROOT, "data", "enemies.json")

SELF = [
    # foes: witches, shades, spirits, elemental beings, seers
    "siren", "moth_witch", "candle_wraith", "rime_shade", "storm_shade", "steam_wraith", "fen_hag", "frozen_saint",
    "star_lighter", "starless_eye", "steam_nymph", "aurora_moth", "salamander", "familiar", "herald_of_heaven",
    "sin_eater", "dowser", "silent_singers", "choir_of_eyes", "ephemeris_clerk",
    # elites: witches, seeresses, angels, course-born things
    "rot_witch", "twin_seeress", "unburnt_inquisitor", "the_gardener", "frost_selkie", "horologist", "blight_dryad",
    "pyre_seraph", "thunder_seraph", "recording_angel", "weigher_of_souls", "rift_leviathan", "bellows_sister",
    # rulers whose power is a course or a rite
    "mother_of_brine", "antlered_mother", "hearth_grandmother", "saint_unending", "shattered_god", "storm_catcher",
    "great_refractor", "lady_of_the_bower", "confessor", "cold_star", "stilled_college", "the_shrouds", "wind_seller",
    "mire_mother", "sleeper_under_the_hold", "bell_below", "procession",
    # second pass (2026-12-17, the Pursuivant's quarry): at least five warded foes in every world, about a hundred in all
    "drowned_drummer", "drowned_merchant", "storm_harpy", "strand_wife", "lighthouse_keeper", "thunder_whale",
    "barrow_draugr", "mold_wight", "barrow_king", "rat_king", "ships_surgeon", "icewed_captain", "leviathan_ice",
    "arc_smith", "spark_swarm", "wire_drawer", "crucible", "struck_shepherd", "hive_queen", "cicada_under_the_road",
    "brimstone_toad", "miasma_matriarch", "burning_lung", "bath_mistress", "simmering_matron", "fire_setter",
    "riven_jarl", "turf_wife", "old_heron", "speculum_bearer", "rodwarden", "last_hour", "flower_strewer", "green_lion",
]
SUPPORT = [
    # priests and the devout: they ward the line
    "weeping_nun", "choirboy", "censer_deacon", "ash_pardoner", "canary_priest", "lustral_priest",
    "physic_of_the_waters", "abbess", "barrow_chaplain", "shrine_bearer", "coven_mother", "drum_seer",
    "votive_pilgrim", "skald",
]
# magical elites and rulers that come into the fight already warded (2026-12-17): "ward" on the foe, a fixed amount,
# not scaled by Threat. Ward stops only magical damage, as everywhere.
START = ["twin_seeress", "unburnt_inquisitor", "pyre_seraph", "thunder_seraph", "recording_angel", "strand_wife",
         "confessor", "saint_unending", "shattered_god", "cold_star", "lady_of_the_bower", "mother_of_brine"]
START_AMOUNT = {"elite": 5, "boss": 8}
AMOUNT = {"foe": 2, "elite": 3, "boss": 4}
SUPPORT_AMOUNT = {"foe": 3, "elite": 4, "boss": 4}


def has_ward(e):
    return any(f.get("t") == "ward" for i in e["intents"].values() for f in i["fx"])


def fold(e, n):
    ints = e["intents"]
    order = ([k for k, i in ints.items() if i["kind"] == "defend"] +
             [k for k, i in ints.items() if i["kind"] in ("buff", "heal", "debuff", "summon")] +
             [k for k, i in ints.items() if i["kind"] == "attack"] + list(ints))
    k = order[0]
    i = ints[k]
    i["fx"].append({"t": "ward", "n": n, "to": "self"})
    i["text"] = i.get("text", "") + ("; " if i.get("text") else "") + "gains %d Ward" % n


def support(e, n):
    e["intents"]["ward_ally"] = {"name": "Warding Rite", "kind": "buff", "target": "ally_lowest",
                                 "fx": [{"t": "ward", "n": n}], "text": "%d Ward to its weakest ally" % n}
    ai = e.get("ai", [])
    rule = {"use": "ward_ally", "every": 3, "offset": 1}
    e["ai"] = ai[:-1] + [rule] + ai[-1:] if ai else [rule]


def main():
    E = json.load(open(PATH))
    done = []
    for k in SELF + SUPPORT:
        assert k in E, k
        e = E[k]
        if has_ward(e):
            continue
        tier = e.get("tier", "foe")
        if k in SUPPORT:
            support(e, SUPPORT_AMOUNT[tier])
        else:
            fold(e, AMOUNT[tier])
        done.append(k)
    for k in START:
        E[k]["ward"] = START_AMOUNT[E[k]["tier"]]
    open(PATH, "w").write(json.dumps(E, indent=0, ensure_ascii=True))
    print("warded %d foes: %s" % (len(done), ", ".join(done)))


if __name__ == "__main__":
    main()
