"""Writes and performs music from a short spec, so every place in the game can have its own piece without a
hand-written score for each. A spec names a key, mode, tempo, meter, a form (sections with an intensity), a chord
progression in roman numerals, a motif, and the parts: who plays (instrument), in what role, in what register, from
which intensity up. The composer writes the notes (voice-led chords, bass lines, ostinatos, arpeggios, a melody
grown from the motif, percussion patterns, colour hits), the SFZ sampler plays them, each part is levelled by its
role, and the mix goes through the world's room, then is wrapped into a seamless loop and loudness-normalised.

Roles: pad, drone, bass, ost, arp, lead, counter, perc, color. See MUSIC_VIBES.md for what each place should be;
scores/music_catalog.py turns that into specs.

    python3 tools/audio/composer.py mus.map.drowned [more ids]  (or --all, --audition, --list)
"""
import argparse
import json
import hashlib
import os
import re
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import config  # noqa: E402
import dsp  # noqa: E402
import sampler  # noqa: E402

SR = config.SR
SCALES = {
    "ionian": [0, 2, 4, 5, 7, 9, 11], "dorian": [0, 2, 3, 5, 7, 9, 10], "phrygian": [0, 1, 3, 5, 7, 8, 10],
    "lydian": [0, 2, 4, 6, 7, 9, 11], "mixolydian": [0, 2, 4, 5, 7, 9, 10], "aeolian": [0, 2, 3, 5, 7, 8, 10],
    "harmonic": [0, 2, 3, 5, 7, 8, 11], "phrygdom": [0, 1, 4, 5, 7, 8, 10], "locrian": [0, 1, 3, 5, 6, 8, 10],
    "wholetone": [0, 2, 4, 6, 8, 10], "octatonic": [0, 1, 3, 4, 6, 7, 9, 10], "lydaug": [0, 2, 4, 6, 8, 9, 11],
    "pentminor": [0, 3, 5, 7, 10], "hungarian": [0, 2, 3, 6, 7, 8, 11],
}
MAJ = {"I": 0, "II": 2, "III": 4, "IV": 5, "V": 7, "VI": 9, "VII": 11}
ROLE_DB = {"lead": -17, "counter": -21, "pad": -24, "drone": -26, "bass": -22, "ost": -21, "arp": -25,
           "perc": -21, "color": -24}
_INST = {}


def inst(name):
    if name not in _INST:
        i = sampler.Instrument(name)
        keys = []
        for r in i.regions:
            lo = sampler._key(r.get("lokey", r.get("key", "0")))
            hi = sampler._key(r.get("hikey", r.get("key", "127")))
            keys += [lo, hi]
        i.lo, i.hi = min(keys), max(keys)
        _INST[name] = i
    return _INST[name]


# ------------------------------------------------------------------------------------------------- harmony
def chord(sym: str, tonic: int):
    """Roman numeral relative to the tonic: case = major/minor, then optional quality. Returns (root pc, pcs)."""
    m = re.fullmatch(r"(b|#)?(VII|VI|V|IV|III|II|I|vii|vi|v|iv|iii|ii|i)(°|\+|sus2|sus|5|maj7|m7|7|add9)?", sym)
    if not m:
        raise ValueError("bad chord %r" % sym)
    acc, num, q = m.groups()
    root = (tonic + MAJ[num.upper()] + (-1 if acc == "b" else 1 if acc == "#" else 0)) % 12
    major = num.isupper()
    iv = [0, 4, 7] if major else [0, 3, 7]
    if q == "°":
        iv = [0, 3, 6]
    elif q == "+":
        iv = [0, 4, 8]
    elif q == "sus":
        iv = [0, 5, 7]
    elif q == "sus2":
        iv = [0, 2, 7]
    elif q == "5":
        iv = [0, 7]
    elif q == "7":
        iv = iv + [10]
    elif q == "m7":
        iv = [0, 3, 7, 10]
    elif q == "maj7":
        iv = iv + [11]
    elif q == "add9":
        iv = iv + [2]
    return root, [(root + x) % 12 for x in iv]


def chord_scale(mode_pcs, root, pcs):
    """The mode, bent only where the chord leaves it: a chord tone outside the mode (the raised seventh of a major V
    in a minor key, say) replaces the mode tone a semitone from it. Steps keep their meaning from chord to chord, so
    a motif keeps its shape."""
    out = list(mode_pcs)
    for c in pcs:
        if c in out:
            continue
        near_ = [p for p in out if min((p - c) % 12, (c - p) % 12) == 1 and p not in pcs]
        if near_:
            out[out.index(near_[0])] = c
        else:
            out.append(c)
    return sorted(set(out), key=lambda p: (p - root) % 12)


def step_pitch(root_midi, scale_from_root, step):
    """Scale step (0 = chord root) to midi, around root_midi."""
    n = len(scale_from_root)
    octv, k = divmod(step, n)
    root_pc = root_midi % 12
    return root_midi + 12 * octv + (scale_from_root[k] - root_pc) % 12


def near(pc, center):
    """The pitch of pitch class pc closest to center."""
    base = center - ((center - pc) % 12)
    return base if center - base <= 6 else base + 12


def fit(note, lo, hi):
    while note < lo:
        note += 12
    while note > hi:
        note -= 12
    return note


# ------------------------------------------------------------------------------------------------- the plan
class Plan:
    """Bars laid out in time: each bar knows its section, intensity, chord, start beat."""

    def __init__(self, S):
        self.S = S
        self.meter = S["meter"]
        self.tonic = S["tonic"] % 12
        self.mode = SCALES[S["mode"]]
        self.mode_pcs = [(self.tonic + x) % 12 for x in self.mode]
        self.bars = []
        beat = 0.0
        for si, sec in enumerate(S["sections"]):
            prog = sec.get("prog", S["prog"])
            cb = sec.get("chord_bars", S.get("chord_bars", 1))
            for b in range(sec["bars"]):
                sym = prog[(b // cb) % len(prog)]
                root, pcs = chord(sym, self.tonic)
                self.bars.append({"sec": si, "bar": b, "nbars": sec["bars"], "int": sec["int"], "beat": beat,
                                  "sym": sym, "root": root, "pcs": pcs, "lead": sec.get("lead", True),
                                  "first": b == 0, "last": b == sec["bars"] - 1, "newchord": b % cb == 0,
                                  "cb": cb, "scale": chord_scale(self.mode_pcs, root, pcs)})
                beat += self.meter
        self.beats = beat

    def spans(self):
        """Chord spans: (start beat, beats, bar dict)."""
        out = []
        for b in self.bars:
            if b["newchord"]:
                out.append([b["beat"], self.meter, b])
            else:
                out[-1][1] += self.meter
        return out


def active(p, b):
    lo, hi = p.get("min", 0.0), p.get("max", 1.01)
    if not (lo <= b["int"] < hi):
        return False
    if "secs" in p and b["sec"] not in p["secs"]:
        return False
    return True


def vel(p, b, accent=0):
    lo, hi = p.get("vel", [50, 100])
    return int(np.clip(lo + (hi - lo) * b["int"] + accent, 1, 127))


# ------------------------------------------------------------------------------------------------- roles
def write_pad(p, plan, rng):
    lo, hi = p.get("range", [48, 72])
    nv = p.get("voices", 3)
    prev, notes = None, []
    for start, beats, b in plan.spans():
        if not active(p, b):
            prev = None
            continue
        pcs = b["pcs"][:]
        if p.get("voicing") == "fifths":
            pcs = [b["root"], (b["root"] + 7) % 12]
        center = (lo + hi) // 2
        if prev is None:
            v = sorted(near(pc, center + (i - nv // 2) * 5) for i, pc in enumerate((pcs * 3)[:nv]))
        else:
            v = sorted(min((near(pc, x) for pc in pcs), key=lambda n: abs(n - x)) for x in prev)
            missing = [pc for pc in pcs if pc not in [n % 12 for n in v]]
            # replace duplicated pitch classes by the missing chord tones
            seen = set()
            for i, n in enumerate(v):
                if n % 12 in seen and missing:
                    v[i] = near(missing.pop(0), n)
                seen.add(v[i] % 12)
            v.sort()
        v = [fit(n, lo, hi) for n in v]
        prev = v
        style = p.get("style", "hold")
        if style == "hold":
            notes += [(start, beats, n, vel(p, b)) for n in v]
        elif style == "pulse":   # repeated chords on given beats of each bar
            for bb in range(int(beats // plan.meter)):
                for (bt, acc) in p.get("hits", [(0, 10), (plan.meter / 2, 0)]):
                    notes += [(start + bb * plan.meter + bt, p.get("dur", 0.5), n, vel(p, b, acc)) for n in v]
        elif style == "swell":   # held, with each chord re-attacked mid-span for movement
            half = beats / 2
            notes += [(start, half + 0.2, n, vel(p, b) - 8) for n in v]
            notes += [(start + half, half, n, vel(p, b)) for n in v]
    return notes


def write_drone(p, plan, rng):
    """The tonic (and fifth) held through every section where the drone plays."""
    lo, hi = p.get("range", [36, 52])
    iv = p.get("intervals", [0, 7])
    notes = []
    for si, sec in enumerate(plan.S["sections"]):
        bars = [b for b in plan.bars if b["sec"] == si]
        if not bars or not active(p, bars[0]):
            continue
        b0 = bars[0]
        base = fit(near(plan.tonic, lo + 6), lo, hi)
        notes += [(b0["beat"], len(bars) * plan.meter, base + i, vel(p, b0)) for i in iv]
    return notes


def write_bass(p, plan, rng):
    lo, hi = p.get("range", [33, 50])
    style = p.get("style", "hold")
    notes = []
    for b in plan.bars:
        if not active(p, b):
            continue
        r = fit(near(b["root"], (lo + hi) // 2), lo, hi)
        m = plan.meter
        if style == "hold":
            if b["newchord"]:
                notes.append((b["beat"], m * b["cb"], r, vel(p, b)))
        elif style == "pulse":
            step = p.get("every", 1.0)
            k = 0
            while k * step < m - 1e-6:
                notes.append((b["beat"] + k * step, step * 0.9, r, vel(p, b, 12 if k == 0 else 0)))
                k += 1
        elif style == "walk":
            seq = [0, 7, 12, 7] if m % 2 == 0 else [0, 7, 12]
            for k in range(int(m)):
                notes.append((b["beat"] + k, 0.9, fit(r + seq[k % len(seq)], lo, hi + 12), vel(p, b, 10 if k == 0 else 0)))
        elif style == "pattern":   # [(beat, semitones from root, dur, accent)]
            for bt, iv, d, acc in p["pattern"]:
                if bt < m:
                    notes.append((b["beat"] + bt, d, fit(r + iv, lo, hi + 7), vel(p, b, acc)))
    return notes


def write_ost(p, plan, rng):
    """A repeated figure on each bar: [(beat, scale step from chord root, dur, accent)]."""
    lo, hi = p.get("range", [45, 64])
    notes = []
    for b in plan.bars:
        if not active(p, b):
            continue
        r = fit(near(b["root"], lo + 5), lo, hi)
        pat = p["pattern"]
        if p.get("alt") and b["bar"] % 2 == 1:
            pat = p["alt"]
        for bt, st, d, acc in pat:
            if bt >= plan.meter:
                continue
            notes.append((b["beat"] + bt, d, fit(step_pitch(r, b["scale"], st), lo, hi + 5), vel(p, b, acc)))
    return notes


def write_arp(p, plan, rng):
    lo, hi = p.get("range", [55, 79])
    rate = p.get("rate", 0.5)
    shape = p.get("shape", "up")
    notes = []
    for b in plan.bars:
        if not active(p, b):
            continue
        tones = sorted(set(fit(near(pc, lo + 4), lo, hi) for pc in b["pcs"]))
        tones = tones + [t + 12 for t in tones if t + 12 <= hi]
        if shape == "updown":
            seq = tones + tones[-2:0:-1]
        elif shape == "broken":
            seq = [tones[i] for i in (0, 2, 1, 3, 2, 4, 1, 3) if i < len(tones)]
        elif shape == "down":
            seq = tones[::-1]
        else:
            seq = tones
        n = int(round(plan.meter / rate))
        skip = p.get("skip", 0.0)
        for k in range(n):
            if skip and rng.random() < skip:
                continue
            notes.append((b["beat"] + k * rate, rate * p.get("hold", 1.6), seq[k % len(seq)], vel(p, b, 8 if k == 0 else 0)))
    return notes


def motif_notes(motif, b, center, lo, hi, start, transpose=0, invert=False):
    r = near(b["root"], center)
    out = []
    t = start
    for deg, d in motif:
        if deg is None:
            t += d
            continue
        st = (-deg if invert else deg) + transpose
        n = step_pitch(r, b["scale"], st)
        out.append([t, d, n])
        t += d
    # keep the whole figure in range by octaves
    if out:
        hi_n, lo_n = max(n for _, _, n in out), min(n for _, _, n in out)
        while hi_n > hi and lo_n - 12 >= lo - 2:
            out = [[a, d, n - 12] for a, d, n in out]
            hi_n -= 12
            lo_n -= 12
        while lo_n < lo and hi_n + 12 <= hi + 2:
            out = [[a, d, n + 12] for a, d, n in out]
            hi_n += 12
            lo_n += 12
    return out


def write_lead(p, plan, rng, motif):
    """The melody: the motif stated, restated on the next chord, developed (a fragment in sequence), then a cadence
    on a long chord tone. Long notes on a non-chord tone resolve to the nearest chord tone."""
    lo, hi = p.get("range", [60, 79])
    center = (lo + hi) // 2
    mlen = sum(d for _, d in motif)
    rest = p.get("rest", 0.15)
    notes = []
    bars = [b for b in plan.bars if active(p, b) and b["lead"]]
    if not bars:
        return notes
    by_beat = {b["beat"]: b for b in plan.bars}

    def bar_at(t):
        k = max(x for x in by_beat if x <= t + 1e-6)
        return by_beat[k]

    chunk = 0
    t = bars[0]["beat"]
    end = plan.beats
    while t < end - 1e-6:
        b = bar_at(t)
        if not (active(p, b) and b["lead"]):
            t = b["beat"] + plan.meter
            chunk = 0
            continue
        phase = chunk % 4
        if p.get("sparse") and phase in (1, 3) and rng.random() < p["sparse"]:
            out = []
        elif rng.random() < rest and phase == 2:
            out = []
        elif phase == 0:
            out = motif_notes(motif, b, center, lo, hi, t)
        elif phase == 1:
            out = motif_notes(motif, b, center, lo, hi, t, transpose=rng.choice([1, 2, -1]),
                              invert=p.get("invert", False) and rng.random() < 0.5)
        elif phase == 2:
            half = []
            acc = 0
            for deg, d in motif:
                if acc >= mlen / 2:
                    break
                half.append((deg, d))
                acc += d
            hl = sum(d for _, d in half)
            out = motif_notes(half, b, center, lo, hi, t, transpose=1) + \
                motif_notes(half, b, center, lo, hi, t + hl, transpose=-1)
            if hl * 2 < mlen:
                out[-1][1] += mlen - hl * 2
        else:
            first = motif[0] if motif[0][0] is not None else motif[1]
            out = motif_notes([first], b, center, lo, hi, t)
            r = near(b["root"], center)
            tone = min((near(pc, out[0][2] if out else center) for pc in b["pcs"]), key=lambda n: abs(n - center))
            out = (out[:1] if out else []) + [[t + first[1], mlen - first[1], fit(tone, lo, hi)]]
        for a, d, n in out:
            bb = bar_at(a)
            clash = any(min((n - c) % 12, (c - n) % 12) == 1 for c in bb["pcs"])
            if d >= 1.5 and clash:   # a long note a semitone off a chord tone resolves onto it
                n = min((near(pc, n) for pc in bb["pcs"]), key=lambda x: abs(x - n))
            if a < end:
                acc = 10 if abs((a - bb["beat"])) < 1e-6 else 0
                notes.append((a, min(d, end - a) * p.get("legato", 0.98), fit(n, lo, hi), vel(p, bb, acc)))
        t += mlen
        chunk += 1
    return notes


def write_counter(p, plan, rng, lead_notes):
    """Answers the lead: its line a third or sixth below (or a canon a few beats behind)."""
    lo, hi = p.get("range", [48, 67])
    shift = p.get("steps", -2)
    delay = p.get("delay", 0.0)
    by_beat = sorted(plan.bars, key=lambda b: b["beat"])
    out = []
    for a, d, n, v in lead_notes:
        b = max((x for x in by_beat if x["beat"] <= a + delay + 1e-6), key=lambda x: x["beat"], default=by_beat[0])
        if not active(p, b):
            continue
        sc = b["scale"]
        pcs = [(x - b["root"]) % 12 for x in sc]
        # nearest scale step of the lead note, moved by `shift` steps
        r = near(b["root"], n)
        rel = (n - r)
        k = min(range(len(pcs)), key=lambda i: abs(pcs[i] - rel % 12))
        m = step_pitch(r - (12 if rel < 0 else 0), sc, k + shift)
        if a + delay < plan.beats:
            out.append((a + delay, d, fit(m, lo, hi), max(1, v - p.get("softer", 12))))
    return out


def write_perc(p, plan, rng):
    """{"note": n, "hits": [(beat, accent)], "every": bars, "fill": [(beat, note, accent)] on a section's last bar}"""
    notes = []
    for b in plan.bars:
        if not active(p, b):
            continue
        if b["bar"] % p.get("every", 1) != p.get("offset", 0):
            continue
        if b["last"] and "fill" in p:
            for bt, n, acc in p["fill"]:
                notes.append((b["beat"] + bt, p.get("dur", 1.0), n, vel(p, b, acc)))
            continue
        hits = p["hits"]
        if p.get("alt") and b["bar"] % 2 == 1:
            hits = p["alt"]
        for h in hits:
            bt, acc = h[0], h[1]
            n = h[2] if len(h) > 2 else p["note"]
            if bt < plan.meter and rng.random() >= p.get("drop", 0.0):
                notes.append((b["beat"] + bt, p.get("dur", 1.0), n, vel(p, b, acc)))
    return notes


def write_color(p, plan, rng):
    """Single gestures: at each section start ("section"), each phrase ("phrase", every 4 bars), a section's last
    bar ("end"), or every N bars ("bars:N"). note: absolute midi, or "tonic"/"root" (+ "offset")."""
    notes = []
    when = p.get("when", "section")
    lo, hi = p.get("range", [48, 84])
    for b in plan.bars:
        if not active(p, b):
            continue
        hit = (when == "section" and b["first"]) or (when == "phrase" and b["bar"] % 4 == 0) or \
              (when == "end" and b["last"]) or (when.startswith("bars:") and b["bar"] % int(when[5:]) == 0) or \
              (when == "chord" and b["newchord"])
        if not hit or rng.random() < p.get("drop", 0.0):
            continue
        at = b["beat"] + p.get("at", 0.0)
        if p.get("at_end"):
            at = b["beat"] + plan.meter - p["at_end"]
        ns = p.get("notes", [p.get("note", "tonic")])
        for k, nt in enumerate(ns):
            if nt == "tonic":
                n = fit(near(plan.tonic, (lo + hi) // 2), lo, hi)
            elif nt == "root":
                n = fit(near(b["root"], (lo + hi) // 2), lo, hi)
            elif nt == "chord":
                for pc in b["pcs"]:
                    notes.append((at, p.get("dur", 2.0), fit(near(pc, (lo + hi) // 2), lo, hi), vel(p, b)))
                continue
            else:
                n = nt
            notes.append((at + k * p.get("spread", 0.0), p.get("dur", 2.0), n + p.get("offset", 0), vel(p, b)))
    return notes


# ------------------------------------------------------------------------------------------------- perform
def _seed(s):
    return int(hashlib.md5(s.encode()).hexdigest()[:8], 16)


def perform(p, notes, rng, spb):
    """Plays one part's notes through the sampler, with per-part options (reverse, detune, timing feel)."""
    I = inst(p["inst"])
    total = int((max((a + d for a, d, _, _ in notes), default=0) * spb + 10) * SR)
    buf = np.zeros((2, total), np.float32)
    ht, hv = p.get("human", (0.012, 5))
    det = p.get("detune", 0.0) / 100.0
    for a, d, n, v in notes:
        n = fit(n, I.lo - 2, I.hi + 2) if not p.get("free_range") else n
        v = int(np.clip(v + rng.integers(-hv, hv + 1), 1, 127))
        x = I.note(n + det, v, max(0.05, d * spb), p.get("release"), p.get("attack"), p.get("sustain", True))
        if p.get("reverse"):
            x = np.ascontiguousarray(x[:, ::-1])
            s0 = int(max(0.0, (a + d) * spb - x.shape[1] / SR) * SR)   # the reversed swell lands on the beat after
        else:
            s0 = int(max(0.0, a * spb + rng.uniform(0, ht)) * SR)
        e = min(total, s0 + x.shape[1])
        buf[:, s0:e] += x[:, :e - s0]
    if p.get("chain"):
        buf = dsp.chain(buf, p["chain"])
    return buf


def active_db(a):
    """Loudness of a part while it plays: the mean of its loudest 40% of 50 ms frames."""
    hop = int(0.05 * SR)
    m = a.mean(0)
    n = len(m) // hop
    if n == 0:
        return -120.0
    fr = np.sqrt((m[:n * hop].reshape(n, hop) ** 2).mean(1) + 1e-12)
    fr = np.sort(fr)[::-1]
    k = max(1, int(0.4 * np.count_nonzero(fr > 1e-5)))
    return 20 * np.log10(fr[:k].mean() + 1e-12)


def _pan(a, p):
    th = (p + 1) * np.pi / 4
    return np.vstack([a[0] * np.cos(th), a[1] * np.sin(th)]) * np.sqrt(2)


def render(S, out_path=None, stems=False):
    seed = _seed(S["event"]) ^ S.get("seed", 0)
    rng = np.random.default_rng(seed)
    np.random.seed(seed % (2 ** 32))
    plan = Plan(S)
    spb = 60.0 / S["tempo"]
    motif = S["motif"]
    written = {}
    lead_notes = []
    order = sorted(S["parts"].items(), key=lambda kv: 0 if kv[1]["role"] == "lead" else 1)
    for name, p in order:
        role = p["role"]
        if role == "pad":
            ns = write_pad(p, plan, rng)
        elif role == "drone":
            ns = write_drone(p, plan, rng)
        elif role == "bass":
            ns = write_bass(p, plan, rng)
        elif role == "ost":
            ns = write_ost(p, plan, rng)
        elif role == "arp":
            ns = write_arp(p, plan, rng)
        elif p.get("double"):   # the same notes as another part (a detuned or octave double)
            ns = [(a, d, n + p.get("transpose", 0), v - p.get("softer", 0)) for a, d, n, v in written.get(p["double"], [])]
        elif role == "lead":
            ns = write_lead(p, plan, rng, p.get("motif", motif))
            if not lead_notes:
                lead_notes = ns
        elif role == "counter":
            ns = write_counter(p, plan, rng, lead_notes)
        elif role == "perc":
            ns = write_perc(p, plan, rng)
        elif role == "color":
            ns = write_color(p, plan, rng)
        else:
            raise ValueError(role)
        if ns:
            written[name] = ns
    length = plan.beats * spb
    n = int(length * SR)
    mix = np.zeros((2, n + 12 * SR), np.float32)
    levels = {}
    for name, ns in written.items():
        p = S["parts"][name]
        a = perform(p, ns, rng, spb)
        lvl = active_db(a)
        g = ROLE_DB[p["role"]] + p.get("level", 0.0) - lvl
        a = _pan(a * (10 ** (g / 20)), p.get("pan", 0.0))
        e = min(mix.shape[1], a.shape[1])
        mix[:, :e] += a[:, :e]
        levels[name] = round(lvl + g, 1)
    fx = S.get("fx", {})
    chain = [{"fx": "hpf", "hz": fx.get("hpf", 32)}]
    if fx.get("lpf"):
        chain.append({"fx": "lpf", "hz": fx["lpf"]})
    chain.append({"fx": "highshelf", "hz": 2500, "db": fx.get("tilt", -3)})
    if fx.get("chorus"):
        chain.append({"fx": "chorus", "rate": 0.25, "depth": 0.3, "mix": fx["chorus"]})
    chain.append({"fx": "reverb", "room": fx.get("room", 0.75), "damp": fx.get("damp", 0.6),
                  "wet": fx.get("wet", 0.22), "dry": 0.9, "width": 1.0})
    mix = dsp.chain(mix, chain, tail=6.0)
    if S.get("loop", True):
        mix = np.concatenate([mix, np.zeros((2, max(0, 2 * n - mix.shape[1])), np.float32)], axis=1)
        mix = mix[:, :n] + mix[:, n:2 * n]
    else:
        mix = dsp.trim(mix, -60)
        mix = dsp.fade(mix, 0.005, 1.5)
    mix = dsp.normalize(mix, S.get("lufs", config.TARGET_LUFS["music"]))
    if out_path:
        dsp.save(out_path, mix, compression=0.6)   # about 100 kbps: 180 pieces of music stay a reasonable download
    return mix, levels, length


def _job(args):
    ev, S, dest = args
    try:
        _, levels, length = render(S, dest)
        return ev, length, levels, None
    except Exception as e:   # one bad spec must not stop the batch
        import traceback
        return ev, 0, {}, traceback.format_exc()


def main():
    sys.path.insert(0, os.path.join(HERE, "scores"))
    import music_catalog as catalog
    ap = argparse.ArgumentParser()
    ap.add_argument("events", nargs="*")
    ap.add_argument("--all", action="store_true")
    ap.add_argument("--audition", action="store_true")
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--force", action="store_true", help="re-render pieces Cole has signed off (status final) too")
    ap.add_argument("--jobs", type=int, default=1)
    ap.add_argument("--register-only", action="store_true", help="register already rendered files, render nothing")
    a = ap.parse_args()
    specs = catalog.specs()
    if a.list:
        for k in sorted(specs):
            print(k, specs[k]["tempo"], specs[k]["meter"], specs[k]["mode"])
        return
    ids = sorted(specs) if a.all else a.events
    # pieces Cole has signed off (status "final" in the inventory) are left alone unless --force
    with open(config.EVENTS_JSON, encoding="utf-8") as f:
        _inv = json.load(f)["events"]
    kept = [ev for ev in ids if _inv.get(ev, {}).get("status") == "final"]
    if kept and not a.force:
        print("final, left alone (--force to re-render): " + ", ".join(kept))
        ids = [ev for ev in ids if ev not in kept]
    import render as render_mod
    jobs = []
    for ev in ids:
        rel = "%s/%s.ogg" % (ev.replace(".", "/"), ev.split(".")[-1] + "_01")
        dest = os.path.join(config.WORK_DIR, "audition", rel) if a.audition else os.path.join(config.GAME_AUDIO_DIR, rel)
        jobs.append((ev, specs[ev], dest))
    if a.register_only:
        results = [(ev, 0, {}, None if os.path.exists(dest) else "missing") for ev, _, dest in jobs]
    elif a.jobs > 1:
        import multiprocessing as mp
        with mp.get_context("fork").Pool(a.jobs, maxtasksperchild=8) as pool:
            results = pool.imap_unordered(_job, jobs)
            results = list(_report(results))
    else:
        results = list(_report(map(_job, jobs)))
    if not a.audition:
        # registration happens here, in one process, so the inventory is never written by two at once
        for ev, length, levels, err in results:
            if err:
                continue
            S = specs[ev]
            rel = "%s/%s.ogg" % (ev.replace(".", "/"), ev.split(".")[-1] + "_01")
            R = {"event": ev, "bus": "music", "spec": S, "layers": []}
            used = sorted({"VSCO-2-CE/" + p["inst"] for p in S["parts"].values()})
            render_mod._register(ev, [rel], R, used)
        _set_phrases({ev: phrases(specs[ev]) for ev, _, _, err in results if not err})


def phrases(S):
    """Section ends in seconds: where the game's "turns" mix may let the music rest."""
    spb = 60.0 / S["tempo"]
    out, beats = [], 0.0
    for sec in S["sections"]:
        beats += sec["bars"] * S["meter"]
        out.append(round(beats * spb, 3))
    return out


def _set_phrases(m):
    import json
    with open(config.EVENTS_JSON, encoding="utf-8") as f:
        data = json.load(f)
    for ev, ph in m.items():
        if ev in data["events"]:
            data["events"][ev]["phrases"] = ph
    with open(config.EVENTS_JSON, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=1, ensure_ascii=False)


def _report(results):
    for ev, length, levels, err in results:
        if err:
            print("%s: FAILED\n%s" % (ev, err), flush=True)
        else:
            print("%s: %.0f s  %s" % (ev, length, " ".join("%s %s" % kv for kv in levels.items())), flush=True)
        yield ev, length, levels, err


if __name__ == "__main__":
    main()
