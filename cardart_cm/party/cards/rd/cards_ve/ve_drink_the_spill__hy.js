'use strict';
// Chalice. On the steps of a church under a thunder sky fire and water burst together on a foe's shoulder; from below he holds a great gold chalice out at arm's length and catches what falls.
// Anchor: the chalice's mouth under the fall. Layers: church, steps -> foe -> bursts, the two falls -> chalice -> him.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), EL = require('../parts_el2'), E6 = require('../parts_el6'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), { hy, f, INK } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_drink_the_spill', { land: [450, 210] }), Y = B.churchSteps(C, {}), lit = '#ffd89a';
  const p = [370, 172];
  EL.hit(C, 'fire', [p[0] - 14, p[1] - 14], 88, { dir: [-0.2, -1], seed: 5 });
  const F = B.foe(C, [320, Y.step(4) - 2], 446, 1, { bend: [6, 2, -10, -20, -26], dy: [0, 0, 0, 4, 8], head: -14, L: [420, 180], lit, eyes: 'wide', seed: 4, far: null });
  F.sword(F.sh(-1), [206, 262], [176, 184], -100, 140, 9); F.arm(F.sh(1), [412, 292], [424, 384], 'fist');
  const g = [586, 344], k = 1.5, at = -10, sc = 0.84;
  const R = M.monk(C, { torso: 6, head: 2 }, { at: [822, 598 - 316 * sc], scale: sc, mirror: true, lit: { dx: 7, rim: '#ffecc0' } }, { n: { to: [772, 262], open: true, view: 'back', point: 196, bend: 1, drop: 40 }, f: { to: [594, 370], grip: at - 90, bend: 1, len: 1.12, view: 'palm' } });
  R.shadow(822, 598, 100); { const H = require('../parts_ve11'); // the arm that holds the cup in the robe's own cream, inked all round, then the rest of him
    H.crisp(C, () => R.farArm(), { k: 1.42, tint: [1.06, 1, 0.88], w: 3.4 }); H.crisp(C, () => R.draw({ far: false }), { k: 1.15, tint: [1, 1, 1], w: 3.4 }); }
  const G = B.goblet(C, g, at, k, 'gilt', { sh: false, inside: '#6a2c0c' }), mo = G.mouth; PV.halo(C, mo, 110, 0.8, '#ffd070');
  // both fall together, side by side, into it
  B.fireRun(C, [[p[0] + 8, p[1] - 10], [462, 146], [520, 160], [mo[0] - 14, mo[1] - 42], [mo[0] + 12, mo[1] + 4]], [7, 13, 17, 9, 15], { up: 50, n: 11, drops: 0, seed: 5, jit: 0.5 }); B.waterRun(C, [[p[0] + 10, p[1] + 12], [452, 200], [500, 216], [mo[0] - 38, mo[1] - 16], [mo[0] - 20, mo[1] + 6]], [7, 12, 15, 8, 14], { seed: 6, jit: 0.36, drops: 8 });
  PV.flames(C, [[-46, -4, 60], [-24, -14, 84], [-4, -16, 96], [16, -8, 70]].map(([x, y, L], i) => ({ b: [p[0] + x, p[1] + y + 14], a: -92 + (i % 3 - 1) * 9, L, w: 24, s: (i % 2 ? 7 : -7), ph: i })), {});
  B.noWash(C, () => { EL.hit(C, 'water', [p[0] + 22, p[1] + 8], 84, { dir: [1, -0.3], avoid: F.eyesAt, seed: 7 }); });
  { const Q = (x, y) => G.Q(x, y), rim = PV.curve([Q(-35, -56), Q(-24, -48), Q(0, -45), Q(24, -48), Q(35, -56)], 20); C.raw(`<path d="${B.S(rim, false)}" stroke="${INK}" stroke-width="13" fill="none"/><path d="${B.S(rim, false)}" stroke="#f4cc68" stroke-width="6" fill="none"/>`); for (let i = 0; i < 5; i++) { const q = [mo[0] + [30, -46, 40, 8, -30][i], mo[1] - [22, 34, 44, 30, 8][i]]; C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${2.4 + i % 3}" fill="${i % 2 ? '#ffc050' : '#9ce0f4'}" stroke="#2a1408" stroke-width="1.4"/>`); } }
  V.bright(C, 1.15, () => { R.top('f', ['hand']); R.top('n'); }); B.rainSlant(C, 50);
  return C.svg(); };

module.exports = require('../parts_mx').livingSkin(module.exports);
