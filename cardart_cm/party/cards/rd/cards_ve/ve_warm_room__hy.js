'use strict';
// Warming Room. In the vaulted calefactory of an abbey on a snow night one enormous fire burns; the Bulwark on the bench, the Billman on his feet with his hands to it, their soaked cloaks steaming on a pole; he turns the great log over with a long fork.
// Anchor: the fire. Layers: vault, wall, window -> fire, logs -> hood and jambs -> pier -> pole, cloaks -> bench, Bulwark, Billman -> him, fork -> steam.
const K = require('../r2kit'), PV = require('../parts_pv'), A = require('../parts_al'), W = require('../parts_bw'), BM = require('../parts_bm'), M = require('../parts_ve4'), V = require('../parts_ve4a'), C6 = require('../parts_ve6'), F9 = require('../parts_ve9'), H = require('../parts_ve11'), { hy } = K;
module.exports = () => { const C = hy.card('ve_warm_room', { land: [690, 380] }), lit = '#ffb868', c = H.calefactory(C, {}), P3 = c.P, z0 = c.zf + 0.2, fx0 = P3(c.x0, 0, z0)[0], fx1 = P3(c.x1, 0, z0)[0], fy = P3(0, 0.1, z0)[1], mx = (fx0 + fx1) / 2;
  // the fire
  PV.halo(C, [mx, fy - 100], 330, 0.8, '#ff8a2c'); PV.halo(C, [mx, fy - 60], 180, 0.9, '#ffc868');
  for (const [a, b, w] of [[[fx0 + 40, fy - 20], [fx1 - 70, fy - 26], 25], [[fx1 - 34, fy - 12], [fx0 + 110, fy - 34], 22]]) C6.barkLog(C, a, b, w, { seed: w });
  C6.blaze(C, fx0 + 40, fx1 - 40, fy - 30, 215, { n: 9, seed: 5, w: 1.1 });
  const la = [mx - 112, fy - 40], lb = [mx + 122, fy - 104];
  C6.blaze(C, mx - 130, mx + 130, fy - 6, 84, { n: 7, seed: 11, w: 0.9 }); C6.barkLog(C, la, lb, 31, { seed: 9 }); { const Q = H.FR(la, H.dg(la, lb)), l = H.len(la, lb); H.L(C, [Q(20, 20), Q(l * 0.5, 23), Q(l - 26, 19)], 15, '#d8501a', 0.85, 'style="filter:blur(3px)"'); H.L(C, [Q(24, 21), Q(l * 0.5, 24), Q(l - 30, 20)], 6, '#ffc868', 0.9, 'stroke-dasharray="34 9 16 12 50 8"'); } C6.blaze(C, mx - 100, mx + 60, fy + 4, 62, { n: 6, seed: 21, w: 0.8 }); for (const x of [fx0 + 34, fx1 - 34]) { A.tube(C, [[x, fy + 4], [x, fy - 40], [x, fy - 84]], 14, 12, { col: '#4c4848', dark: '#0e0c0c', lite: '#ffb878', w: 4.6 }); C.raw(`<circle cx="${x}" cy="${fy - 92}" r="13" fill="#6c6460" stroke="${K.INK}" stroke-width="5"/><circle cx="${x + (x < mx ? 4 : -4)}" cy="${fy - 95}" r="4.6" fill="#ffd098"/>`); }
  c.front(); PV.halo(C, [mx, fy + 40], 260, 0.4, '#ff9a40'); c.pier();
  // the pole with the wet cloaks
  { const y = 118; A.tube(C, [[-20, y], [180, y + 3], [396, y]], 11, 11, { col: '#8a6440', dark: '#20140a', lite: '#ffc88c', lx: 1, w: 4 }); H.dripCloak(C, [92, y], 118, 128, { col: '#46526a', seed: 4 }); H.dripCloak(C, [262, y], 112, 112, { col: '#6c3c30', lite: '#d89878', dark: '#200e0a', seed: 7 }); }
  // bench, the Bulwark on it, the Billman beside
  C6.timber(C, [-20, 468], [262, 468], 26, { seed: 5 }); for (const x of [40, 226]) C6.timber(C, [x, 482], [x, 590], 24, { seed: x });
  const P = BM.man(C, { at: [376, 364], scale: 0.79, pose: { torso: 4, head: 2 }, feet: { n: [344, 566], f: [410, 562] }, noBill: true, n: [470, 316], f: [474, 276], lit, dx: -5, open: { n: -12, f: -20 } });
  V.shade(C, 372, 588, 90, 10, 0.6); H.crisp(C, () => P.put(), { k: 1.24, tint: [1.08, 1, 0.88] });
  const Bw = W.him(C, { torso: 6, head: 4 }, { at: [142, 420], scale: 0.8, feet: { n: [262, 556], f: [292, 550] }, lit: { dx: -3, rim: lit } }, { n: { to: [246, 402], grip: 10, bend: 1 }, f: { to: [274, 398], grip: 10, bend: 1 } });
  V.shade(C, 230, 584, 130, 11, 0.6); H.crisp(C, () => Bw.draw(), { k: 1.22, tint: [1.08, 1, 0.88] });
  // him, turning the log
  const a = [1016, 262], b = [mx + 92, fy - 100], T = t => M.lerp(a, b, t), g = H.dg(a, b);
  const R = M.monk(C, { torso: 14, head: 6 }, { at: [952, 352], scale: 0.8, mirror: true, lit: { dx: 4, rim: '#ffb868' }, legs: { n: { a: [1012, 566] }, f: { a: [880, 562] } } }, { n: { to: T(0.2), grip: g, bend: 1, drop: 36 }, f: { to: T(0.46), grip: g, bend: 1, drop: 34 } });
  V.shade(C, 946, 588, 130, 12, 0.6); H.crisp(C, () => R.draw(), { k: 1.14, tint: [1.08, 1, 0.88] }); H.forkIron(C, a, b, 11); H.crisp(C, () => { R.top('f', ['hand']); R.top('n', ['hand']); }, { k: 1.14, tint: [1.08, 1, 0.88] });
  for (const [x, y, h] of [[92, 112, 90], [262, 112, 90], [200, 230, 70]]) C6.softSmoke(C, Array.from({ length: 9 }, (_, i) => [x + Math.sin(i * 1.7) * 20 + i * 3, y - i * h / 8, 20 + i * 3]), { cols: ['#8c8078', '#e4d4c0', '#fff4dc'], op: 0.5, tear: 50, seed: x });
  return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
