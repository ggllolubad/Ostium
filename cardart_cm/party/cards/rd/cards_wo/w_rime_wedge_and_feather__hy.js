'use strict';
// Wedge and Feather (WC, 2026-12-23). A ledge in the ice quarry. A foe in a breastplate of obsidian has been driven back on a sawn block -> two half-round irons and a wedge are set in the glass, as for stone -> the Bulwark's maul comes down on the wedge -> the plate splits along one straight line, splinters fly.
// Close. Anchor: the wedge. Layers: quarry, block -> foe -> plate in two halves -> irons -> maul -> him, fists on the haft -> splinters.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), A = require('../parts_al'), BM = require('../parts_bm'), A5 = require('../parts_al5'), V = require('../parts_pv5'), G = require('../parts_wo1'), I = require('../parts_wo3'), { hy } = K;
module.exports = () => { const C = hy.card('w_rime_wedge_and_feather', { land: [440, 380], course: 'frost' }), lit = '#d4eeff', L = [620, 200];
  I.iceQuarry(C, { crack: null, blocks: [[20, 590, 260, 330], [1000, 470, 150, 120]] });
  const f = [580, 950], nk = [268, 246], br = [352, 356], ws = [500, 560], H = 860, k = 1.06, n = H - 135 * k;
  PV.sleeve(C, [476, 300], [588, 410], [632, 494], k, { col: '#0a0908', rim: lit, op: 0.9, drop: 0, lw: 3, hand: 'open' });
  const Y = t => f[1] - t * n, M = A5.foeTall(C, f, H, { k, face: 1, bend: [0, -10, ws[0] - f[0], br[0] - f[0], nk[0] - f[0]], dy: [0, 0, ws[1] - Y(0.6), br[1] - Y(0.86), nk[1] - Y(1)], head: -26, L, lit, glow: 0.22, eyes: 'wide', seed: 5, shadow: false, armF: [[176, 452], [96, 356], { hand: 'open', flip: true }], far: 0.3 });
  const o = [350, 270], d = [0.52, 0.854], u = [0.854, -0.52], m = 118, Q = (x, y) => [o[0] + u[0] * x * m + d[0] * y * 270, o[1] + u[1] * x * m + d[1] * y * 270];
  BM.onRobe(C, M, () => { const S5 = require('../parts_pv3'); S5.strap(C, [Q(-1.5, 0.98), Q(-0.6, 1.17), Q(0.3, 1.2), Q(1.5, 1.1)], 30, { seed: 4 }); S5.buckle(C, Q(-0.1, 1.2), -31, 40); });
  I.obsidianPlate(C, Q, m, { seam: 0.16, gap: 24, u, seed: 6 });
  const p = Q(0.16, 0.36), ax = [-0.56, 0.828], h = I.wedgeAndFeathers(C, p, ax, 108, 36);
  const hd = [0.828, 0.56], hc = [h[0] - ax[0] * 34, h[1] - ax[1] * 34], T = t => [hc[0] + hd[0] * t, hc[1] + hd[1] * t];
  const R = W.him(C, { torso: 20, head: -4 }, { at: [1016, 616], scale: 1.14, mirror: true, feet: { n: [1120, 900], f: [920, 900] }, lit: { dx: -6, dy: 5, rim: lit } }, { n: { to: T(300), grip: 214, len: 1.4, bend: 1 }, f: { to: T(190), grip: 214, len: 1.5, bend: 1 } });
  R.draw(); A.tube(C, [T(20), T(180), T(356)], 21, 23, { col: '#94683e', dark: '#26150a', lite: '#ffdca8', w: 4 }); W.sledge(C, h, ax, hd, { len: 40, W: 84, H: 92 }); R.top('f', ['hand']); R.top('n', ['hand']);
  PV.halo(C, h, 60, 0.8, '#ffffff'); I.plates(C, p, [[-70, 120, 16, 10], [50, 190, 22, 20], [80, 160, 14, 70], [110, 200, 18, 0], [-150, 170, 16, 50], [-95, 190, 12, 20], [0, 230, 12, 0], [62, 270, 14, 60]], { seed: 6, glass: true });
  return C.svg(); };
