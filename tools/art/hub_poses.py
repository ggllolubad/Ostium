"""Hub poses: how each calling stands at ease in the Abbey (2026-12-02). The rigs are drawn in their fight stance; at
home the company drops their guard. Each pose sets the arms by hand (bone angles) and brings the feet in under the hips
with two-bone leg IK, so the stance narrows without a foot leaving the ground: the pelvis drops a little to keep the
knees soft, and each foot is turned back flat.

Writes data/hub_poses.json: {rig_key: [{name, angles, offset_y, lean}]} for every hero rig (base and path rigs), each
pose solved against that rig's own bone pivots.

Usage: python3 tools/art/hub_poses.py
"""
import json, math, os, glob

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
CALLINGS = ['bulwark', 'duelist', 'elementalist', 'alchemist', 'oracle', 'hexweaver', 'vessel', 'billman', 'pursuivant']

# arm and head angles per calling, by pose; 'stance' is how much of the fight stance's width is kept (1 = as drawn)
POSES = {
    'bulwark': [
        {'name': 'at_ease', 'stance': 0.55, 'angles': {'upperarm_n': -15, 'forearm_n': 80, 'hand_n': 60, 'head': 8, 'torso': 2}},
        {'name': 'watchful', 'stance': 0.6, 'angles': {'upperarm_n': -10, 'forearm_n': 75, 'hand_n': 70, 'head': -3, 'torso': 1}},
    ],
    'duelist': [
        {'name': 'point_down', 'stance': 0.5, 'angles': {'upperarm_f': -95, 'forearm_f': -70, 'hand_f': -20, 'upperarm_n': 35, 'forearm_n': 15, 'rapier': 45, 'head': 3}},
        {'name': 'hand_on_hip', 'stance': 0.45, 'angles': {'upperarm_f': -70, 'forearm_f': -140, 'hand_f': -30, 'upperarm_n': 40, 'forearm_n': 0, 'rapier': 60, 'head': -4}},
    ],
    'elementalist': [
        {'name': 'warming', 'stance': 0.7, 'angles': {'upperarm_f': 10, 'forearm_f': 15, 'head': 8}},
        {'name': 'reading', 'stance': 0.7, 'angles': {'upperarm_f': 20, 'forearm_f': 30, 'head': 14, 'torso': 3}},
    ],
    'alchemist': [
        # from the low-ready rest (revision pass, 2026-12-16): the flask lifted to the chest to swirl it, or let hang low
        {'name': 'swirling', 'stance': 0.7, 'angles': {'upperarm_f': -10, 'forearm_f': -35, 'hand_f': 20, 'head': 8}},
        {'name': 'flask_low', 'stance': 0.65, 'angles': {'upperarm_f': 18, 'forearm_f': 34, 'hand_f': -14, 'head': 4, 'torso': 1}},
    ],
    'oracle': [
        {'name': 'still', 'stance': 0.8, 'angles': {'upperarm_n': 30, 'forearm_n': 40, 'head': 10}},
        {'name': 'counting', 'stance': 0.8, 'angles': {'upperarm_n': 20, 'forearm_n': 20, 'head': 16, 'torso': 2}},
    ],
    'hexweaver': [
        {'name': 'pin_down', 'stance': 0.6, 'angles': {'upperarm_f': 110, 'forearm_f': -40, 'head': 10}},
        {'name': 'whispering', 'stance': 0.6, 'angles': {'upperarm_f': 130, 'forearm_f': -30, 'hand_f': -30, 'upperarm_n': -10, 'head': 14, 'torso': 3}},
    ],
    'vessel': [
        {'name': 'bowed', 'stance': 1.0, 'angles': {'upperarm_n': 3, 'forearm_n': -10, 'upperarm_f': -3, 'forearm_f': 10, 'head': 16, 'torso': 2}},
        {'name': 'open', 'stance': 1.0, 'angles': {'upperarm_n': 5, 'forearm_n': -20, 'upperarm_f': -5, 'forearm_f': 20, 'head': 12}},
    ],
    # the new callings (2026-12-17): the weapon arms keep their two-handed hold, so only the stance, head and torso ease
    'billman': [
        {'name': 'at_ease', 'stance': 0.6, 'angles': {'head': 6, 'torso': 2}},
        {'name': 'watchful', 'stance': 0.65, 'angles': {'head': -2, 'torso': 1}},
    ],
    'pursuivant': [
        {'name': 'at_ease', 'stance': 0.6, 'angles': {'head': 8, 'torso': 2}},
        {'name': 'watchful', 'stance': 0.65, 'angles': {'head': -3}},
    ],
}


def solve_leg(hip, knee, ank, target):
    """Two-bone IK: thigh and shin angles (degrees, shin relative to thigh) that put the ankle at target, bending the
    knee the way the drawing bends it."""
    L1 = math.dist(hip, knee); L2 = math.dist(knee, ank)
    dx, dy = target[0] - hip[0], target[1] - hip[1]
    d = min(math.hypot(dx, dy), L1 + L2 - 1e-3)
    a = math.atan2(dy, dx)
    cos_k = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)
    k = math.acos(max(-1, min(1, cos_k)))
    # which side the knee falls on in the drawing
    cr = (knee[0] - hip[0]) * (ank[1] - hip[1]) - (knee[1] - hip[1]) * (ank[0] - hip[0])
    s = -1 if cr > 0 else 1
    kn = (hip[0] + L1 * math.cos(a + s * k), hip[1] + L1 * math.sin(a + s * k))
    ang = lambda p, q: math.atan2(q[1] - p[1], q[0] - p[0])
    th = math.degrees(ang(hip, kn) - ang(hip, knee))
    sh = math.degrees(ang(kn, target) - ang(knee, ank)) - th
    return th, sh


# path rigs whose props are held differently from the base drawing: a staff planted on the ground stays where it is
KEEP_ARMS = {'hexweaver__doomsayer', 'oracle__chronomancer'}
ARM_BONES = {'upperarm_f', 'forearm_f', 'hand_f', 'upperarm_n', 'forearm_n', 'hand_n'}


def solve(rig, pose, key=''):
    B = rig['bones']
    out = {k: v for k, v in pose.get('angles', {}).items() if not (key in KEEP_ARMS and k in ARM_BONES)}
    oy = 0.0
    st = pose.get('stance', 1.0)
    legs = [l for l in (('thigh_f', 'shin_f', 'foot_f'), ('thigh_n', 'shin_n', 'foot_n')) if all(b in B for b in l)]
    if legs and st < 0.999:
        px = B['pelvis']['pivot'][0]
        P = lambda b: B[b]['pivot']
        # drop the pelvis so the longer leg keeps a soft knee once the feet come in
        reach = []
        for th, sh, ft in legs:
            ax = px + (P(ft)[0] - px) * st
            L = math.dist(P(th), P(sh)) + math.dist(P(sh), P(ft))
            dx = ax - P(th)[0]
            reach.append(math.sqrt(max(0, (L * 0.985) ** 2 - dx * dx)) - (P(ft)[1] - P(th)[1]))
        oy = max(0.0, min(reach))
        for th, sh, ft in legs:
            tgt = (px + (P(ft)[0] - px) * st, P(ft)[1] - oy)
            a1, a2 = solve_leg(P(th), P(sh), P(ft), tgt)
            out[th] = out.get(th, 0) + a1
            out[sh] = out.get(sh, 0) + a2
            out[ft] = out.get(ft, 0) - a1 - a2
    return {'name': pose['name'], 'angles': {k: round(v, 2) for k, v in out.items() if k in B}, 'offset_y': round(oy, 2), 'lean': pose.get('lean', 0.0)}


# the company's places at the garth's fire (2026-12-02, Cole: the heroes stood round the cross with nothing to do):
# seated on the bench by the brazier, or down on one knee at the cross. Solved per rig like the standing poses.
ACTS = {
    'sit': {'torso': 3, 'head': 6},
    'kneel': {'torso': 2, 'head': 16},
}


def solve_act(rig, act, base_pose, key=''):
    B = rig['bones']
    legs = [l for l in (('thigh_f', 'shin_f', 'foot_f'), ('thigh_n', 'shin_n', 'foot_n')) if all(b in B for b in l)]
    if len(legs) < 2:
        return None
    P = lambda b: B[b]['pivot']
    out = {k: v for k, v in base_pose.get('angles', {}).items() if k in ARM_BONES or k in ('rapier', 'mace', 'staff')}
    for k, v in ACTS[act].items():
        out[k] = out.get(k, 0) + v
    L1 = sum(math.dist(P(th), P(sh)) for th, sh, ft in legs) / 2
    L2 = sum(math.dist(P(sh), P(ft)) for th, sh, ft in legs) / 2
    hip_y = sum(P(th)[1] for th, sh, ft in legs) / 2
    ank_y = sum(P(ft)[1] for th, sh, ft in legs) / 2
    # the leg whose foot is further forward (the figure faces right) is the front one
    legs.sort(key=lambda l: P(l[2])[0])
    back, front = legs[0], legs[1]
    if act == 'sit':
        # hips down to the seat (the shin's length above the ground), both feet forward under the knees
        oy = (ank_y - L2 * 0.98) - hip_y
        tg = {front: (P(front[0])[0] + L1 * 0.9, ank_y - oy), back: (P(back[0])[0] + L1 * 0.72, ank_y - oy)}
    else:
        # down on the back knee: hips a thigh's length above the ground, the back shin laid along the ground behind,
        # the front foot planted ahead under its knee
        oy = (ank_y - L1 * 1.02) - hip_y
        tg = {back: (P(back[0])[0] - L2 * 0.92, ank_y - oy - 4), front: (P(front[0])[0] + L1 * 0.78, ank_y - oy)}
    for leg, t in tg.items():
        th, sh, ft = leg
        a1, a2 = solve_leg(P(th), P(sh), P(ft), t)
        out[th] = out.get(th, 0) + a1
        out[sh] = out.get(sh, 0) + a2
        out[ft] = out.get(ft, 0) - a1 - a2 + (0 if not (act == 'kneel' and leg == back) else 70)
    wrap = lambda v: (v + 180) % 360 - 180
    return {'name': act, 'angles': {k: round(wrap(v), 2) for k, v in out.items() if k in B}, 'offset_y': round(oy, 2), 'lean': 0.0}


def main():
    res = {}
    for f in sorted(glob.glob(os.path.join(ROOT, 'data', 'rigs_li', '*.json'))):
        key = os.path.basename(f)[:-5]
        base = key.split('__')[0]
        if base not in POSES:
            continue
        rig = json.load(open(f))
        res[key] = [solve(rig, p, key) for p in POSES[base]]
        for act in ACTS:
            sa = solve_act(rig, act, POSES[base][0], key)
            if sa:
                res.setdefault('_acts', {}).setdefault(key, {})[act] = sa
    json.dump(res, open(os.path.join(ROOT, 'data', 'hub_poses.json'), 'w'), indent=1)
    print('hub poses for', len(res), 'rigs')


if __name__ == '__main__':
    main()
