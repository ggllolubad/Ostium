"""Builds data/audio_events.json, the single inventory of every sound Ostium can play.

The game reads it through the Audio autoload. Event ids are dotted and fall back by dropping their last
segment, so "conj.fire+frost" plays "conj" until a specific sound exists, and "card.bm_thrust"
plays "card.play" (via the "fallback" field): one sound for every card played, whoever plays it.

Hand edits belong in tools/audio/events_overrides.json (merged last), never in the generated file.
Run: python3 tools/audio/build_events.py
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import config  # noqa: E402

DATA = os.path.join(config.REPO, "data")


def load(name):
    with open(os.path.join(DATA, name), encoding="utf-8") as f:
        return json.load(f)


ELEMENTS = ["fire", "frost", "lightning", "water", "toxin", "void"]
REACTIONS = {
    "fire+frost": "Thermal Shock", "fire+lightning": "Plasma", "fire+water": "Scald", "fire+toxin": "Combust",
    "fire+void": "Hollow Flame", "frost+lightning": "Lockdown", "frost+water": "Freeze", "frost+toxin": "Cryo-rot",
    "frost+void": "Absolute Zero", "lightning+water": "Electrocute", "lightning+toxin": "Neurotoxin",
    "lightning+void": "Discharge", "toxin+water": "Toxic Pool", "void+water": "Drown", "toxin+void": "Blight",
}
HUB_ROOMS = ["smithy", "infirmarium", "almonry", "cellarium", "sacristy", "scriptorium", "chapter", "guesthouse"]
ATTACK_KINDS = ["swing", "cleave", "slam", "thrust", "stab", "bite", "claw", "pinch", "grab", "lash", "throw",
                "cast", "wail", "ring", "raise", "reel"]

# Per-world acoustic space for the SFX and Ambience buses (Godot AudioEffectReverb values, 0..1).
# room: size, damp: high damping (darker), wet: send level, eq_low/eq_high: dB tilt on the world bus.
WORLD_SPACE = {
    "drowned":  {"room": 0.92, "damp": 0.85, "wet": 0.34, "eq_low": 2.0, "eq_high": -6.0, "note": "sunken cathedral, muffled and huge"},
    "rime":     {"room": 0.70, "damp": 0.30, "wet": 0.22, "eq_low": 0.0, "eq_high": 1.0, "note": "glacier halls, bright ice"},
    "foundry":  {"room": 0.65, "damp": 0.45, "wet": 0.20, "eq_low": 1.5, "eq_high": 0.0, "note": "metal forge interior"},
    "baths":    {"room": 0.75, "damp": 0.35, "wet": 0.30, "eq_low": 0.0, "eq_high": 0.5, "note": "tiled bathhouse, splashy and bright"},
    "pits":     {"room": 0.55, "damp": 0.70, "wet": 0.18, "eq_low": 1.0, "eq_high": -2.0, "note": "mine shafts, close rock"},
    "pyre":     {"room": 0.88, "damp": 0.55, "wet": 0.30, "eq_low": 1.0, "eq_high": -1.0, "note": "burnt cathedral"},
    "spire":    {"room": 0.80, "damp": 0.25, "wet": 0.24, "eq_low": -1.0, "eq_high": 1.5, "note": "stone observatory, ticking metal"},
    "fleet":    {"room": 0.45, "damp": 0.40, "wet": 0.14, "eq_low": 0.5, "eq_high": 0.0, "note": "ship decks and holds, open air on ice"},
    "barrow":   {"room": 0.40, "damp": 0.75, "wet": 0.20, "eq_low": 1.0, "eq_high": -2.5, "note": "tight burial chambers"},
    "silence":  {"room": 0.98, "damp": 0.90, "wet": 0.12, "eq_low": -2.0, "eq_high": -4.0, "note": "tundra, swallowed sound"},
    "coast":    {"room": 0.35, "damp": 0.50, "wet": 0.10, "eq_low": 1.0, "eq_high": 0.0, "note": "open cliffs, wind and surf"},
    "hive":     {"room": 0.50, "damp": 0.60, "wet": 0.18, "eq_low": 0.0, "eq_high": -1.0, "note": "waxy comb chambers"},
    "sky":      {"room": 0.95, "damp": 0.20, "wet": 0.28, "eq_low": -1.0, "eq_high": 2.0, "note": "floating ruins, vast and airy"},
    "mire":     {"room": 0.30, "damp": 0.80, "wet": 0.12, "eq_low": 1.5, "eq_high": -3.0, "note": "fen, dead outdoor air"},
    "garden":   {"room": 0.40, "damp": 0.70, "wet": 0.16, "eq_low": 0.5, "eq_high": -2.0, "note": "overgrown hedges, soft"},
    "abbey":    {"room": 0.60, "damp": 0.60, "wet": 0.18, "eq_low": 0.0, "eq_high": -1.0, "note": "cloister garth and shops"},
    # the crypt beneath the church (data/crypt.json), audio only: close coursed-stone vaults, dry and dark
    "crypt":    {"room": 0.50, "damp": 0.72, "wet": 0.22, "eq_low": 1.0, "eq_high": -3.0, "note": "crypt under the church, close stone vaults"},
}

# Creature voice families, guessed from names. Unmatched creatures default to human_male. Reviewed by hand
# through events_overrides.json ("creatures": {"key": "family"}).
VOICE_RULES = [
    ("construct", r"automaton|talos|clock|gear|sentry|colossus|titan|crucible|anvil|bell below|powder mill|great copper|refractor|wheel of thrones|broadside|stilled college|last hour|dead-cart|stilt hall"),
    ("celestial", r"seraph|angel|putto|herald|choir of eyes|shattered god|starless eye|cold star|recording|weigher|porter of heaven|saint unending|fourfold"),
    ("insect", r"beetle|roach|wasp|termite|spider|antlion|mantis|centipede|moth|gnat|lice|drone|hive queen|cicada|brood|swarm|procession"),
    ("vermin", r"\brat|rats\b|lemming|leech|worm|snail|lamprey|eel|adder|toad|frog|crawler"),
    ("aquatic", r"crab|octopus|grasping deep|leviathan|whale|orca|walrus|kraken|selkie|mother of brine"),
    ("bird", r"hawk|gull|petrel|heron|dove|swan|bats\b|harpy"),
    ("canine", r"wolf|hound|mastiff|dog\b|lapdog|wolverine|cinder hound"),
    ("beast", r"\bbear\b|bull|boar|\box\b|sow|mammoth|horse|destrier|mule|deer|stag|lion|cow|hare|tortoise|monkey|cat\b|familiar"),
    ("elemental", r"imp\b|salamander|spark|steam|fuse|burning lung|storm shade|storm-catcher|rift"),
    ("fungal", r"root horror|fungal|spore|dryad|antlered mother|green lion|scarecrow"),
    ("undead", r"draugr|wight|thrall|corpse|bog body|wraith|shade|hollow|bloated|swollen|drowned|frozen saint|rimeburnt|gibbeted|sleeper|unending|stopped pilgrim|husk|barrow king"),
    ("giant", r"ogre|troll|j.tun|brute|firstbreaker|anvil titan"),
    ("human_female", r"witch|hag|nun|matriarch|mother|wife|mistress|matron|countess|lady\b|lady of|girl|seeress|sister|abbess|patroness|grandmother|maiden|nymph|siren|scold|queen|bride|bower|strewer"),
]


def voice_family(name: str) -> str:
    n = name.lower()
    for fam, rx in VOICE_RULES:
        if re.search(rx, n):
            return fam
    return "human_male"


# Which callings speak with a woman's voice (Cole, 2026-12-03); every other calling uses the man's.
HERO_VOICES = {"oracle": "female", "hexweaver": "female"}


def ev(bus, desc, tier, **kw):
    e = {"bus": bus, "desc": desc, "tier": tier, "files": [], "vol_db": 0.0, "pitch": [0.96, 1.04],
         "vol_jitter_db": 1.5, "max_poly": 4, "cooldown": 0.03}
    e.update(kw)
    return e


def build():
    cards = load("cards.json")
    enemies = load("enemies.json")
    worlds = load("worlds.json")
    heroes = load("heroes.json")
    E = {}

    # --- combat: hits and defence
    E["hit"] = ev("SFX", "generic hit", 1)
    E["hit.physical"] = ev("SFX", "physical damage landing (body impact)", 1)
    for wc, d, fb in [("fist", "a fist, or anything soft and close", "hit.physical"), ("hammer", "hammer, mace, bell or shovel: iron that rings", "hit.physical"),
                      ("staff", "staff, pole or club: hollow wood", "hit.physical"), ("crush", "a giant, a great beast or a falling weight", "hit.physical"),
                      ("sword", "sword: a slice that rings", "hit.physical"), ("axe", "axe or cleaver: a chop that stops dead", "hit.physical"),
                      ("dagger", "dagger, needle or rapier", "hit.physical"), ("spear", "spear, pike, harpoon or arrow", "hit.physical"),
                      ("bite", "jaws", "hit.physical"), ("swarm", "a swarm: many tiny bites", "hit.physical"), ("claw", "claws", "hit.physical"),
                      ("pincer", "pincers, mandibles or shears", "hit.physical"), ("lash", "whip, chain or cable", "hit.physical"),
                      ("tentacle", "tentacle, tongue or wet tail", "hit.physical")]:
        E["hit." + wc] = ev("SFX", "physical hit by %s (the striker's kind; heavy hits play lower and louder)" % d, 1, fallback=fb)
    E["hit.blunt"] = ev("SFX", "a wooden thud: the spoils box being prised open", 1, fallback="hit.physical")
    E["hit.bill"] = ev("SFX", "the Billman's bill landing: a heavy polearm chop", 1, fallback="hit.axe")
    E["hit.bolt"] = ev("SFX", "the Pursuivant's crossbow bolt striking home", 1, fallback="hit.spear")
    E["hit.blocked"] = ev("SFX", "damage fully absorbed by Block", 1)
    E["hit.zero"] = ev("SFX", "attack that deals nothing (dull thud)", 2)
    for el in ELEMENTS:
        E["hit." + el] = ev("SFX", "%s damage landing" % el, 1)
    E["block.gain"] = ev("SFX", "gaining Block (shield raised, chain/leather)", 1)
    E["armor.gain"] = ev("SFX", "gaining Armor plating", 2)
    E["armor.break"] = ev("SFX", "a foe loses Armor (a strap snaps, a plate scrapes loose)", 2)
    E["ward.gain"] = ev("SFX", "gaining Ward (holy/arcane hum)", 1)
    E["ward.negate"] = ev("SFX", "Ward negating course stacks", 2)
    E["dodge"] = ev("SFX", "a dodge (whoosh past)", 2)
    E["riposte"] = ev("SFX", "riposte counter-strike", 2)
    E["thorns"] = ev("SFX", "thorns pierce the attacker", 2)
    E["shatter"] = ev("SFX", "frozen target shatters", 2)
    E["heal"] = ev("SFX", "healing", 1)
    E["stress.gain"] = ev("SFX", "stress rising (dread sting)", 1)
    E["stress.relief"] = ev("SFX", "stress shed", 2)
    E["deaths_door"] = ev("SFX", "a hero reaches Death's Door (heartbeat, ampoule cracks)", 1, max_poly=1)
    E["death.hero"] = ev("SFX", "a hero dies", 1, max_poly=1)
    E["death.foe"] = ev("SFX", "a foe falls (body drop)", 1)
    E["move"] = ev("SFX", "ranks shift (footsteps, armor shuffle)", 2)
    E["summon"] = ev("SFX", "a creature is summoned", 2)
    E["fizzle"] = ev("SFX", "an action fizzles", 2)
    E["stun"] = ev("SFX", "unit stunned / loses its action", 2)
    E["frozen"] = ev("SFX", "unit frozen solid, loses its action", 2)
    E["phase"] = ev("SFX", "a ruler changes phase", 1, max_poly=1)

    # --- courses and Conjunctions
    for el in ELEMENTS:
        E["element.apply." + el] = ev("SFX", "%s course stacks land on a unit" % el, 1)
    E["element.volatile"] = ev("SFX", "Volatile course lands (crackle)", 2)
    E["conj"] = ev("SFX", "any Conjunction (generic)", 1, max_poly=2)
    for k, nm in REACTIONS.items():
        E["conj." + k] = ev("SFX", "Conjunction: %s (%s)" % (nm, k.replace("+", " + ")), 1, max_poly=2)

    # --- statuses (fall back to status.buff / status.debuff)
    buffs = ["dodge", "might", "anchor", "thorns", "momentum", "focus", "charge", "thrift", "regen", "taunt",
             "fortify", "empower", "riposte"]
    debuffs = ["bleed", "hex", "mark", "vulnerable", "stun", "doom", "lockdown", "blight", "neuro"]
    E["status"] = ev("SFX", "any status change", 2)
    E["status.buff"] = ev("SFX", "a buff applied", 2)
    E["status.debuff"] = ev("SFX", "a debuff applied", 2)
    for s in buffs:
        E["status." + s] = ev("SFX", "%s applied" % s.capitalize(), 3, fallback="status.buff")
    for s in debuffs:
        E["status." + s] = ev("SFX", "%s applied" % s.capitalize(), 3, fallback="status.debuff")
    E["status.spanned"] = ev("SFX", "the Pursuivant's crossbow Spanned (windlass, string into the nut)", 2, fallback="status.buff")
    E["confess"] = ev("SFX", "a foe Confesses to a course", 2)
    E["affliction"] = ev("SFX", "a hero breaks under stress (affliction)", 1, max_poly=1)
    E["virtue"] = ev("SFX", "a hero rises to a virtue", 1, max_poly=1)

    # --- actions (wind-ups and swings by rig attack kind; casts by course)
    E["act"] = ev("SFX", "any action wind-up", 1)
    for k in ATTACK_KINDS:
        E["act." + k] = ev("SFX", "%s motion (whoosh/wind-up)" % k, 2)
    E["act.block"] = ev("SFX", "raising a shield", 2)
    E["act.bill"] = ev("SFX", "the Billman's long bill thrust or brought round (main.gd CLIP_SOUNDS)", 2, fallback="act.swing")
    E["act.hook"] = ev("SFX", "the Billman's hook catching a foe and hauling", 2, fallback="act.grab")
    E["act.bolt"] = ev("SFX", "the Pursuivant's crossbow let off", 2, fallback="act.thrust")
    for el in ELEMENTS:
        E["cast." + el] = ev("SFX", "casting a %s spell (charge-up)" % el, 1)
    E["cast"] = ev("SFX", "casting (no course)", 1)
    E["projectile"] = ev("SFX", "a projectile in flight", 2)
    for el in ELEMENTS:
        E["travel." + el] = ev("SFX", "a %s spell crossing to its target" % el, 2, fallback="projectile")
    E["intent.attack"] = ev("SFX", "foe telegraphs an attack", 3)
    E["intent.buff"] = ev("SFX", "foe buffs", 3)
    E["intent.debuff"] = ev("SFX", "foe curses", 3)

    # --- cards and the Ordo
    E["card.hover"] = ev("UI", "hovering a card in hand (paper)", 1, cooldown=0.04, vol_db=-6.0, max_poly=2)
    E["card.pick"] = ev("UI", "picking up a card", 1)
    E["card.queue"] = ev("UI", "card placed into the Ordo", 1)
    E["card.unqueue"] = ev("UI", "card removed from the Ordo", 1)
    E["card.reorder"] = ev("UI", "Ordo slot moved", 2)
    E["card.invalid"] = ev("UI", "card can't be played (not enough vigour, wrong rank)", 1)
    E["card.draw"] = ev("UI", "cards drawn at round start (shuffle/riffle)", 1, max_poly=2)
    E["card.play"] = ev("SFX", "any card resolves: the one sound for every hero (Cole, 2026-12-24)", 1)
    E["ordo.commit"] = ev("UI", "committing the Ordo (seal stamp)", 1, max_poly=1)
    E["vigour.spend"] = ev("UI", "vigour spent", 2)
    E["course.pick"] = ev("UI", "picking a course for attunement", 2)
    E["round.start"] = ev("SFX", "new round begins", 1, max_poly=1)
    E["victory"] = ev("SFX", "fight won (stinger)", 1, max_poly=1)
    E["defeat"] = ev("SFX", "company wiped (stinger)", 1, max_poly=1)
    E["reward.card"] = ev("UI", "taking a card reward", 2)
    E["reward.ostia"] = ev("UI", "Ostia gained (coins)", 1)

    # per-card signatures: tier 4, empty until a card gets its own sound
    for cid, c in cards.items():
        E["card." + cid] = ev("SFX", "card: %s" % c.get("name", cid), 4, fallback="card.play")

    # --- UI generic (every Button gets these automatically)
    E["ui.hover"] = ev("UI", "hovering any button (soft parchment tick)", 1, cooldown=0.05, vol_db=-8.0, max_poly=2)
    E["ui.press"] = ev("UI", "pressing any button (quill tap / wax click)", 1, max_poly=2)
    E["ui.back"] = ev("UI", "back / close", 1)
    E["ui.open"] = ev("UI", "a panel or sheet opens (parchment unfurl)", 1)
    E["ui.close"] = ev("UI", "a panel closes", 1)
    E["ui.tab"] = ev("UI", "switching tabs (page turn)", 2)
    E["ui.error"] = ev("UI", "refused action", 1)
    E["ui.tooltip"] = ev("UI", "keyword tooltip appears", 3, vol_db=-12.0)
    E["ui.toggle"] = ev("UI", "a toggle / option changed", 2)

    # --- hub and shops
    E["hub.building.hover"] = ev("UI", "hovering a building in the garth (outline appears)", 1, cooldown=0.08)
    E["hub.building.enter"] = ev("SFX", "entering a building (door, footsteps)", 1)
    for r in HUB_ROOMS:
        E["hub.building.enter." + r] = ev("SFX", "entering %s" % r, 3)
    E["hub.hero.select"] = ev("UI", "selecting a hero in the garth", 1)
    E["hub.church"] = ev("SFX", "entering the church toward the doors", 1)
    E["shop.gold"] = ev("UI", "a gold coin landing on wood", 1, max_poly=12, cooldown=0.004)   # single pieces, takes: coins.py; UiFeel.money_sound puts a sum together
    E["shop.ostia"] = ev("UI", "an ostia wafer of fired clay landing on wood", 1, max_poly=12, cooldown=0.004)
    E["hub.hero.hover"] = ev("UI", "hovering a hero in the garth", 2, cooldown=0.08, fallback="hub.building.hover")
    E["hub.building.exit"] = ev("SFX", "leaving a building back to the garth", 2, fallback="hub.building.enter")
    E["shop.cant_afford"] = ev("UI", "not enough Ostia", 1)
    E["forge.upgrade"] = ev("SFX", "Smithy: hammer on anvil, upgrade", 1)
    E["infirmary.treat"] = ev("SFX", "Infirmarium: treatment (bandage, salve)", 1)
    E["recruit"] = ev("SFX", "Chapter House: a recruit joins", 2)
    E["levelup"] = ev("SFX", "hero levels up", 1)

    # --- map, doors, run layer
    E["door.open"] = ev("SFX", "a world door opens (heavy stone, the world breathes out)", 1, max_poly=1)
    E["door.unlock"] = ev("SFX", "a new door unlocks", 1, max_poly=1)
    E["map.node.hover"] = ev("UI", "hovering a map node", 1, cooldown=0.06, vol_db=-6.0)
    E["map.node.select"] = ev("UI", "choosing a map node (ink mark)", 1)
    E["map.travel"] = ev("SFX", "the company travels to the next node (footsteps)", 1)
    E["camp.rest"] = ev("SFX", "camp: rest (fire crackle)", 2)
    E["event.open"] = ev("UI", "an event page opens", 2)
    E["relic.gain"] = ev("UI", "relic or gear gained", 2)

    # --- creature voices: per family, three moments
    E["voice"] = ev("Voice", "any creature voice", 2, vol_db=-3.0)
    creatures = {}
    for key, c in enemies.items():
        creatures[key] = voice_family(c.get("name", key))
    fams = sorted(set(creatures.values()))
    for f in fams:
        for m in ["attack", "hurt", "death", "idle"]:
            E["voice.%s.%s" % (f, m)] = ev("Voice", "%s creature %s vocal" % (f.replace("_", " "), m), 2, vol_db=-3.0,
                                           pitch=[0.92, 1.08])
    for m in ["attack", "hurt", "death"]:
        E["voice.hero.%s" % m] = ev("Voice", "hero %s vocal (grunt)" % m, 2, vol_db=-4.0, pitch=[0.94, 1.06])
        # Cole (2026-12-03): heroes voice as men or women by calling (HERO_VOICES), so a man never uses a woman's sound
        for sx in ("male", "female"):
            E["voice.hero_%s.%s" % (sx, m)] = ev("Voice", "%s hero %s vocal" % (sx, m), 2, vol_db=-4.0,
                                                pitch=[0.94, 1.06], fallback="voice.hero.%s" % m)

    E["voice.hero_male.cast"] = ev("Voice", "male hero casting: a murmured incantation", 2, vol_db=-4.0, pitch=[0.94, 1.06])
    for h in heroes:   # every hero has a voice of their own (tools/audio/voices); the shared ones stand in for what is not picked yet
        sx = "hero_" + HERO_VOICES.get(h, "male")
        for m, d in [("attack", "a blow"), ("cast", "a spell, mumbled"), ("hurt", "hurt"), ("death", "dying")]:
            E["voice.%s.%s" % (h, m)] = ev("Voice", "the %s's own voice: %s" % (h.capitalize(), d), 2, vol_db=-2.0, pitch=[0.96, 1.04], vol_jitter_db=1.0,
                                           fallback="voice.%s.%s" % (sx, "attack" if m == "cast" and sx == "hero_female" else m))

    # --- ambience and music (looping, handled by the director's crossfading players)
    E["amb.abbey"] = ev("Ambience", "the garth: wind over stone, birds, brazier (no bell: it fell into the Drowned Kingdom)", 1, loop=True)
    for r in HUB_ROOMS:
        E["amb.abbey." + r] = ev("Ambience", "inside %s" % r, 3, loop=True, fallback="amb.abbey")
    E["amb.doors"] = ev("Ambience", "the church of doors", 2, loop=True, fallback="amb.abbey")
    for wk, w in worlds.items():
        E["amb." + wk] = ev("Ambience", "%s: %s" % (w["name"], w["blurb"]), 1, loop=True)
    # Cole (2026-12-03): ambience for everything, as with the music. Every fight room is its world heard in that
    # room; the merchant, shrines and camps are the world with the stop's own sounds. Each falls back to the world.
    room_world = {}
    for r in load("encounters.json")["rooms"]:
        if r.get("room") and r.get("world"):
            room_world.setdefault(r["room"], r["world"])
    for f in sorted(os.listdir(os.path.join(DATA, "rooms"))):
        rk = f[:-5]
        wk = room_world.get(rk) or (rk.split("_")[0] if rk.split("_")[0] in worlds else "drowned")
        E["amb.room." + rk] = ev("Ambience", "fight room %s (%s)" % (rk, wk), 3, loop=True, fallback="amb." + wk)
    for stop in ("merchant", "shrine", "camp"):
        for wk in worlds:
            E["amb.%s.%s" % (stop, wk)] = ev("Ambience", "%s in %s" % (stop, wk), 3, loop=True, fallback="amb." + wk)
    E["mus.title"] = ev("Music", "title screen", 2, loop=True)
    E["mus.abbey"] = ev("Music", "abbey hub", 2, loop=True)
    E["mus.doors"] = ev("Music", "the church of doors", 2, loop=True, fallback="mus.abbey")
    E["mus.map"] = ev("Music", "map (generic)", 2, loop=True)
    E["mus.combat"] = ev("Music", "combat (generic)", 2, loop=True)
    E["mus.elite"] = ev("Music", "elite fight", 2, loop=True, fallback="mus.combat")
    E["mus.boss"] = ev("Music", "ruler fight", 2, loop=True, fallback="mus.combat")
    # Cole (2026-12-03): every shop, event, elite and ruler gets its own music. Each falls back to the broader piece
    # (ruler -> its world's rulers -> any ruler -> combat; a world's merchant -> any merchant -> the map), so the
    # game always has something to play while the pieces are written.
    for r in HUB_ROOMS:
        E["mus.abbey." + r] = ev("Music", "inside %s" % r, 3, loop=True, fallback="mus.abbey")
    PLACES = {"event": "an event on the road", "merchant": "the merchant's stall", "shrine": "a shrine",
              "camp": "a field camp or waypoint camp"}
    for p, d in PLACES.items():
        E["mus." + p] = ev("Music", d, 2, loop=True, fallback="mus.map")
    for wk in worlds:
        E["mus.map." + wk] = ev("Music", "map in %s" % wk, 3, loop=True, fallback="mus.map")
        E["mus.combat." + wk] = ev("Music", "combat in %s" % wk, 3, loop=True, fallback="mus.combat")
        E["mus.elite." + wk] = ev("Music", "elite fights in %s" % wk, 3, loop=True, fallback="mus.elite")
        E["mus.boss." + wk] = ev("Music", "rulers of %s" % wk, 3, loop=True, fallback="mus.boss")
        for p, d in PLACES.items():
            E["mus.%s.%s" % (p, wk)] = ev("Music", "%s in %s" % (d, wk), 4, loop=True, fallback="mus." + p)
    for key, c in enemies.items():
        if c.get("tier") == "boss":
            E["mus.ruler." + key] = ev("Music", "%s (%s)" % (c.get("name", key), c.get("world", "")), 3, loop=True,
                                       fallback="mus.boss." + c.get("world", ""))
    E["mus.victory"] = ev("Music", "descent won", 2)
    E["mus.defeat"] = ev("Music", "descent lost", 2)

    # which of the fourteen kinds of hit each fighter lands: by hand, tools/audio/hits/kinds.py. A new fighter without one stops the build
    from hits import kinds as kinds_mod
    import weapons as weapons_mod
    weapon_map = kinds_mod.table([k for k in weapons_mod.build(config.REPO) if not k.startswith(("ky_", "rest_"))])   # those two are only seen resting
    out = {
        "weapons": weapon_map,
        "_doc": "Generated by tools/audio/build_events.py; hand edits go in tools/audio/events_overrides.json. "
                "files are paths under res://assets/audio/. An event with no files is silent and falls back "
                "by its 'fallback' field, then by dropping its last dotted segment.",
        "buses": ["Music", "Ambience", "SFX", "UI", "Voice"],
        "lufs": config.TARGET_LUFS,
        "worlds": WORLD_SPACE,
        "creatures": creatures,
        "hero_voices": {k: k for k in heroes},
        "events": E,
    }
    ov_path = os.path.join(HERE, "events_overrides.json")
    if os.path.exists(ov_path):
        with open(ov_path, encoding="utf-8") as f:
            ov = json.load(f)
        for k, v in ov.get("events", {}).items():
            out["events"].setdefault(k, {}).update(v)
        out["creatures"].update(ov.get("creatures", {}))
        out["weapons"].update(ov.get("weapons", {}))
        for k, v in ov.get("worlds", {}).items():
            out["worlds"].setdefault(k, {}).update(v)
    # keep files lists from the existing generated file (the pipeline writes them there)
    if os.path.exists(config.EVENTS_JSON):
        with open(config.EVENTS_JSON, encoding="utf-8") as f:
            old = json.load(f).get("events", {})
        for k, v in old.items():
            if v.get("files") and k in out["events"] and not out["events"][k].get("files"):
                for f in ("files", "status", "recipe_hash", "vol_db", "pitch", "max_poly", "cooldown", "vol_jitter_db",
                          "phrases"):
                    if f in v:
                        out["events"][k][f] = v[f]
    with open(config.EVENTS_JSON, "w", encoding="utf-8") as f:
        json.dump(out, f, indent=1, ensure_ascii=False)
    tiers = {}
    for v in out["events"].values():
        tiers[v["tier"]] = tiers.get(v["tier"], 0) + 1
    fam = {}
    for v in creatures.values():
        fam[v] = fam.get(v, 0) + 1
    print("events:", len(out["events"]), "by tier:", dict(sorted(tiers.items())))
    print("creature families:", dict(sorted(fam.items(), key=lambda x: -x[1])))
    wc = {}
    for v in out["weapons"].values():
        wc[v] = wc.get(v, 0) + 1
    print("weapon classes:", dict(sorted(wc.items(), key=lambda x: -x[1])))


if __name__ == "__main__":
    build()
