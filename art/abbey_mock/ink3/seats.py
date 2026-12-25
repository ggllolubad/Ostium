"""Who sits where in the abbey's rooms, planned in space first (2026-12-24, Cole: "guests in guest house not interacting with table/ floating").
Every sitter is a small skeleton in metres in the room: hips on the bench, elbows, wrists and fingers ON the wood. From it come
    points(room)            the joints on the drawing's own canvas (600 x 820, 325 px a metre, ground y 790, x 300 at the hips), as the room's camera sees
                            them: art/party/worlds/keeper_seated2.js draws its limbs along these. `python3 seats.py` writes them to seats.json beside it
    shadows(S, room, who)   the same limbs as solids nobody sees, so that arms, trunk and thighs throw true shadows on table and bench
A sitter is given facing +x with x measured from the table's edge (e: + is over the wood), y up, z from his own middle toward us NEGATIVE; `flip` turns him to face -x."""
import json, os
import numpy as np
A = np.asarray
HERE = os.path.dirname(os.path.abspath(__file__))
PPM, GX, GY = 325, 300, 790
CAMS = {'guesthouse': dict(cx=-.05, cz=.75, E=1.6, HZ=500, FL=860, th=.0254), 'scriptorium': dict(cx=-.05, cz=.75, E=1.65, HZ=530, FL=860, th=.0254)}
TH = .76
LO, UP, OVER = .80, .25 / .62, .022        # a carrel's slope: its height at the edge, its rise a metre, half the board's thickness
def slope(e): return LO + OVER + UP * e
# e: where the table's edge is, z: his middle, hip: how far his hips are behind the edge
P = {
  # the soldier: leans in on both forearms, bowl between them, bread in the near fist
  'soldier': dict(room='guesthouse', e=-.80, z=2.98, flip=False, hip=-.36, J=dict(
      hip=(-.36, .57, 0), kneeN=(.10, .56, -.13), kneeF=(.10, .56, .13), shN=(-.15, 1.04, -.21), shF=(-.10, 1.06, .20), neck=(-.10, 1.13, 0), head=(.01, 1.262, 0),
      elN=(.045, .832, -.28), wrN=(.265, .806, -.17), haN=(.36, .790, -.11), elF=(.06, .822, .27), wrF=(.28, .80, .235), haF=(.37, .80, .20))),
  # the woman: near elbow planted, cup held before her mouth; the far forearm flat on the wood beside her bowl
  'woman': dict(room='guesthouse', e=-.80, z=4.44, flip=False, hip=-.35, J=dict(
      hip=(-.35, .56, 0), kneeN=(.10, .55, -.11), kneeF=(.10, .55, .11), shN=(-.17, 1.03, -.18), shF=(-.12, 1.05, .17), neck=(-.12, 1.115, 0), head=(-.03, 1.28, 0),
      elN=(.055, .815, -.21), wrN=(.150, 1.02, -.10), haN=(.185, 1.09, -.06), elF=(.05, .810, .20), wrF=(.28, .795, .05), haF=(.38, .785, .00))),
  # the old pilgrim: both forearms down, both hands round the cup that stands on the wood
  'pilgrim': dict(room='guesthouse', e=.60, z=4.45, flip=True, hip=-.35, J=dict(
      hip=(-.35, .56, 0), kneeN=(.10, .55, -.11), kneeF=(.10, .55, .11), shN=(-.17, 1.02, -.18), shF=(-.12, 1.04, .17), neck=(-.11, 1.10, 0), head=(-.01, 1.265, 0),
      elN=(.050, .822, -.23), wrN=(.255, .808, -.08), haN=(.33, .82, -.04), elF=(.06, .815, .20), wrF=(.26, .805, .08), haF=(.33, .82, .04), cup=(.345, .762, 0))),
  # the boy: gone forward over his folded arms, chest on the edge, cheek on the near forearm
  'boy': dict(room='guesthouse', e=.60, z=2.86, flip=True, hip=-.37, J=dict(
      hip=(-.37, .56, 0), kneeN=(.08, .55, -.12), kneeF=(.08, .55, .12), shN=(-.02, .93, -.17), shF=(.02, .94, .17), neck=(.05, .97, 0), head=(.175, .928, -.03),
      elN=(.09, .828, -.26), wrN=(.31, .800, -.10), haN=(.39, .785, -.05), elF=(.13, .815, .20), wrF=(.36, .795, .02), haF=(.45, .785, -.02))),
  # the old brother reading: forearms on the slope, a finger under the line, the other hand holding the leaf down. e: the front edge of the carrel
  'reader': dict(room='scriptorium', e=-2.38, z=4.5, flip=True, hip=-.47, J=dict(
      hip=(-.47, .56, 0), footN=(-.135, 0, -.12), footF=(-.105, 0, .11), shN=(-.27, 1.075, -.06), shF=(-.15, 1.095, .06), neck=(-.19, 1.15, 0), head=(-.08, 1.305, 0),
      elN=(-.115, .872, -.17), wrN=(.105, .930, -.11), haN=(.20, .97, -.075), elF=(-.045, .872, .14), wrF=(.165, .930, .09), haF=(.265, .99, .065))),
  # the young one writing: the quill in the near hand, the other flat on the leaf
  'writer': dict(room='scriptorium', e=2.38, z=7.0, flip=False, hip=-.47, J=dict(
      hip=(-.47, .56, 0), footN=(-.135, 0, -.11), footF=(-.105, 0, .10), shN=(-.26, 1.045, -.06), shF=(-.14, 1.065, .06), neck=(-.18, 1.12, 0), head=(-.065, 1.265, 0),
      elN=(-.115, .870, -.17), wrN=(.095, .925, -.10), haN=(.19, .965, -.065), elF=(-.045, .872, .14), wrF=(.165, .930, .08), haF=(.265, .99, .05))),
}


def at(w, q):
    """a point given from the table's edge -> the room"""
    d = P[w]; s = -1 if d['flip'] else 1; q = A(q, float)
    return np.stack([d['e'] + s * q[..., 0], q[..., 1], d['z'] + q[..., 2]], -1)


def stage(room, p):
    c = CAMS[room]; p = A(p, float); dx, dz = p[..., 0] - c['cx'], p[..., 2] - c['cz']; a, b = np.cos(c['th']), np.sin(c['th'])
    X, Y, Z = dx * a - dz * b, p[..., 1] - c['E'], dx * b + dz * a
    return np.stack([800 + c['FL'] * X / Z, c['HZ'] - c['FL'] * Y / Z], -1), Z


def foot(w):
    """where the figure's canvas stands in the room (its x 300, y 790), and its light"""
    d = P[w]; return tuple(at(w, (d['hip'], 0, 0)))


def canvas(w, q):
    d = P[w]; o, z0 = stage(d['room'], A(foot(w))); k = CAMS[d['room']]['FL'] / z0 / PPM; s, _ = stage(d['room'], at(w, q)); u = (s - o) / k
    if d['flip']: u = u * (-1, 1)
    return np.round(u + (GX, GY), 1)


def points():
    o = {}
    for w, d in P.items():
        J = {k: canvas(w, v).tolist() for k, v in d['J'].items()}; T = TH if d['room'] == 'guesthouse' else None
        J['edge'] = canvas(w, [(0, TH, z) for z in (-.5, -.25, 0, .25, .5)]).tolist(); J['px'] = round(CAMS[d['room']]['FL'] / stage(d['room'], A(foot(w)))[1] / PPM, 4) * 1.0
        o[w] = J
    return o


if __name__ == '__main__':
    f = os.path.join(HERE, '../../party/worlds/seats.json'); json.dump(points(), open(f, 'w'), indent=1); print(json.dumps(points()))
