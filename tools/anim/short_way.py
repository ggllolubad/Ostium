"""A hand that turns most of the way round between two keys takes the other way (2026-12-31: a spear, an arrow and a hammer "spun right round"; the wrist's angle is found anew for each key and may
come out a whole turn off). Three quarters of a turn is the line: an axe lifted over the head from the floor in front turns two thirds, and means to."""
MOST = 270.0
# these took the long way through their own legs: for them half a turn is the line
SHORT = {"fuse_imp": ["throw"], "gravedigger": ["edge_"], "nail_wife": ["tap"], "hookline": ["net"], "barrow_mason": ["wall", "lay"], "pest_house_watchman": ["chain", "bar"]}


def mend(d, B, key=""):
    """d: a set; B: its rig's bones. Returns how many keys were turned a whole circle."""
    n = 0
    for name in dict.fromkeys(d.get("intents", {}).values()):
        K = d.get(name, {}).get("keys", [])
        most = 181.0 if name in SHORT.get(key, []) else MOST
        for k in K:      # (one resting pose stands in several keys)
            if "b" in k: k["b"] = dict(k["b"])
        for h in [b for b in B if b.startswith("hand")]:
            chain, b = [], h
            while b and b.split("_")[0] in ("hand", "forearm", "upperarm", "torso"): chain.append(b); b = B[b]["parent"]
            tr = {b: [(0.0, 0.0)] + [(k["t"], k["b"][b]) for k in K if b in k.get("b", {})] + [(1.0, 0.0)] for b in chain}
            def at(b, t):
                for (t0, a), (t1, z) in zip(tr[b], tr[b][1:]):
                    if t0 <= t <= t1: return a + (z - a) * (t - t0) / max(1e-6, t1 - t0)
                return 0.0
            add, was = 0.0, 0.0
            for k in K:
                if h not in k.get("b", {}): continue
                w = sum(at(b, k["t"]) for b in chain) + add
                while w - was > most: add -= 360.0; w -= 360.0
                while w - was < -most: add += 360.0; w += 360.0
                if add: k["b"][h] = round(k["b"][h] + add, 2); n += 1
                was = w
    return n
