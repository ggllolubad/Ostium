'use strict';
// Conduit. In the channel of a broken aqueduct he stands between them: the lightning a foe hurls goes in at his one palm, runs lit through both arms and his breast, and leaves the other palm as a forked bolt on two foes.
// Anchor: his two palms. Layers: valley, aqueduct -> foes -> him -> bolts, the light in him.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), D8 = require('../parts_du8'), M = require('../parts_ve4'), V = require('../parts_ve4a'), B = require('../parts_ve5'), { hy, f, INK } = K, { lerp } = M;
module.exports = () => { const C = hy.card('ve_conduit', { land: [560, 200] }), y = B.brokenAqueduct(C, {}).y, lit = '#d8dcff', H = 404;
  const F1 = B.foe(C, [150, y], H, 1, { bend: [-14, -6, 4, 10, 18], head: 4, L: [420, 160], lit, seed: 3, far: null }); F1.sword(F1.sh(-1), [74, 330], [50, 262], -102, 120, 8); const h1 = [262, 196]; F1.arm(F1.sh(1), [222, 270], h1, 'open');
  const F2 = B.foe(C, [846, y], H, -1, { bend: [-14, -4, 18, 30, 38], head: -16, L: [660, 200], lit, eyes: 'wide', seed: 6, far: null }); { const g = [772, 330], a2 = -128, g2 = [g[0] - Math.cos(a2 * Math.PI / 180) * 34, g[1] - Math.sin(a2 * Math.PI / 180) * 34]; F2.arm(F2.sh(-0.4), [828, 372], g2, null); F2.sword(F2.sh(1), [802, 296], g, a2, 126, 9); F2.grip(g2, a2); }
  const F3 = B.foe(C, [1044, y], H, -1, { bend: [-10, -4, 2, 4, 2], head: -10, L: [760, 200], lit, eyes: 'wide', seed: 9, far: null }); F3.sword(F3.sh(-1), [1092, 300], [1090, 372], 84, 112, 8); F3.arm(F3.sh(1), [1012, 322], [984, 264], 'open');
  const sc = 0.645, a = [424, 172], b = [668, 216];
  const R = M.monk(C, { torso: 2, head: 0 }, { at: [540, y - 316 * sc + 4], scale: sc, lit: { dx: -4, rim: '#e8ecff' } }, { n: { to: a, open: true, view: 'palm', point: -112, spread: 0.2, flip: true, bend: -1, drop: 40, hand: 92, len: 1.05 }, f: { to: b, open: true, view: 'palm', point: -66, spread: 0.2, bend: 1, drop: 40, hand: 92, len: 1.05 } });
  PV.halo(C, [545, 220], 250, 0.4, '#c8d0ff'); R.shadow(545, y + 4, 90); V.bright(C, 1.12, () => R.draw());
  // the light going through him
  const br = R.breast(), th = [a, R.wr_n, R.el_n, lerp(R.sh_n, R.el_n, 0.3), br, lerp(R.sh_f, R.el_f, 0.5), R.el_f, R.wr_f, b]; PV.halo(C, br, 100, 0.8, '#ccd4ff'); D8.strike(C, th, 6.5, { seed: 4, amp: 0.1, end: 1, seg: 20, glow: 1.2 }); R.veins('n', 'lightning', 1); R.veins('f', 'lightning', 1);
  // in and out
  const pa = [a[0] - 2, a[1]], pb = [b[0] + 2, b[1]]; PV.halo(C, pa, 60, 0.7, '#dfe4ff'); PV.halo(C, pb, 60, 0.7, '#dfe4ff');
  V.bright(C, 1.12, () => { R.top('n', ['hand']); R.top('f', ['hand']); }); PV.halo(C, pa, 34, 0.9, '#ffffff'); PV.halo(C, pb, 34, 0.9, '#ffffff');
  D8.strike(C, [[h1[0] + 14, h1[1] - 22], [330, 150], [384, 186], pa], 15, { seed: 7, end: 0.12, amp: 0.15, seg: 19, side: [[0.3, -70, 60], [0.6, 70, 56]] });
  const c2 = F2.at(21, 0.4), c3 = F3.at(21, 0.5); D8.strike(C, [pb, [722, 200], [770, 226], c2], 16, { seed: 11, end: 0.15, amp: 0.15, seg: 19, side: [[0.4, 60, 56]] }); D8.strike(C, [pb, [716, 140], [800, 66], [930, 74], [994, 150], c3], 14, { seed: 14, end: 0.15, amp: 0.12, seg: 20, side: [[0.3, -80, 50], [0.7, 20, 40]] });
  D8.crackle(C, pa, [[0, 0, 120, 26], [0, 0, -40, 24]], 4, 3); D8.crackle(C, pb, [[0, 0, -120, 24]], 4, 4);
  for (const F of [F2, F3]) { const p = F === F2 ? c2 : c3; PV.halo(C, p, 90, 0.7, '#dfe4ff'); D8.crackle(C, p, [[0, 0, 70, 80], [4, 6, 130, 60], [-4, -4, -20, 56]], 5, 5); }
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
