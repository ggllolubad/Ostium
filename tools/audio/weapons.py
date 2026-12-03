"""Works out each character's weapon class from its rig (bone and layer names, attack animation), so a physical hit
sounds like what struck it: a mace is not a rapier. Classes: blunt, blade, pierce, claw, bite, lash.
Hand corrections go in events_overrides.json under "weapons"."""
import glob
import json
import os
import re

KIND_CLASS = {"bite": "bite", "claw": "claw", "pinch": "claw", "grab": "claw", "slam": "blunt", "ring": "blunt",
              "thrust": "pierce", "stab": "pierce", "lash": "lash", "reel": "lash", "cleave": "blade"}
# part-name patterns, most telling first; the first class whose pattern matches any bone or layer name wins
PART_CLASS = [
    ("pierce", r"rapier|spear|\bpike|^pike|lance|trident|marlinspike|dagger|knife|stiletto|halberd|harpoon|^bow$|^bow_|crossbow|arrow|boat_hook|pick"),
    ("blade", r"sword|axe|cleaver|scythe|sickle|saber|sabre|falchion|glaive|blade"),
    ("blunt", r"mace|hammer|club|flail|maul|morningstar|cudgel|anchor|censer|staff|crook|fist|gauntlet"),
    ("lash", r"whip|tentacle|lash"),
    ("claw", r"claw|talon|pincer|nipper"),
    ("bite", r"fang|mandible|maw\b"),
]
RIG_DIRS = ["data/rigs_li", "data/rigs"]


def classify(rig: dict):
    kind = rig.get("anim", {}).get("attack")
    if kind in KIND_CLASS:
        return KIND_CLASS[kind]
    names = [n.lower() for n in rig.get("bones", {}).keys()]
    names += [str(l.get("name", "")).lower().split("_", 1)[-1] for l in rig.get("layers", []) if isinstance(l, dict)]
    names += [str(p).lower() for p in (rig.get("parts", {}) or {})] if isinstance(rig.get("parts"), dict) else []
    for cls, rx in PART_CLASS:
        if any(re.search(rx, n) for n in names):
            return cls
    return None   # nothing telling: build_events decides from the creature's voice family (beasts bite)


def build(repo: str) -> dict:
    out = {}
    kinds = {}   # an attack animation named in either rig set counts (the old rigs carry most of them)
    for d in RIG_DIRS:
        for f in glob.glob(os.path.join(repo, d, "*.json")):
            try:
                with open(f, encoding="utf-8") as fh:
                    k = json.load(fh).get("anim", {}).get("attack")
            except (ValueError, OSError, AttributeError):
                continue
            if k:
                kinds[os.path.basename(f)[:-5]] = k
    for d in RIG_DIRS:
        for f in sorted(glob.glob(os.path.join(repo, d, "*.json"))):
            try:
                with open(f, encoding="utf-8") as fh:
                    rig = json.load(fh)
            except (ValueError, OSError):
                continue
            if not isinstance(rig, dict):
                continue
            key = os.path.basename(f)[:-5]
            if key not in out or d == "data/rigs_li":   # the Living Ink rigs are the current art
                if key in kinds and not rig.get("anim", {}).get("attack"):
                    rig = dict(rig, anim=dict(rig.get("anim", {}), attack=kinds[key]))
                out[key] = classify(rig)
    return out
