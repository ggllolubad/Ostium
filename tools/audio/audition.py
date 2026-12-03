"""Builds a listening round for the review page: copies the rendered variants of the given events as 16-bit WAV,
with their measurements and recipe notes, into the page bundle (rounds.json + audio/).

python3 tools/audio/audition.py --round 1 --title "Pilot: cards, Ordo, hits" card.queue ordo.commit hit.physical
Rounds accumulate in rounds.json; re-running a round id replaces it.
"""
import argparse
import datetime
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import config  # noqa: E402
import dsp  # noqa: E402
import measure  # noqa: E402

BUNDLE = os.path.join(config.WORK_DIR, "listen")
UI_BUSES = {"UI"}


def build(round_id: str, title: str, events: list, brief: str = "", notes: dict = None) -> None:
    os.makedirs(os.path.join(BUNDLE, "audio"), exist_ok=True)
    rp = os.path.join(BUNDLE, "rounds.json")
    rounds = json.load(open(rp, encoding="utf-8")) if os.path.exists(rp) else []
    with open(config.EVENTS_JSON, encoding="utf-8") as f:
        inv = json.load(f)["events"]
    out = []
    for ev in events:
        e = inv[ev]
        rec_p = os.path.join(HERE, "recipes", ev + ".json")
        rec = json.load(open(rec_p, encoding="utf-8")) if os.path.exists(rec_p) else {}
        vs = []
        for rel in e.get("files", []):
            a = dsp.load(os.path.join(config.GAME_AUDIO_DIR, rel))
            m = measure.metrics(a)
            long = a.shape[1] > 10 * dsp.SR   # ambience and music go as OGG so the page stays light
            name = "r%s/%s" % (round_id, rel.replace("/", "__").rsplit(".", 1)[0] + (".ogg" if long else ".wav"))
            dst = os.path.join(BUNDLE, "audio", name)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            import soundfile as sf
            if long:
                # music rounds hold dozens of minute-long pieces: a lighter encode keeps the page under its size limit
                dsp.save(dst, a, compression=0.75 if e.get("bus") in ("Music", "Ambience") else None)
            else:
                sf.write(dst, a.T, dsp.SR, subtype="PCM_16")
            vs.append({"name": os.path.basename(rel).rsplit(".", 1)[0], "file": "audio/" + name, "dur": m["dur_s"],
                       "lufs": m["lufs"], "attack_ms": m["attack_ms"], "centroid": m["centroid_hz"], "ring": m["ring_s"]})
        out.append({"id": ev, "desc": e.get("desc", ""), "note": (notes or {}).get(ev, rec.get("note", "")), "bus": e.get("bus", "SFX"),
                    "context": "ui" if e.get("bus") in UI_BUSES else "combat", "pitch": e.get("pitch", [1, 1]),
                    "vol_jitter_db": e.get("vol_jitter_db", 0), "variants": vs})
    rounds = [r for r in rounds if r["id"] != round_id]
    rounds.append({"id": round_id, "title": title, "brief": brief,
                   "date": datetime.date.today().isoformat(), "events": out})
    rounds.sort(key=lambda r: r["id"])
    with open(rp, "w", encoding="utf-8") as f:
        json.dump(rounds, f, indent=1)
    print("round %s: %d events, %d files -> %s" % (round_id, len(out), sum(len(e["variants"]) for e in out), BUNDLE))


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--round", required=True)
    ap.add_argument("--title", required=True)
    ap.add_argument("--brief", default="")
    ap.add_argument("events", nargs="+")
    a = ap.parse_args()
    build(a.round, a.title, a.events, a.brief)
