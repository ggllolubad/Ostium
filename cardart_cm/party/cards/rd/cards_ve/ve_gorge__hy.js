'use strict';
// Brazen Laver. In a temple court after sunset he leans on the rim of a bronze basin as wide as a cart on lion's feet: all the fire on an armed foe is torn off it in one long twist and pours down into the basin.
// Anchor: the basin. Layers: court -> foe, what still burns on it -> basin -> him behind it -> hands on the rim -> the twist.
const K = require('../r2kit'), PV = require('../parts_pv'), E9 = require('../parts_el9'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), { hy, f, INK } = K;
module.exports = () => { const C = hy.card('ve_gorge', { land: [640, 340] }); C6.templeCourt(C, {}); const lit = '#ffb060';
  const c = [690, 366], R = 236, H = 228, rim = u => [c[0] + u * R, c[1] - R * 0.2 * Math.sqrt(1 - u * u)];
  const F = V.foe(C, [186, 596], 440, 1, { bend: [-18, -10, 0, 4, -4], L: [420, 200], lit, eyes: 'wide', seed: 5, head: -6, far: null });
  C6.foeSword(C, F, F.sh(-1), [84, 388], [58, 296], -94, 190, 11); F.arm(F.sh(1), [272, 400], [334, 446], 'open');
  const at = [806, 292], sc = 0.78, R0 = M.monk(C, { torso: 14, head: 4 }, { at, scale: sc, mirror: true, lit: { dx: 7, rim: '#ffcc80' } }, { n: { to: M.add(rim(0.56), [0, -10]), flat: true, flip: true, point: 172, cup: 0.1, bend: 1 }, f: { to: M.add(rim(0.02), [0, -10]), flat: true, flip: true, point: 176, cup: 0.1, bend: 1 } });
  PV.halo(C, [800, 220], 260, 0.35, '#ffb060'); V.bright(C, 1.12, () => R0.draw(), [1.06, 1, 0.9]);
  C6.brazenLaver(C, c, R, H, { fill: (p, rx, ry) => C6.fireBath(C, p, rx, ry) });
  V.bright(C, 1.12, () => { R0.top('f', ['hand']); R0.top('n', ['hand']); }, [1.06, 1, 0.9]);
  // the last of it leaving the cloth, then the twist
  for (const [q, w] of [[[F.at(8, 0.5), [262, 420], [276, 340], [292, 300]], 9], [[F.at(16, 0.2), [236, 330], [262, 306], [292, 292]], 12], [[F.H(-10, -120), [214, 150], [258, 200], [296, 276]], 9]]) E9.flame9(C, q, w, { seed: Math.round(w * 3 + q[1][0]), w0: 0.2 });
  C6.fireRope(C, [[262, 318], [322, 268], [400, 190], [480, 146], [556, 168], [600, 250], [602, 330], [596, 374]], { amp: [4, 20, 30, 28, 16], turns: 2.4, w: 17, n: 5 });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
