"""Locks an event to the takes Cole chose: deletes the other rendered variants, lists only the kept ones in
data/audio_events.json (status "final") and marks the recipe locked so render.py --all leaves it alone.

python3 tools/audio/keep.py card.queue queue_01 queue_03
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import config  # noqa: E402


def keep(ev: str, takes: list) -> None:
    with open(config.EVENTS_JSON, encoding="utf-8") as f:
        data = json.load(f)
    e = data["events"][ev]
    kept = [f for f in e.get("files", []) if os.path.basename(f).rsplit(".", 1)[0] in takes]
    if len(kept) != len(takes):
        raise SystemExit("%s: could not find all of %s in %s" % (ev, takes, e.get("files")))
    for f in e["files"]:
        if f not in kept:
            for p in (os.path.join(config.GAME_AUDIO_DIR, f), os.path.join(config.GAME_AUDIO_DIR, f) + ".import"):
                if os.path.exists(p):
                    os.remove(p)
    e["files"] = kept
    e["status"] = "final"
    with open(config.EVENTS_JSON, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=1, ensure_ascii=False)
    rp = os.path.join(HERE, "recipes", ev + ".json")
    if os.path.exists(rp):
        with open(rp, encoding="utf-8") as f:
            r = json.load(f)
        r["locked"] = True
        r["kept"] = takes
        with open(rp, "w", encoding="utf-8") as f:
            json.dump(r, f, indent=1)
    print("%s: final with %s" % (ev, ", ".join(takes)))


if __name__ == "__main__":
    keep(sys.argv[1], sys.argv[2:])
