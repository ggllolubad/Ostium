"""No joint turns further in one sixtieth of a second than an eye can follow (tests/anim_check.gd, JUMP): where a blow's first picture would do it, that key takes a
gentler curve, the sharpest that still keeps to it. Called by revamp_common.write, after short_way."""
CURVES = {"lin": lambda x: x, "in": lambda x: x ** 3, "out": lambda x: 1 - (1 - x) ** 3, "heave": lambda x: x ** 1.75, "snap": lambda x: 1 - (1 - x) ** 4, "io": lambda x: x * x * (3 - 2 * x),
          "flick": lambda x: 1 - (1 - x ** 1.7) ** 3.2, "settle": lambda x: 1 - (1 - x ** 1.6) ** 2.3}
MOST = 56.0


def peak(e, n):
    """The greatest share of the way gone in one picture of n."""
    f = CURVES.get(e, CURVES["io"]); n = max(n, 1.0)
    return max(f(min(1.0, (i + 1) / n)) - f(i / n) for i in range(int(n) + 1))


def mend(d, key=""):
    for name, c in d.items():
        if not (isinstance(c, dict) and "keys" in c and "dur" in c): continue
        last, t0 = {}, {}
        for k in c["keys"]:
            n = {b: (k["t"] - t0.get(b, 0.0)) * c["dur"] * 60.0 for b in k.get("b", {})}
            far = {b: abs(v - last.get(b, 0.0)) for b, v in k.get("b", {}).items()}
            worst = lambda e: max([far[b] * peak(e, n[b]) for b in far] or [0.0])
            e = k.get("e", "io")
            if worst(e) > MOST:
                for q in ("snap", "flick", "out", "settle", "io", "lin"):
                    if worst(q) <= MOST: break
                if worst(q) < worst(e): k["e"] = q
            last.update(k.get("b", {})); t0.update({b: k["t"] for b in k.get("b", {})})
