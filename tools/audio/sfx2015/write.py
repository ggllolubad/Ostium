"""Shared writer for the sfx2015 generators: writes recipes into tools/audio/recipes, marks them as made here (so
spells.py leaves them alone) and never touches a locked recipe (Cole's chosen takes)."""
import json
import os

RECIPES = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "recipes")


def write(R: dict, only=()) -> None:
    for ev, r in R.items():
        if only and ev not in only:
            continue
        p = os.path.join(RECIPES, ev + ".json")
        if os.path.exists(p) and json.load(open(p, encoding="utf-8")).get("locked"):
            print("%s: locked, left alone" % ev)
            continue
        r = dict(r, by=r.get("by", "sfx2015"))
        with open(p, "w", encoding="utf-8") as f:
            json.dump(r, f, indent=1)
        print("%s: written" % ev)
