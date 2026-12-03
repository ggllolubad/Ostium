"""The source library catalog: every file in Cole's sound libraries, searchable by words, without copying them.

The libraries stay on Cole's PC (C:\\Ostium Audios). A directory listing of them is saved as JSON
(tools/audio/library_listing.json, a list of {"name": relpath, "size": bytes}) and this script turns it into
a catalog with tags parsed from the file names (UCS category codes like METLImpt, words, library name).
Files are then staged into the workspace only when a recipe needs them.

python3 tools/audio/catalog.py build                      rebuild the catalog from the listing
python3 tools/audio/catalog.py search metal impact heavy  best matches (all words weighted, library names too)
python3 tools/audio/catalog.py stats                      libraries and category counts
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import config  # noqa: E402

LISTING = os.path.join(HERE, "library_listing.json")
CATALOG = os.path.join(HERE, "library_catalog.json")
PC_ROOT = "C:\\Ostium Audios"

# Universal Category System prefixes seen in the bundles, mapped to plain words that recipes search for
UCS = {
    "METL": "metal", "WOOD": "wood", "GLAS": "glass", "ICE": "ice", "FIRE": "fire", "WATR": "water", "ELEC": "electric",
    "MAG": "magic", "CREA": "creature", "VOX": "voice", "HMN": "human", "GORE": "gore", "FGHT": "fight", "WEAP": "weapon",
    "SWSH": "swoosh", "WHSH": "whoosh", "UI": "ui", "PAPR": "paper", "CLOTH": "cloth", "MECH": "mechanism",
    "MACH": "machine", "DSGN": "designed", "AMB": "ambience", "WIND": "wind", "STORM": "storm", "ANML": "animal",
    "EXPL": "explosion", "ROCK": "rock", "DIRT": "dirt", "FOLY": "foley", "FEET": "footsteps", "BELL": "bell",
    "DOOR": "door", "CHAIN": "chain", "COIN": "coin", "CRWD": "crowd", "ROBT": "robot", "GAME": "game",
}
SUB = {"Impt": "impact", "Fric": "friction", "Whsh": "whoosh", "Mvmt": "movement", "Brk": "break", "Burn": "burn",
       "Ltch": "latch", "Tonl": "tonal", "Misc": "misc", "Brth": "breath", "Reac": "reaction", "Hmn": "humanoid",
       "Mnstr": "monster", "Beast": "beast", "Stngr": "stinger", "Ethr": "ethereal", "Shim": "shimmer", "Splt": "splat",
       "Hndl": "handle", "Flp": "flap", "Click": "click", "Alert": "alert", "Snap": "snap", "Lap": "lap"}


def tags_of(rel: str) -> list:
    parts = rel.replace("\\", "/").split("/")
    lib = parts[-2] if len(parts) > 1 else ""
    base = os.path.splitext(parts[-1])[0]
    words = set()
    m = re.match(r"^([A-Z]{2,6})([A-Z][a-z]+)?_", base)
    if m:
        words.add(UCS.get(m.group(1), m.group(1).lower()))
        if m.group(2):
            words.add(SUB.get(m.group(2), m.group(2).lower()))
    for w in re.findall(r"[A-Za-z]+", base + " " + lib):
        w = w.lower()
        if len(w) > 2 and w not in {"esm", "wav", "the", "and", "for", "with", "var", "sound", "sounds", "kit", "set",
                                     "vol", "pack", "game", "effects", "design", "sfx"}:
            words.add(w)
    return sorted(words)


def build() -> None:
    with open(LISTING, encoding="utf-8") as f:
        listing = json.load(f)
    items = []
    for e in listing:
        if e.get("type", "file") != "file" or not e["name"].lower().endswith((".wav", ".flac", ".aif", ".aiff", ".ogg", ".mp3")):
            continue
        rel = e["name"].replace("\\", "/")
        parts = rel.split("/")
        items.append({"rel": rel, "lib": parts[-2] if len(parts) > 1 else "", "size": e.get("size", 0),
                      "tags": tags_of(rel)})
    with open(CATALOG, "w", encoding="utf-8") as f:
        json.dump(items, f, indent=0)
    print("catalog:", len(items), "files from", len({i["lib"] for i in items}), "libraries")


def load_catalog() -> list:
    with open(CATALOG, encoding="utf-8") as f:
        return json.load(f)


def search(words, limit: int = 25, exclude=()) -> list:
    ws = [w.lower() for w in words]
    ex = [w.lower() for w in exclude]
    scored = []
    for it in load_catalog():
        hay = " ".join(it["tags"]) + " " + it["rel"].lower()
        if any(x in hay for x in ex):
            continue
        sc = sum(2 if w in it["tags"] else (1 if w in hay else 0) for w in ws)
        if sc:
            scored.append((sc, -it["size"], it))
    scored.sort(key=lambda x: (-x[0], x[1]))
    return [it for _, _, it in scored[:limit]]


def local_path(rel: str):
    """Where a library file sits in the workspace once staged, or None if it has not been staged yet."""
    for root in config.LIBRARY_DIRS:
        cand = os.path.join(root, rel)
        if os.path.exists(cand):
            return cand
    return None


def pc_path(rel: str) -> str:
    return PC_ROOT + "\\" + rel.replace("/", "\\")


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "stats"
    if cmd == "build":
        build()
    elif cmd == "search":
        for it in search(sys.argv[2:]):
            print("%6.1f MB  %s" % (it["size"] / 1e6, it["rel"]))
    else:
        cat = load_catalog()
        libs = {}
        for it in cat:
            libs[it["lib"]] = libs.get(it["lib"], 0) + 1
        for k, v in sorted(libs.items()):
            print("%4d  %s" % (v, k))
