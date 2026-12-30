"""Checks the game's content files in data/ for mistakes. The files in data/ are the only source of the game's content
(Cole, 2026-12-09): edit them directly, then run this.

  python3 tools/content/check_data.py            check cards, heroes, starting decks, foes, encounters, paths and card unlocks
  python3 tools/content/check_data.py --budget   also list every card more than 20% off its budget

Exits 1 when it finds a problem. The vocabulary below is the closed list the combat engine (scripts/combat.gd)
understands; add to it here when the engine learns something new."""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
import budget  # noqa: E402


def load(name):
    return json.load(open(os.path.join(ROOT, "data", name)))


CARDS = load("cards.json")
HEROES = load("heroes.json")
# Callings and cards marked "wip" are in the data for the art team ahead of their engine work (the Pursuivant and
# Billman, 2026-12-12): their text, ranks and art notes are checked, but not flavour, Rite wiring, paths or budget.
WIP_CARDS = {k for k, c in CARDS.items() if c.get("wip")}
WIP_HEROES = {k for k, h in HEROES.items() if h.get("wip")}
DECKS = load("starter_decks.json")["decks"]
ENEMIES = load("enemies.json")
ENCOUNTERS = load("encounters.json")
WORLDS = load("worlds.json")
ROOMS = {f[:-5] for f in os.listdir(os.path.join(ROOT, "data", "rooms")) if f.endswith(".json")}

# ------------------------------------------------------------------ vocabulary
FX = {"dmg", "coup", "dmg_per_element", "block", "self_block", "block_target", "armor", "ward", "status", "self_status", "clear",
      "apply", "apply_x", "apply_attuned", "apply_next", "apply_missing", "react", "attune", "attune_to", "push", "pull", "advance",
      "retreat", "to_front", "swap", "guard", "guard_weakest", "prime", "bash_stun", "heal", "stress", "self_stress", "self_dmg",
      "draw", "energy", "bank", "add", "consume", "purge", "keep_held", "hold_choice", "hold", "lose_vigour", "double", "spread", "convert", "cleanse", "transfer", "execute", "delay", "turn",
      "steal_block", "omen", "cap", "grit", "kill_self_hp", "stress_take",
      "brew", "refill", "improve", "unbind", "discard_random", "lose_armor", "summon", "take", "give", "even", "lose_hp",
      "span", "pierce", "confess", "stress_take_one", "copy_courses"}   # the Pursuivant and the Billman (2026-12-17)
QG = {"x", "consumed", "dealt", "killed", "prime_count", "primed_actions", "reactions", "enemies", "allies", "allies_dd", "same_target", "round",
      "incoming", "incoming_me", "attackers", "elements_all", "total_bleed", "total_frost", "total_hex", "total_doom", "ally_hurt",
      "ally_hurt75", "hero_dd", "hero_stress", "flasks", "flasks_used",
      "vigour_left", "vigour_spent", "vigour_pool", "cost", "ordo_pos", "ordo_len", "ordo_after", "spent_before", "heroes_before",
      "handoff", "first", "last", "lost", "burnt", "offered", "offered_cost", "carried", "base_cost", "grown", "foes_frosted",
      "ward_foes", "ward_lost", "armor_lost", "pierce_killed", "prime_on", "foes_fire", "foes_block", "foes_armor", "broke_block",
      "handoff_front", "vessel_kinds"}
STATUS = {"bleed", "stun", "mark", "vulnerable", "might", "focus", "momentum", "riposte", "taunt", "thorns", "dodge", "regen",
          "hex", "doom", "fortify", "anchor", "tenacity", "charge", "blight", "neuro", "lockdown", "empower", "thrift",
          "twice", "telltale",   # twice: Laid Open (2026-12-08); telltale: Telltale (2026-12-09)
          # the Pursuivant and the Billman (2026-12-17): the bow, the next Shot, lasting rite flags and round flags
          "spanned", "bow_extra", "fouled", "shot_dmg", "shot_dmg_fight", "shot_pierce", "pierce_plus", "shot_cheap", "stake",
          "unfallen", "schiltron", "shatterpoint", "auto_da_fe", "bridle", "book_of_names", "net", "notch", "exposed", "lined", "dull"}
ELS = {"fire", "frost", "lightning", "water", "toxin", "void"}
QU = {"hp", "max_hp", "block", "armor", "ward", "stress", "grit", "omen", "played", "resolve", "missing_hp", "hp_pct", "dd", "rank",
      "elements", "spectrum", "el_total", "el_max", "attuned", "attacking", "targeting_me", "moved", "exhaust", "exhausted", "discard", "hand",
      "draw", "debuffs", "ailments", "scars", "cap", "delayed", "incoming_to", "targeted", "held_total", "held_kinds", "held_max",
      "held_min", "lost_round", "spanned_start", "confessed", "moved_foes", "behind", "freeze"} | ELS | STATUS | {"held_" + e for e in ELS}
KW = {"Exhaust", "Retain", "Wake", "Kindled", "Offer", "Echo", "Sly", "Rite", "Finisher", "Execute", "Fresh", "Dosed", "Curse", "Affliction", "Flask",
      "Unplayable", "Temporary", "Basic", "Shot"}
RAR = {"S", "C", "U", "R", "X", "L", "K", "F", "N", "W", "A", "Curse", "T"}   # T: a token a card makes (never offered)
TGT = {"enemy", "all_enemies", "self", "ally", "ally_other", "adjacent_ally", "all_allies", "none"}
TO = {"self", "target", "all_enemies", "all_allies", "allies_other", "adjacent", "behind", "in_front", "front_enemy",
      "lowest_ally", "attackers", "front2", "self_adjacent", "killer",
      "behind_all", "only_behind_all", "and_behind", "in_front_or_self", "victim", "most_afflicted", "ranks", "rear_enemy"}
RITE_ON = {"round_start", "round_end", "play", "flask", "conjunction", "kill", "hit", "ally_hit", "execute", "convert", "self_hp", "affliction_out",
           "move", "foe_moved", "front", "lasting"}   # lasting: the rite's effect is the status its card set (2026-12-17)
CATS = {"physical", "attuned"} | ELS
DASH = re.compile("—|–|--")
PLAYER = {"S", "C", "U", "R", "X", "L", "K", "N", "W", "F"}

bad = []


def err(where, msg):
    bad.append(f"{where}: {msg}")


def qok(name):
    n = name.lstrip("!")
    if n.startswith("t.") or n.startswith("m.") or n.startswith("f."):
        return n[2:] in QU
    return n in QG or n in QU


def check_cond(where, c):
    for part in re.split(r"[&|]", c):
        part = part.strip()
        if not part:
            continue
        for side in re.split(r">=|<=|==|!=|>|<", part):
            side = side.strip()
            if side and not re.match(r"^-?\d+(\.\d+)?$", side) and not qok(side):
                err(where, f"unknown quantity '{side}' in condition '{c}'")


def check_fx(where, fxs, enemy=False):
    for f in fxs:
        t = f.get("t")
        if t not in FX:
            err(where, f"unknown effect '{t}'")
            continue
        if "per" in f and not qok(f["per"]):
            err(where, f"unknown quantity '{f['per']}'")
        if "times_per" in f and not qok(f["times_per"]):
            err(where, f"unknown quantity '{f['times_per']}'")
        if t in ("status", "self_status", "clear") and f.get("s") not in STATUS:
            err(where, f"unknown status '{f.get('s')}'")
        if t == "hold" and f.get("e") not in ELS | {"all", "largest", "random", "missing"}:   # the Vessel's path passives
            err(where, f"unknown course {f.get('e')} to hold")
        if t in ("apply", "consume", "double", "spread", "convert", "take", "give") and f.get("e") and f["e"] not in ELS | {"all", "largest", "attuned", "chosen"} | ({"held"} if t == "apply" else set()):   # held: what the Vessel holds most of
            err(where, f"unknown course '{f['e']}'")
        if "to" in f and f["to"] not in TO:
            err(where, f"unknown 'to' target '{f['to']}'")
        if "if" in f:
            check_cond(where, f["if"])
        if t == "add" and f.get("pile", "draw") != "draw":
            err(where, f"add: unknown pile '{f.get('pile')}' (only 'draw', or none for the next hand)")
        if "grow" in f and t not in ("dmg", "block", "heal", "ward", "status", "apply"):
            err(where, f"grow on '{t}' is not supported")
        if t == "add" and f.get("card") not in CARDS:
            err(where, f"adds unknown card '{f.get('card')}'")
        if t == "brew" and CARDS.get(f.get("card"), {}).get("rarity") != "F":
            err(where, f"brews '{f.get('card')}', which is not a flask (rarity F)")
        if t == "summon":
            if not enemy:
                err(where, "only foes summon")
            elif f.get("e") not in ENEMIES:
                err(where, f"summons unknown foe '{f.get('e')}'")


def check_text(where, label, s, limit=None):
    if not isinstance(s, str) or not s.strip():
        err(where, f"missing {label}")
        return
    if DASH.search(s):
        err(where, f"{label} uses a dash (style rule)")
    if limit and len(s) > limit:
        err(where, f"{label} is {len(s)} characters (limit {limit})")


# ------------------------------------------------------------------ card names
# The hard rules of docs/design/names/NAMING.md that a script can check (2026-12-09).
# 20 characters is the most the card face shows in full ("The Whole Conjunction", 21, was cut off).
_seen = {}
_the = {}
CALLINGS_SEVEN = {"alchemist", "bulwark", "duelist", "elementalist", "hexweaver", "oracle", "vessel"}  # world, neutral and affliction cards are outside the rule
for cid, c in CARDS.items():
    n = c.get("name", "")
    check_text(cid, "name", n, 20)
    if c.get("rarity") != "T":  # a Temporary token may share the name of the card it copies
        if n.lower() in _seen:
            err(cid, f"name '{n}' is also used by {_seen[n.lower()]}")
        _seen[n.lower()] = cid
    if n.startswith("The ") and c.get("cls") in CALLINGS_SEVEN:
        _the.setdefault(c.get("cls"), []).append(n)
        if c.get("rarity") not in ("R", "L"):
            err(cid, f"'{n}': only rares and legendaries may be named 'The ...'")
for cls, ns in _the.items():
    if len(ns) > 2:
        err(cls, f"{len(ns)} 'The ...' names, at most 2 per calling: {ns}")

# ------------------------------------------------------------------ cards
for cid, c in CARDS.items():
    if c.get("rarity") not in RAR:
        err(cid, f"unknown rarity '{c.get('rarity')}'")
    if c.get("target") not in TGT:
        err(cid, f"unknown target '{c.get('target')}'")
    if c.get("cat", "physical") not in CATS:
        err(cid, f"unknown cat '{c.get('cat')}'")
    for k in c.get("kw", []):
        if k not in KW:
            err(cid, f"keyword '{k}' is not on the closed list")
    # Basic (2026-12-16): a plain starter that a spoils card may replace; only on starters, and the text opens with it
    if "Basic" in c.get("kw", []):
        if c.get("rarity") != "S":
            err(cid, "only a starter (rarity S) may be Basic")
        for label, txt in (("text", c.get("text", "")), ("upgrade text", c.get("up", {}).get("text", c.get("text", "")))):
            if not txt.startswith("Basic. "):
                err(cid, f"{label} of a Basic card must open with 'Basic. '")
    elif c.get("text", "").startswith("Basic. "):
        err(cid, "text opens with 'Basic. ' but the card lacks the Basic keyword")
    check_fx(cid, c.get("fx", []))
    check_text(cid, "text", c.get("text"))
    # Kept cards (2026-12-11): "keep" names the place in the Ordo that saves the card from its Exhaust
    if "keep" in c:
        if c["keep"] not in ("first", "last", "handoff"):
            err(cid, f"unknown keep '{c['keep']}' (first, last or handoff)")
        if "Exhaust" not in c.get("kw", []) or "Exhaust" not in c.get("up", {}).get("kw", ["Exhaust"]):
            err(cid, "a Kept card and its upgrade must carry the Exhaust keyword")
        for label, txt in (("text", c.get("text", "")), ("upgrade text", c.get("up", {}).get("text", c.get("text", "")))):
            if "Exhaust unless" not in txt:
                err(cid, f"{label} of a Kept card must say 'Exhaust unless ...'")
    elif "Exhaust unless" in c.get("text", ""):
        err(cid, "text says 'Exhaust unless' but the card has no keep")
    # Wake and Kindled (2026-12-11): the keyword, the wording and the data agree
    for label, cc in (("card", c), ("upgrade", {**c, **c.get("up", {})})):
        kws = cc.get("kw", [])
        if ("Wake" in kws) != (cc.get("cost_less", {}).get("per") == "burnt"):
            err(cid, f"{label}: Wake and cost_less per 'burnt' go together")
        if "Wake" in kws and (cc["cost_less"].get("max") != 2 or not cc.get("text", "").startswith("Wake. ")):
            err(cid, f"{label}: a Wake card takes at most 2 off and its text starts 'Wake. '")
        on = cc.get("offer", 0)
        if ("Offer" in kws) != bool(on) or (on and (on not in (1, 2) or not cc.get("text", "").startswith(f"Offer {on}. ") or not isinstance(cc.get("cost"), int) or cc["cost"] < 1)):
            err(cid, f"{label}: an Offer card has the keyword, offer 1 or 2, a vigour cost and text starting 'Offer N. '")
        if ("Kindled" in kws) != cc.get("text", "").startswith("Kindled. "):
            err(cid, f"{label}: the Kindled keyword and text starting 'Kindled. ' go together")
    # "Pay N HP:" cards (2026-12-11): the price is paid first and in full, or the card fizzles (Combat.check_action)
    if "pay" in c:
        n = c["pay"]
        if not isinstance(n, int) or n < 1:
            err(cid, f"pay must be a whole number of HP, 1 or more (got {n!r})")
        for label, txt, fx in (("text", c.get("text", ""), c.get("fx", [])),
                               ("upgrade text", c.get("up", {}).get("text", c.get("text", "")), c.get("up", {}).get("fx", c.get("fx", [])))):
            if not txt.startswith(f"Pay {n} HP: "):
                err(cid, f"{label} of a pay card must start 'Pay {n} HP: '")
            if not fx or fx[0] != {"t": "self_dmg", "n": n}:
                err(cid, f"{label}: the first effect of a pay card must be the {n} HP it costs")
            if any("lost" in str(f.get("if", "")) or f.get("per") == "lost" for f in fx):
                err(cid, f"{label}: a pay card always pays in full, so nothing on it reads the HP lost")
    elif c.get("text", "").startswith("Pay "):
        err(cid, "text starts 'Pay' but the card has no pay")
    r = c.get("rarity")
    if r in PLAYER | {"A"} and cid not in WIP_CARDS:
        check_text(cid, "flavour", c.get("flavour"), 90)
    if r in PLAYER - {"F", "K"} or (r == "K" and c.get("cls") != "shared"):
        check_text(cid, "art note", c.get("note"))
        if not c.get("arch"):
            err(cid, "missing arch")
        up = c.get("up")
        if not up:
            err(cid, "missing upgrade")
        else:
            check_text(cid, "upgrade text", up.get("text"))
            if "fx" in up:
                check_fx(cid + "+", up["fx"])
            for k in up.get("kw", []):
                if k not in KW:
                    err(cid, f"upgrade keyword '{k}' is not on the closed list")
    if r in ("X", "L") and not c.get("sub"):
        err(cid, "path and legendary cards need sub")
    if r == "W" and c.get("world") not in WORLDS:
        err(cid, f"world card needs world, one of {list(WORLDS)}")
    if r == "A" and not c.get("on_draw"):
        err(cid, "afflictions need on_draw")
    if c.get("on_draw"):
        check_fx(cid, c["on_draw"])
    if c.get("cost_less"):
        cl = c["cost_less"]
        if cl.get("per") not in {"ordo", "heroes", "others", "attacks", "burnt"} and not qok(str(cl.get("per"))):
            err(cid, "cost_less reads an unknown quantity: %s" % cl.get("per"))
        if not isinstance(c.get("cost"), int) or c["cost"] < 1:
            err(cid, "cost_less needs a card that costs 1 or more")
    if "Rite" in c.get("kw", []) and cid not in WIP_CARDS:
        rt = c.get("rite")
        if not rt or rt.get("on") not in RITE_ON:
            err(cid, f"Rite card needs rite: {{'on': one of {sorted(RITE_ON)}, 'fx': [...]}}")
        else:
            check_fx(cid, rt.get("fx", []))
            if "if" in rt:
                check_cond(cid, rt["if"])
    elif c.get("rite"):
        err(cid, "has rite but not the Rite keyword")
    if c.get("art") is None and r in PLAYER - {"F"}:
        err(cid, "missing art key")

# ------------------------------------------------------------------ callings and starting decks
for h, H in HEROES.items():
    for k in ("name", "hp", "armor", "grit", "color", "subclasses", "blurb", "kit", "deck"):
        if k not in H:
            err("hero " + h, f"missing '{k}'")
    for cid in H.get("kit", []):
        if CARDS.get(cid, {}).get("rarity") != "K":
            err("hero " + h, f"kit card '{cid}' is not a kit card (rarity K)")
    deck = H.get("deck", [])
    if len(deck) != 10:
        err("hero " + h, f"standard deck has {len(deck)} cards (want 10)")
    for cid in deck:
        if cid not in CARDS:
            err("hero " + h, f"standard deck holds unknown card '{cid}'")
    for cid, c in CARDS.items():
        if c.get("cls") == h and c.get("sub") and c["sub"] not in H.get("subclasses", {}):
            err(cid, f"sub '{c['sub']}' is not one of {list(H.get('subclasses', {}))}")
for key, d in DECKS.items():
    where = "starting deck " + key
    if d.get("cls") not in HEROES:
        err(where, f"unknown calling '{d.get('cls')}'")
    elif d.get("path") not in HEROES[d["cls"]].get("subclasses", {}):
        err(where, f"path '{d.get('path')}' is not one of the {d['cls']}'s")
    if len(d.get("cards", [])) != 10:
        err(where, f"{len(d.get('cards', []))} cards (want 10)")
    for cid in d.get("cards", []):
        c = CARDS.get(cid)
        if not c:
            err(where, f"unknown card '{cid}'")
        elif c.get("cls") != d.get("cls"):
            err(where, f"'{cid}' belongs to {c.get('cls')}, not {d.get('cls')}")

# ------------------------------------------------------------------ foes and encounters
for k, e in ENEMIES.items():
    w = "foe " + k
    intents = e.get("intents", {})
    if not intents:
        err(w, "no intents")
    for iid, it in intents.items():
        check_fx(w + "." + iid, it.get("fx", []), enemy=True)
    for tr in e.get("traits", []):
        check_fx(w + " trait", tr.get("fx", []), enemy=True)
    for rules in [e.get("ai", [])] + [p.get("ai", []) for p in e.get("phases", [])]:
        for rl in rules:
            if rl.get("use") not in intents:
                err(w, f"AI uses unknown intent '{rl.get('use')}'")
            if "if" in rl:
                check_cond(w, rl["if"])
    if not e.get("ai"):
        err(w, "no AI rules")
rooms = ENCOUNTERS.get("rooms", [])
for enc in rooms:
    where = f"encounter {enc.get('world')}/{enc.get('key')}"
    for k in enc.get("enemies", []):
        if k not in ENEMIES:
            err(where, f"unknown foe '{k}'")
    if enc.get("room") not in ROOMS:
        err(where, f"room '{enc.get('room')}' does not exist")

# ------------------------------------------------------------------ paths (riders, masteries, hybrids)
PATHS = load("paths.json")
pathkeys = {k for h, H in HEROES.items() if h not in WIP_HEROES for k in H.get("subclasses", {})}
for k in pathkeys:
    pd = PATHS["paths"].get(k)
    if not pd:
        err("paths", f"path '{k}' has no entry")
        continue
    rd = pd.get("rider", {})
    if rd.get("aim") not in ("foe", "hero", "self"):
        err("path " + k, f"rider aim '{rd.get('aim')}' (foe, hero or self)")
    check_fx("path " + k + " rider", rd.get("fx", []))
    check_text("path " + k, "rider text", rd.get("text"))
    check_text("path " + k, "mastery name", pd.get("mastery", {}).get("name"))
    check_text("path " + k, "mastery text", pd.get("mastery", {}).get("text"))
for key, hy in PATHS.get("hybrids", {}).items():
    a, _, b = key.partition(">")
    if a not in pathkeys or b not in pathkeys or a == b or PATHS["paths"].get(a, {}).get("cls") != PATHS["paths"].get(b, {}).get("cls"):
        err("hybrid " + key, "must be 'deckpath>path', two paths of one calling")
    check_text("hybrid " + key, "text", hy.get("text"))
if len(PATHS.get("hybrids", {})) != 6 * len(set(HEROES) - WIP_HEROES):
    err("paths", f"{len(PATHS.get('hybrids', {}))} hybrids (want 6 per calling)")

# ------------------------------------------------------------------ card unlocks (the locked pool, 2026-12-09)
UNLOCKS = load("card_unlocks.json")
SHAPES = set(load("shapes.json")["shapes"])
SUBS = {k: cls for cls, H in HEROES.items() for k in H.get("subclasses", {})}
FEATS = {"one_round", "flawless", "last_stand", "deaths_door", "conj5", "elite_quick", "no_camp", "full_company"} | {"shape_" + k for k in SHAPES}
COUNT = re.compile(r"^(status|buff)_[a-z]+$|^apply_(fire|frost|lightning|water|toxin|void|any)$|^(dmg|block|kills|cards)_[a-z]+$|"
                   r"^(conj|flasks|prime|omen|heal|ward|given|taken_heroes|self_hp|execute|whole|spectrum6|delay|turned|convert"
                   r"|shots|spans|pierce|ward_stripped|confess|foes_moved|block_broken|armor_broken|kill_warded)$")
RUNKEY = re.compile(r"^(wins|rulers)_[a-z]+$|^(pathwins|pathruns)_[a-z_]+$|^winpair_[a-z]+_[a-z]+$")
in_decks = {c for d in DECKS.values() for c in d.get("cards", [])} | {c for H in HEROES.values() for c in H.get("deck", [])}
for cid, t in UNLOCKS.items():
    w = "unlock " + cid
    c = CARDS.get(cid)
    if c is None:
        err(w, "no such card")
        continue
    if c.get("cls") != t.get("cls"):
        err(w, f"cls '{t.get('cls')}' but the card is {c.get('cls')}")
    if cid in in_decks:
        err(w, "is in a starting deck, which stays open")
    if t.get("tier") not in ("early", "progress", "hard"):
        err(w, f"tier '{t.get('tier')}' (early, progress or hard)")
    if not isinstance(t.get("need"), int) or t["need"] < 1:
        err(w, "need must be a whole number of 1 or more")
    k, kind = str(t.get("key", "")), t.get("kind")
    ok = {"tally": lambda: bool(COUNT.match(k) or RUNKEY.match(k) or k.startswith("hit_")),
          "fight": lambda: bool(COUNT.match(k)),
          "feat": lambda: k in FEATS,
          "progress": lambda: k in ("cleared_n", "ostia_peak") or (k.startswith("cleared:") and k[8:] in WORLDS)
          or (k.startswith("vows:") and k[5:].isdigit()) or (k.startswith("level:") and k[6:] in HEROES)
          or (k.startswith("pathlevel:") and k[10:] in SUBS)}.get(kind)
    if ok is None:
        err(w, f"kind '{kind}' (tally, fight, feat or progress)")
    elif not ok():
        err(w, f"{kind} key '{k}' is not one the game counts")
    sub = k.split("_", 1)[1] if k.startswith(("pathwins_", "pathruns_")) else (k[10:] if k.startswith("pathlevel:") else "")
    if sub and SUBS.get(sub) != c.get("cls"):
        err(w, f"path '{sub}' is not a {c.get('cls')} path")
    check_text(w, "task text", t.get("text"))
# calling deeds (2026-12-17): every calling but the starting three is earned by a task in heroes.json "unlock"
START_CALLINGS = {"bulwark", "duelist", "elementalist"}
for cls, H in HEROES.items():
    w = "calling " + cls
    t = H.get("unlock")
    if cls in START_CALLINGS:
        if t:
            err(w, "a starting calling needs no unlock")
        continue
    if not isinstance(t, dict):
        err(w, "no unlock (heroes.json \"unlock\": kind, key, need, text)")
        continue
    k, kind = str(t.get("key", "")), t.get("kind")
    if k.startswith("winpair_"):
        pair = k[8:].split("_")
        if len(pair) != 2 or pair != sorted(pair) or not all(p in HEROES for p in pair):
            err(w, f"winpair key '{k}' must name two callings in alphabetical order")
    if kind == "secret":
        pass
    elif kind not in ("tally", "fight", "feat", "progress"):
        err(w, f"unlock kind '{kind}'")
    elif not (COUNT.match(k) or RUNKEY.match(k) or k in FEATS or k.startswith("cleared:") and k[8:] in WORLDS):
        err(w, f"{kind} key '{k}' is not one the game counts")
    if not isinstance(t.get("need"), int) or t["need"] < 1:
        err(w, "unlock need must be a whole number of 1 or more")
    check_text(w, "unlock text", t.get("text"))
    if not H.get("arrival") and kind != "secret":
        err(w, "no arrival line (said when the calling comes to the abbey)")
for cls, H in HEROES.items():
    for sub in H.get("subclasses", {}):
        legs = [k for k, c in CARDS.items() if c.get("rarity") == "L" and c.get("cls") == cls and c.get("sub") == sub and not k.endswith("+")]
        if legs and all(k in UNLOCKS for k in legs):
            err("unlocks", f"every {sub} legendary is locked; the midpoint guardian needs one open")

# every path has its three start-of-fight passives and a line for each (the Vessel's had none until 2026-12-30)
_run = load("run.json")
for sub, cls in SUBS.items():
    tiers, lines = _run["subclass_passives"].get(sub, []), _run["subclass_text"].get(sub, [])
    if len(tiers) != 3 or not all(tiers) or len(lines) != 3:
        err(sub, "needs three passive tiers and three lines of text")
    for tier in tiers:
        check_fx(sub, tier)
    for line in lines:
        check_text(sub, "passive text", line)

# ------------------------------------------------------------------ report
rows = budget.report({k: c for k, c in CARDS.items() if k not in WIP_CARDS})
flagged = [r for r in rows if r["flag"]]
if "--budget" in sys.argv[1:]:
    budget.print_rows(rows)
print(f"{len(CARDS)} cards, {len(HEROES)} callings, {len(DECKS)} starting decks, {len(ENEMIES)} foes, {len(rooms)} encounters, {len(UNLOCKS)} locked cards")
if WIP_CARDS or WIP_HEROES:
    print(f"work in progress (art first, no engine yet): {len(WIP_HEROES)} callings, {len(WIP_CARDS)} cards")
print(f"budget: {len(flagged)} of {len(rows)} budgeted cards more than 20% off" + (" (--budget lists them)" if flagged else ""))
if bad:
    print(f"{len(bad)} problems:")
    for b in bad:
        print("  " + b)
    sys.exit(1)
print("problems: none")
