'use strict';
// The Glacier Splits (WC, 2026-12-23). The tongue of a glacier seen from the crag above it. The Vessel has set the foot of his staff on the ice -> from it one crack runs down the whole glacier -> fire and steam stand up out of it under three foes; one goes in, two reel back from the edges.
// Anchor: the staff's foot, where the crack begins. Layers: mountains, glacier -> crack, fire -> foes far to near -> his crag -> him, staff.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_ve4'), V4 = require('../parts_ve4a'), A = require('../parts_al'), A2 = require('../parts_al2'), A5 = require('../parts_al5'), V = require('../parts_pv5'), G = require('../parts_wo1'), I = require('../parts_wo3'), { hy } = K;
module.exports = () => { const C = hy.card('w_rime_the_glacier_splits', { land: [560, 330], course: 'fire' }), lit = '#ffd8a8';
  I.glacier(C, {});
  const S = [392, 560], sc = 0.86;
  const rf = I.rift(C, [[S[0], S[1], 8], [452, 520, 30], [500, 474, 54], [566, 432, 74], [610, 384, 60], [690, 350, 48], [706, 310, 30], [770, 280, 22], [790, 250, 14], [836, 226, 8], [850, 206, 3]]);
  const lk = '#ffb868', foe = (p, H, k, o) => { G.shade(C, p[0], p[1], k * 110, k * 14, 0.5, '#0a2c42'); const Z = A5.foeTall(C, p, H, { k, L: [560, 430], lit: lk, glow: 0.2, eyes: 'wide', shadow: false, ...o }); return Z; };
  // steam out of the deep, behind them
  G.steamCloud(C, [[[560, 420], [540, 340], [580, 270], [560, 190], [620, 110], [700, 90], [690, 170], [720, 240], [690, 310], [660, 380]], [[740, 300], [740, 230], [780, 180], [770, 120], [830, 90], [850, 150], [830, 210], [800, 280]]], { body: '#e8dcd0', shade: '#8c98a4', lite: '#ffffff', seed: 12, thin: 0.4, op: 0.75, tear: 50, blur: 3 });
  // far one, left of the crack, thrown back
  V.armed(C, [640, 222], [612, 212], [600, 180], 0.28, -104, { kind: 'axe', L: 32, side: 1, rim: lk }); foe([662, 312], 142, 0.27, { face: 1, bend: [10, 4, -4, -10, -16], head: -14, seed: 7, armN: [[694, 242], [706, 212], { hand: 'open' }] });
  // the one that goes in: cut by the near lip
  G.clip(C, G.PL([[300, -10], [300, S[1]], ...rf.V.slice(2, 50), [1130, 200], [1130, -10]]), () => { foe([536, 590], 330, 0.5, { face: 1, bend: [0, 0, -4, 0, 8], head: -22, seed: 4, armN: [[500, 392], [456, 336], { hand: 'open', flip: true }] }); });
  PV.sleeve(C, [560, 352], [610, 372], [654, 398], 0.5, { col: '#0a0908', rim: lk, op: 0.9, drop: 0, lw: 3, hand: 'open' });
  // the near one, on the right-hand side
  V.armed(C, [830, 384], [914, 384], [944, 312], 0.54, -66, { kind: 'axe', L: 66, side: -1, rim: lk }); foe([808, 580], 292, 0.52, { face: -1, bend: [-26, -14, 0, 14, 28], head: -16, seed: 9, armN: [[744, 436], [716, 372], { hand: 'open' }] });
  // fire and steam standing up out of it
  A2.tornFire(C, [A2.tongue([474, 500], -88, 90, 14, 14, 2), A2.tongue([640, 384], -86, 120, 17, 14, 4), A2.tongue([690, 350], -92, 100, 14, -16, 5), A2.tongue([736, 302], -84, 76, 10, 14, 6), A2.tongue([790, 256], -90, 56, 7, 12, 7)], [], { seed: 8, warp: 20, r: [4, 9, 15], eat: 0.2, glow: 0.45 });
  I.crag(C, [[-20, 566], [60, 556], [150, 572], [250, 566], [330, 578], [382, 572], [410, 600], [420, 640]]);
  const T = t => [356 + 34 * t, 96 + 470 * t], n = T(0.52), ff = T(0.31), an = -94;
  const R = M.monk(C, { torso: 4, head: 6 }, { at: [262, 312], scale: sc, lit: { dx: 6, dy: 4, rim: lit } }, { n: { to: n, grip: an, bend: 1 }, f: { to: ff, grip: an, bend: 1 } });
  G.shade(C, 262, 582, 110, 10); V4.bright(C, 1.12, () => R.draw(), [1.04, 1, 0.94]); A.tube(C, [T(-0.02), T(0.5), T(1)], 15, 14, { col: '#94683e', dark: '#26150a', lite: '#ffdca8', w: 4 }); C.raw(I.P0(G.PL([T(0.93), [T(0.93)[0] + 9, T(0.93)[1]], [T(1)[0] + 4, T(1)[1] + 6], [T(1)[0] - 4, T(1)[1] + 6], [T(0.93)[0] - 9, T(0.93)[1]]]), '#8c98a4', 'stroke="#05080c" stroke-width="3"')); R.top('f', ['hand']); R.top('n', ['hand']);
  PV.halo(C, S, 60, 0.9, '#ffd890');
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
