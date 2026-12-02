"""A Living Ink keeper (2026-12-02 grit pass) placed in an abbey interior.

The keepers are drawn by the party pipeline (art/party/worlds/keepers_left.js, mirrored to face into the rooms),
rigged and imported into the game (data/rigs_li/keeper_<key>.json + assets/art/rigs_li/keeper_<key>/). A room's
keeper entry carries `li`: {key, hide: [bones not drawn, e.g. the rig's own lectern], over_mid / over: [bones drawn
again over the mid / fg layer], loop, pose: {bone: degrees}}. This module composites the rig in its pose from the
game's own layer files, at the room's scale (figure ink height = height_px, ink centre on the feet), for the lit
reference render, the hover outline and the click polygon.
"""
import json, math, os
import numpy as np
from PIL import Image

GAME = os.environ.get('OSTIUM_GAME', '/home/claude/ostium')


def rig(key):
    return json.load(open(os.path.join(GAME, 'data', 'rigs_li', key + '.json')))


def in_set(j, bone, s):
    """bone, or any of its parents, is in s"""
    B = j['bones']
    while bone is not None:
        if bone in s:
            return True
        bone = B.get(bone, {}).get('parent')
    return False


def _mat(a, t):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, -s, t[0]], [s, c, t[1]], [0, 0, 1]], float)


def bone_xform(j, b, angles, cache):
    if b in cache:
        return cache[b]
    B = j['bones']
    if b not in B:
        cache[b] = np.eye(3)
        return cache[b]
    bd = B[b]
    pt = np.eye(3) if bd['parent'] is None else bone_xform(j, bd['parent'], angles, cache)
    p = bd['pivot']
    a = math.radians(float(angles.get(b, 0.0)))
    t = pt @ _mat(0, p) @ _mat(a, (0, 0)) @ _mat(0, (-p[0], -p[1]))
    cache[b] = t
    return t


def scale_k(kp):
    j = rig(kp['li']['key'])
    return kp['height_px'] / (float(j['ground']) - float(j['ink'][1]))


def origin(kp):
    """Screen px of the rig canvas's top-left, and display px per stored rig px."""
    j = rig(kp['li']['key'])
    k = scale_k(kp)
    cx = (j['ink'][0] + j['ink'][2]) / 2.0
    return kp['feet'][0] - cx * k, kp['feet'][1] - float(j['ground']) * k, k


def composite(kp, only=None, frame=(1600, 1000)):
    """RGBA float array of the whole frame with the keeper drawn in its pose (or only the bones in `only`)."""
    li = kp['li']
    j = rig(li['key'])
    hide = set(li.get('hide', []))
    angles = li.get('pose', {})
    ox, oy, k = origin(kp)
    S = np.array([[k, 0, ox], [0, k, oy], [0, 0, 1]], float)
    out = Image.new('RGBA', frame, (0, 0, 0, 0))
    cache = {}
    d = os.path.join(GAME, 'assets', 'art', 'rigs_li', li['key'])
    for l in sorted(j['layers'], key=lambda l: l['z']):
        if in_set(j, l['bone'], hide):
            continue
        if only is not None and not in_set(j, l['bone'], set(only)):
            continue
        im = Image.open(os.path.join(d, l['name'] + '.webp')).convert('RGBA')
        M = S @ bone_xform(j, l['bone'], angles, cache) @ _mat(0, l['pos'])
        inv = np.linalg.inv(M)
        layer = im.transform(frame, Image.AFFINE, tuple(inv[:2].ravel()), resample=Image.BICUBIC)
        out.alpha_composite(layer)
    return np.asarray(out, dtype=np.float32) / 255.0
