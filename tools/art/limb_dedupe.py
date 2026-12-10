"""Removes limb art that sits in two bone layers at once (Cole, 2026-12-10: the Ship's Surgeon's arm showed twice).

The art pipeline draws a limb once and clips a copy for each bone (split() in art/party). Where a builder's clip
regions overlap, as two half-planes square to each segment do once a joint bends, a whole segment lands in both its
own layer and its parent's. At rest the copies coincide; once the motions turn the two bones apart, the limb shows
twice. This pass works on the imported layers: for each upper arm / forearm, forearm / hand, thigh / shin and
shin / foot pair it finds pixels drawn in both bones' layers (same place, same colour), and keeps each only in the bone
on its side of the line that bisects the joint. Within a disk round the joint both copies stay, so the joint still
closes when it bends. Pixels only one bone drew are never touched, and the rest pose looks the same.

Usage: python3 tools/art/limb_dedupe.py [key ...]   (no keys: every rig in data/rigs_li; --dry lists without writing)
import_living_ink.py runs it on every rig it imports.
"""
import json, os, re, sys, glob
import numpy as np
from PIL import Image
try:
    import scipy.ndimage as ndi   # optional: only for clearing specks
except ImportError:
    ndi = None

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
Q = 90
PAIRS = [("upperarm", "forearm"), ("forearm", "hand"), ("thigh", "shin"), ("shin", "foot"),
         ("upperarm", "lowerarm"), ("lowerarm", "hand")]
COL_TOL = 20      # max channel difference for two pixels to count as the same drawing (matched within a pixel, so WebP noise stays under it)
MIN_FAR = 0.04    # pairs with less doubled art than this (share of the child's pixels, away from the joint) are left alone


def _split(name):
    m = re.match(r"^(.*?)(upperarm|forearm|lowerarm|hand|thigh|shin|foot)(.*)$", name)
    return (m.group(1), m.group(2), m.group(3)) if m else None


def pairs_of(bones):
    out = []
    for b, v in bones.items():
        p = v.get("parent")
        sb, sp = _split(b), _split(p or "")
        if not sb or not sp or sb[0] != sp[0] or sb[2] != sp[2]:
            continue
        if (sp[1], sb[1]) in PAIRS:
            kids = [k for k, w in bones.items() if w.get("parent") == b]
            out.append((p, b, kids[0] if len(kids) == 1 else None))
    return out


def dedupe(key, write=True, verbose=False):
    jp = os.path.join(ROOT, "data", "rigs_li", key + ".json")
    rig = json.load(open(jp))
    bones, layers = rig.get("bones", {}), rig.get("layers", [])
    d = os.path.join(ROOT, "assets", "art", "rigs_li", key)
    prs = pairs_of(bones)
    if not prs:
        return []
    ims = {}
    for l in layers:
        f = os.path.join(d, l["name"] + ".webp")
        if os.path.exists(f):
            ims[l["name"]] = np.array(Image.open(f).convert("RGBA"))
    orig = {n: a.copy() for n, a in ims.items()}
    xs = [l["pos"][0] for l in layers if l["name"] in ims] + [0]
    ys = [l["pos"][1] for l in layers if l["name"] in ims] + [0]
    ox, oy = -int(np.floor(min(xs))) + 2, -int(np.floor(min(ys))) + 2
    W = max(int(np.ceil(l["pos"][0])) + ox + ims[l["name"]].shape[1] for l in layers if l["name"] in ims) + 2
    H = max(int(np.ceil(l["pos"][1])) + oy + ims[l["name"]].shape[0] for l in layers if l["name"] in ims) + 2
    at = {l["name"]: (int(round(l["pos"][0])) + ox, int(round(l["pos"][1])) + oy) for l in layers if l["name"] in ims}
    by_bone = {}
    for l in sorted(layers, key=lambda q: q["z"]):
        if l["name"] in ims:
            by_bone.setdefault(l["bone"], []).append(l["name"])

    def comp(bone):
        c = np.zeros((H, W, 4), np.float32)
        for n in by_bone.get(bone, []):
            a = ims[n].astype(np.float32)
            x, y = at[n]
            h, w = a.shape[:2]
            s = c[y:y + h, x:x + w]
            al = a[..., 3:] / 255.0
            s[..., :3] = a[..., :3] * al + s[..., :3] * (1 - al)
            s[..., 3] = np.maximum(s[..., 3], a[..., 3])
        return c

    piv = lambda b: np.array(bones[b]["pivot"], np.float32) + (ox, oy)
    changed, report, removed = set(), [], {}
    for par, ch, gch in prs:
        if not by_bone.get(par) or not by_bone.get(ch):
            continue
        C = comp(ch)
        J = piv(ch)
        cy, cx = np.nonzero(C[..., 3] > 128)
        if len(cx) < 30:
            continue
        dist_c = np.hypot(cx - J[0], cy - J[1])
        ln = dist_c.max()
        thick = len(cx) / max(ln, 1.0)
        r = max(0.5 * thick, 6.0)
        dU = J - piv(par)
        if gch is not None and np.hypot(*(piv(gch) - J)) > 0.25 * ln:
            dF = piv(gch) - J
        else:   # no single child bone: the far half of the child's own pixels says which way it runs
            far = dist_c > 0.5 * ln
            dF = np.array([cx[far].mean() - J[0], cy[far].mean() - J[1]], np.float32)
        nU, nF = np.linalg.norm(dU), np.linalg.norm(dF)
        if nU < 1 or nF < 1:
            continue
        jb = dU / nU + dF / nF
        if np.linalg.norm(jb) < 0.2:   # folded straight back on itself: no line splits it
            report.append((par, ch, "skipped, folded"))
            continue
        jb /= np.linalg.norm(jb)
        yy, xx = np.mgrid[0:H, 0:W]
        s = (xx - J[0]) * jb[0] + (yy - J[1]) * jb[1]
        out = np.hypot(xx - J[0], yy - J[1]) > r
        # a pixel is doubled where some layer of the other bone holds the same drawing there: compared layer by layer,
        # since a bone's own later layers (a boot over the trouser) change its composite but not the copy beneath
        def matched(bone, other_bone):
            res = {}
            for n in by_bone[bone]:
                a = ims[n]; x, y = at[n]; h, w = a.shape[:2]
                m = np.zeros((h, w), bool)
                for o in by_bone[other_bone]:
                    b = ims[o]; bx, by = at[o]; bh, bw = b.shape[:2]
                    x0, y0, x1, y1 = max(x, bx), max(y, by), min(x + w, bx + bw), min(y + h, by + bh)
                    if x0 >= x1 or y0 >= y1:
                        continue
                    A = a[y0 - y:y1 - y, x0 - x:x1 - x].astype(np.int16); B = b[y0 - by:y1 - by, x0 - bx:x1 - bx].astype(np.int16)
                    # each layer was cropped and scaled on its own, so a copy's edge can sit a pixel off: match within one
                    ok = np.zeros(A.shape[:2], bool)
                    Bp = np.pad(B, ((1, 1), (1, 1), (0, 0)))
                    for dy in (0, 1, 2):
                        for dx in (0, 1, 2):
                            S = Bp[dy:dy + A.shape[0], dx:dx + A.shape[1]]
                            ok |= (S[..., 3] >= 0.6 * A[..., 3]) & ((np.abs(A[..., :3] - S[..., :3]).max(-1) <= COL_TOL) | (A[..., 3] < 200))
                    ok &= A[..., 3] > 0
                    m[y0 - y:y1 - y, x0 - x:x1 - x] |= ok
                res[n] = m
            return res
        mp, mc = matched(par, ch), matched(ch, par)
        far_c = np.zeros((H, W), bool)
        for n, m in mc.items():
            x, y = at[n]; h, w = m.shape
            far_c[y:y + h, x:x + w] |= m & (ims[n][..., 3] > 128)
        share = (far_c & out).sum() / max(len(cx), 1)
        if share < MIN_FAR:
            continue
        n_drop = 0
        for bone, mm_, side_ in ((par, mp, s > 0), (ch, mc, s < 0)):   # parent loses what lies past the joint, child what lies before
            for n, m in mm_.items():
                x, y = at[n]; h, w = m.shape
                mm = m & out[y:y + h, x:x + w] & side_[y:y + h, x:x + w]
                k = int(mm.sum())
                if k:
                    ims[n][..., 3][mm] = 0
                    changed.add(n)
                    n_drop += k
                    removed.setdefault(n, np.zeros(mm.shape, bool)).__ior__(mm)
        # stray bits: small pieces of a layer lying wholly on the other bone's side of the joint (the ends of a copy's
        # outline that matched nothing) would float off the limb in motion
        if ndi is not None:
            for bone, side_ in ((par, s > 0), (ch, s < 0)):
                for n in by_bone[bone]:
                    a = ims[n]; x, y = at[n]; h, w = a.shape[:2]
                    wrong = (side_ & out)[y:y + h, x:x + w]
                    # pieces of what lies on the wrong side, even where they run on into the joint's disk (an outline's
                    # end); faint WebP haze (alpha under 40) would join everything, so it is left out of the pieces
                    lab, k = ndi.label((a[..., 3] > 40) & wrong, structure=np.ones((3, 3)))
                    if not k:
                        continue
                    idx = np.arange(1, k + 1)
                    size = ndi.sum(np.ones_like(lab), lab, index=idx)
                    bad = idx[size < 150]
                    if len(bad):
                        mm = ndi.binary_dilation(np.isin(lab, bad), iterations=2) & wrong & (a[..., 3] > 0)
                        a[..., 3][mm] = 0
                        changed.add(n)
                        n_drop += int(mm.sum())
                        removed.setdefault(n, np.zeros(mm.shape, bool)).__ior__(mm)
        report.append((par, ch, "%.2f doubled, %d px cleared" % (share, n_drop)))
    # specks: a few pixels of a copy's edge left floating where the rest of it was cleared
    if ndi is not None:
        for n, mm in removed.items():
            a = ims[n]
            near = ndi.binary_dilation(mm, iterations=3)
            lab, k = ndi.label(a[..., 3] > 40, structure=np.ones((3, 3)))
            if not k:
                continue
            size = ndi.sum(np.ones_like(lab), lab, index=np.arange(1, k + 1))
            inside = ndi.sum(near, lab, index=np.arange(1, k + 1))
            bad = np.nonzero((size < 150) & (inside >= 0.7 * size))[0] + 1
            if len(bad):
                a[..., 3][ndi.binary_dilation(np.isin(lab, bad), iterations=2) & near] = 0
    # the rest pose must not change: where clearing a copy uncovered something else (the copy left was under another
    # layer), the pixels go back
    if changed:
        def rest(src):
            c = np.zeros((H, W, 4), np.float32)
            for l in sorted(layers, key=lambda q: q["z"]):
                n = l["name"]
                if n not in src:
                    continue
                a = src[n].astype(np.float32); x, y = at[n]; h, w = a.shape[:2]
                s_ = c[y:y + h, x:x + w]; al = a[..., 3:] / 255.0
                s_[..., :3] = a[..., :3] * al + s_[..., :3] * (1 - al); s_[..., 3:] = 255 * al + s_[..., 3:] * (1 - al)
            return c
        r0 = rest(orig)
        for _ in range(3):
            r1 = rest(ims)
            # a copy's edge may sit a pixel off the one cleared (each layer was scaled on its own): a line that moved
            # by a pixel is the same line; anything else that changed goes back
            p1 = np.pad(r1, ((1, 1), (1, 1), (0, 0)), mode="edge")
            dmin = np.full((H, W), 1e9, np.float32)
            for dy in (0, 1, 2):
                for dx in (0, 1, 2):
                    dmin = np.minimum(dmin, np.abs(r0 - p1[dy:dy + H, dx:dx + W]).max(-1))
            # both ways: nothing of the old picture lost, and nothing new uncovered (a pale line from a layer below)
            p0 = np.pad(r0, ((1, 1), (1, 1), (0, 0)), mode="edge")
            dnew = np.full((H, W), 1e9, np.float32)
            for dy in (0, 1, 2):
                for dx in (0, 1, 2):
                    dnew = np.minimum(dnew, np.abs(r1 - p0[dy:dy + H, dx:dx + W]).max(-1))
            bad = (dmin > 32) | (dnew > 32)
            # except thin ink: a copy's outline left where the copy is gone would float beside the limb in motion; an
            # outline that only showed through the other bone's copy is the art's layering. Filled areas (a cuff, a
            # patch) always go back, however dark.
            lum = r0[..., :3].mean(-1) * (r0[..., 3] / 255.0) + 235 * (1 - r0[..., 3] / 255.0)
            if ndi is not None:
                thin = bad & ~ndi.binary_opening(bad, structure=np.ones((3, 3)))
                # and only where what shows instead blends with what is round it (not a highlight uncovered)
                loc = np.stack([ndi.uniform_filter(r1[..., c], 7) for c in range(3)], -1)
                blends = np.abs(r1[..., :3] - loc).max(-1) < 40
                bad &= ~(thin & (lum < 90) & blends)
            if not bad.any():
                break
            for n in list(changed):
                x, y = at[n]; h, w = ims[n].shape[:2]
                m = bad[y:y + h, x:x + w] & (ims[n][..., 3] != orig[n][..., 3])
                ims[n][..., 3][m] = orig[n][..., 3][m]
        changed = {n for n in changed if (ims[n][..., 3] != orig[n][..., 3]).any()}
    if write:
        for n in changed:
            Image.fromarray(ims[n], "RGBA").save(os.path.join(d, n + ".webp"), quality=Q, method=6, exact=True)   # exact: keep the colour under cleared pixels, or WebP bleeds it into their neighbours
    if verbose:
        for r_ in report:
            print(key, *r_)
    return report


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    keys = args or sorted(os.path.basename(p)[:-5] for p in glob.glob(os.path.join(ROOT, "data", "rigs_li", "*.json")))
    for k in keys:
        try:
            dedupe(k, write="--dry" not in sys.argv, verbose=True)
        except Exception as e:   # a rig without layers on disk, or an old format
            print(k, "error", e)
