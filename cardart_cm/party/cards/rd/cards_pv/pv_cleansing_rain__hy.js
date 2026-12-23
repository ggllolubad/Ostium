'use strict';
// Cleansing Rain (redrawn 2026-12-23: the Vessel whole, both his arms, robe and feet). Night, a street of dark houses. The Vessel's robe has caught fire; he is bent over it, hands up before him -> from behind the hunter upends his holy-water flask over him at arm's length -> the water comes down on head and shoulders and runs down his back, and where it has run the fire is out and going up in steam; only the hem still burns.
// 3D: the hunter stands a step behind the Vessel, at the right, facing left. Layers: street -> steam -> fire behind -> Vessel -> fire at the hem -> him -> flask, water -> fist.
const K = require('../r2kit'), A = require('../parts_pv'), X1 = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), S = require('../parts_pvs'), G = S.G, V = require('../parts_pv5'), Q6 = require('../parts_pv6'), PR = require('../parts_pvr'), U = require('../parts_du2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_cleansing_rain', { land: [470, 260] }), s = 0.86, r = A.rng11(7), VS = require('../parts_vs2'), lit = '#ffc890'; A.village(C, { seed: 5, gap: [380, 610] });
  A.halo(C, [430, 500], 330, 0.8, '#ff9038'); C.raw('<ellipse cx="400" cy="600" rx="170" ry="14" fill="#000" opacity="0.6" filter="url(#soft)"/>');
  A.steamJet(C, [[500, 500], [520, 430], [500, 350], [530, 262], [508, 170]], 24, 50, { seed: 5, op: 0.34 });
  S.blaze(C, [290, 604], [520, 604], 196, { n: 5, seed: 8, lean: 0.1, glow: 0.4 });
  const o = { at: [392, 398], scale: 0.74, mirror: true, lit: { dx: 5, dy: 4, rim: lit } }, W = VS.monk(C, { torso: 26, head: 14 }, o, { f: { to: [262, 268], open: true, curl: 0.3, spread: 0.5, bend: -1, wrist: 30 }, n: { to: [286, 326], open: true, curl: 0.3, spread: 0.4, bend: -1, wrist: 20 } }); W.draw(); const hd = W.J ? W.J('head') : [300, 230]; A.log('pv_cleansing_rain', JSON.stringify([hd, Object.keys(W)]));
  for (const [x, W2, H, sd] of [[352, 70, 92, 3], [430, 84, 118, 6], [476, 50, 70, 9]]) S.onFire(C, [x, 590], W2, H, { n: 2, seed: sd, char: false });
  const g = [560, 96], m0 = [538, 150], him = x => G.man(C, { torso: 8, head: 8, thigh_f: -20, shin_f: 10, thigh_n: 14 }, { at: [764, 392], scale: s, mirror: true, lit: { dx: 5, dy: 4, rim: '#c8d8e8' }, ...x }, { f: { to: g, hand: 'fist', grip: 118 }, n: { to: [724, 372], hand: 'fist', grip: 170 } }).put(); G.soft(C, 760, 600, 150, 12, 0.7); him({});
  const u = [-0.42, 0.91], m = A.waterFlask(C, g, u, 0.98); PR.gloveFist(C, g, 115 + 180, 1.16, { fa: 30 }); void m0;
  const ld = [430, 296]; A.wetRuns(C, [ld[0] + 10, ld[1] + 4], [[-34, 110, 3.4], [-14, 180, 4.4], [8, 150, 3.6], [26, 210, 4]], 6); A.pourSheet(C, m, ld, 120, { seed: 9, ropes: 9, tear: 0.6, sag: -14, op: 1.2 });
  for (let i = 0; i < 26; i++) { const a = -Math.PI * (0.04 + 0.92 * r()), d = 34 + r() * 74; A.bead(C, [ld[0] + Math.cos(a) * d * 1.05, ld[1] + Math.sin(a) * d * 0.5 + d * 0.1], 2.2 + r() * 4, [Math.cos(a), Math.sin(a)], { long: 1.5 }); }
  return C.svg();
};
