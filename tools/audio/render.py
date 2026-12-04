"""Renders sound recipes into game-ready variants and registers them with the game.

A recipe (tools/audio/recipes/<event id>.json) describes layers and processing; every render makes `variants`
takes that differ by seeded randomness (pitch, timing, which onset of a multi-take source), each normalised to its
bus loudness and written to assets/audio/<event path>/. The event's "files" in data/audio_events.json are updated,
and every source used is logged in assets/audio/sources.json (the licence log).

Recipe fields:
  event, bus (sfx|ui|ambience|music|voice), variants, seed, loop (bool, exports .ogg), max_len (s)
  layers: list of
    {"src": "<library relpath>", "region": null | [s0, s1] | "hit:N" | "hit:*" (a different take per variant),
     "len": s, "start": s, "gain_db": dB, "pitch": [lo, hi] semitones, "chain": [...]}
    {"surge": "<patch fragment>", "notes": [[note, vel, start, len], ...], "dur": s, "params": {...}, ...}
    {"noise": "pink"|"white"|"brown", "dur": s, ...}
  chain: effects on the summed layers (see dsp.chain), tail: seconds of ring-out to allow

python3 tools/audio/render.py recipes/hit.physical.json [...]   (or --all)
"""
import argparse
import glob
import hashlib
import json
import os
import random
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import catalog  # noqa: E402
import config  # noqa: E402
import dsp  # noqa: E402

RECIPES = os.path.join(HERE, "recipes")
SOURCES_LOG = os.path.join(config.GAME_AUDIO_DIR, "sources.json")
_surge = None
_cache = {}


def _src(rel: str) -> np.ndarray:
    if rel in _cache:
        return _cache[rel]
    # "asset:<path under assets/audio>" reuses a finished game sound (e.g. a chosen take) as a layer
    p = os.path.join(config.GAME_AUDIO_DIR, rel[6:]) if rel.startswith("asset:") else catalog.local_path(rel)
    if p is None:
        raise FileNotFoundError("library file not staged yet: %s (PC: %s)" % (rel, catalog.pc_path(rel)))
    _cache[rel] = dsp.load(p)
    return _cache[rel]


def _layer(L: dict, rng: random.Random, vi: int) -> np.ndarray:
    global _surge
    if "src" in L:
        a = _src(L["src"])
        reg = L.get("region")
        if L.get("regions"):
            # one hand-picked cut per variant
            reg = L["regions"][vi % len(L["regions"])]
        if reg == "hit:*":
            n = len(dsp.onsets(a)) or 1
            reg = "hit:%d" % ((L.get("hit0", 0) + vi) % n)
        elif isinstance(reg, str) and reg.startswith("every:"):
            # evenly spaced takes in one file: "every:<spacing s>:<offset s>" -> a different take per variant
            _, sp, off = (reg.split(":") + ["0"])[:3]
            n = max(1, int(a.shape[1] / dsp.SR // float(sp)))
            k = L["takes"][vi % len(L["takes"])] if L.get("takes") else (L.get("take0", 0) + vi * L.get("take_step", 1)) % n
            s0 = k * float(sp) + float(off)
            reg = [s0, s0 + (L.get("len") or float(sp))]
        elif isinstance(reg, str) and reg.startswith("slice:"):
            # a random window of <len> seconds inside [lo, hi]: "slice:<lo>:<hi>"
            _, lo, hi = reg.split(":")
            hi = min(float(hi), a.shape[1] / dsp.SR)   # never slice past the end of the source
            ln = L.get("len", 0.5)
            s0 = rng.uniform(float(lo), max(float(lo), float(hi) - ln))
            reg = [s0, s0 + ln]
        a = dsp.region(a, reg, 0.0 if L.get("sub") else L.get("len", 0.0))
        if L.get("sub"):
            # a second cut inside the first, e.g. the impact ("hit:1") inside a swing-then-impact take
            a = dsp.region(a, L["sub"], L.get("len", 0.0))
    elif "surge" in L:
        if _surge is None:
            import surge
            _surge = surge.Surge()
        _surge.load_patch(L["surge"])
        if L.get("params"):
            _surge.set(**L["params"])
        a = _surge.render([tuple(n) for n in L["notes"]], L.get("dur", 1.0))
    elif "noise" in L:
        a = dsp.noise(L.get("dur", 0.5), L["noise"], seed=rng.randrange(1 << 30))
    elif "inst" in L:
        # orchestral sampler (VSCO 2 CE): notes are [start s, length s, midi, velocity]
        import sampler
        part = {"inst": L["inst"], "notes": [tuple(n) for n in L["notes"]], "sustain": L.get("sustain", True),
                "human": (0.0, 4)}
        for k in ("attack", "release"):
            if k in L:
                part[k] = L[k]
        a = sampler.render({"p": part}, L.get("dur", 2.0), tempo=60.0, seed=rng.randrange(1 << 30))["p"]
        a = a[:, :int((L.get("dur", 2.0) + L.get("ring", 1.0)) * dsp.SR)]
    else:
        raise ValueError("layer needs src, surge or noise: %r" % L)
    pr = L.get("pitch")
    if pr:
        st = rng.uniform(pr[0], pr[1])
        if abs(st) > 0.01:
            a = dsp.chain(a, [{"fx": "pitch", "st": st}])
    a = dsp.chain(a, L.get("chain", []), tail=L.get("tail", 0.0))
    if not L.get("raw"):
        # every layer is peak-normalised first, so a layer's gain_db is its level relative to the others
        pk = float(np.abs(a).max())
        if pk > 1e-6:
            a = a * (0.9 / pk)
    return a


def render(recipe_path: str, audition_only: bool = False) -> list:
    with open(recipe_path, encoding="utf-8") as f:
        R = json.load(f)
    ev = R["event"]
    bus = R.get("bus", "sfx")
    target = R.get("lufs", config.TARGET_LUFS[bus])
    n = int(R.get("variants", 4))
    loop = bool(R.get("loop", False))
    ext = ".ogg" if loop else ".wav"
    out_rel_dir = ev.replace(".", "/").replace("+", "_")
    files, used = [], set()
    for vi in range(n):
        rng = random.Random((R.get("seed", 1) * 7919) + vi)
        layers = []
        for L in R["layers"]:
            if rng.random() > L.get("chance", 1.0):
                continue
            if "only" in L and vi not in L["only"]:
                continue   # a layer for some takes only (e.g. a second family of variants)
            a = _layer(L, rng, vi)
            adj = L.get("adjust", {}).get(str(vi), {})   # per-take changes: {"<take index>": {"gain_db", "start"}}
            if L.get("tile"):
                a = dsp.tile(a, R.get("loop_len", 40.0) + R.get("loop_xfade", 2.0) + 1.0, L.get("tile_xfade", 1.0))
            jit = L.get("jitter", 0.0)
            layers.append((a, max(0.0, L.get("start", 0.0) + adj.get("start", 0.0) + rng.uniform(-jit, jit)),
                           L.get("gain_db", 0.0) + adj.get("gain_db", 0.0)))
            if "src" in L:
                used.add(L["src"])
        a = dsp.mix(layers)
        a = dsp.chain(a, R.get("chain", []), tail=R.get("tail", 0.0))
        if loop:
            a = dsp.loopify(a, R.get("loop_len", 40.0), R.get("loop_xfade", 2.0))
        else:
            a = dsp.trim(a, R.get("trim_db", -55))
            if R.get("max_len"):
                a = a[:, :int(R["max_len"] * dsp.SR)]
            a = dsp.fade(a, 0.001, R.get("fade_out", 0.04))
        a = dsp.normalize(a, target)
        name = "%s_%02d%s" % (ev.split(".")[-1].replace("+", "_"), vi + 1, ext)
        rel = out_rel_dir + "/" + name
        dest = os.path.join(config.WORK_DIR, "audition", rel) if audition_only else os.path.join(config.GAME_AUDIO_DIR, rel)
        dsp.save(dest, a)
        files.append(rel)
    if not audition_only:
        _register(ev, files, R, sorted(used))
    print("%s: %d variants -> %s" % (ev, len(files), out_rel_dir))
    return files


def _register(ev: str, files: list, R: dict, used: list) -> None:
    with open(config.EVENTS_JSON, encoding="utf-8") as f:
        data = json.load(f)
    e = data["events"].setdefault(ev, {"bus": R.get("bus", "sfx").capitalize(), "tier": 4, "desc": ev})
    e["files"] = files
    for k in ("vol_db", "pitch", "max_poly", "cooldown", "vol_jitter_db"):
        if k in R.get("game", {}):
            e[k] = R["game"][k]
    e["status"] = "rendered"
    e["recipe_hash"] = hashlib.sha1(json.dumps(R, sort_keys=True).encode()).hexdigest()[:10]
    with open(config.EVENTS_JSON, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=1, ensure_ascii=False)
    log = {}
    if os.path.exists(SOURCES_LOG):
        with open(SOURCES_LOG, encoding="utf-8") as f:
            log = json.load(f)
    log[ev] = {"sources": used, "synth": [L["surge"] for L in R["layers"] if "surge" in L]}
    os.makedirs(os.path.dirname(SOURCES_LOG), exist_ok=True)
    with open(SOURCES_LOG, "w", encoding="utf-8") as f:
        json.dump(log, f, indent=1, sort_keys=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("recipes", nargs="*")
    ap.add_argument("--all", action="store_true")
    ap.add_argument("--audition", action="store_true", help="render to the work dir only, do not register")
    ap.add_argument("--force", action="store_true", help="re-render locked recipes too")
    args = ap.parse_args()
    paths = sorted(glob.glob(os.path.join(RECIPES, "*.json"))) if args.all else args.recipes
    for p in paths:
        with open(p, encoding="utf-8") as f:
            if json.load(f).get("locked") and not args.force:
                print("%s: locked (final takes chosen); --force to re-render" % os.path.basename(p))
                continue
        render(p, args.audition)


if __name__ == "__main__":
    main()
