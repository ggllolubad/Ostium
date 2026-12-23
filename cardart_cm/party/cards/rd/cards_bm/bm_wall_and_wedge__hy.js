'use strict';
// Wall and Wedge (bm-i, 2026-12-22). A town street stopped with a tipped cart, casks and a pavise. The Bulwark holds his door in the gap -> beside him the bill sweeps out through the wall -> it goes across the breasts of the two foes in front and both are flung back.
// Anchor: the blade across two breasts. Light: the end of the street. Layers: street -> cart, far pavise -> bulwark, door -> foes -> bill, him.
const K = require('../r2kit'), LV = require('../parts_lvm'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), B3 = require('../parts_bm3'), B4 = require('../parts_bm4'), B6 = require('../parts_bm6'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), U = require('../parts_du2'), { hy } = K;
module.exports = () => { const C = hy.card('bm_wall_and_wedge', { land: [930, 330] }), lit = '#fff0cc', L = [640, 150]; B6.townBarricade(C, {}); const Z = require('../parts_pv3'); PV.halo(C, [650, 190], 420, 0.95, '#ffe0a8'); PV.halo(C, [860, 420], 380, 0.5, '#ffd8a0');
  Y.tippedCart(C, [430, 462], 0.86, 1);
  Y.cask(C, [92, 470], 38, 36, 90); BM.shade(C, 440, 560, 130); BM.shade(C, 210, 596, 150); BM.shade(C, 800, 598, 120); BM.shade(C, 1010, 600, 120);
  const Bk = W.him(C, { torso: 10, head: -2 }, { at: [436, 352], scale: 0.84, feet: { n: [360, 536], f: [506, 540] } }, { n: { to: [556, 392], grip: -90, len: 1.3, bend: 1 }, f: { to: [564, 330], grip: -90, len: 1.4 } }); K.lit(C, () => Bk.draw(), { dx: 5, dy: 4, rim: lit }); X.frontDoor(C, [[570, 158], [664, 134], [672, 516], [570, 504]], { th: 24, seed: 4, hits: [] }); LV.solid(C, () => Bk.top('n', ['hand']));
  const F = { L, lit, glow: 0.1, rimW: 4.6, shadow: false }; { const h = B2.backArm(C, [998, 312], [1066, 262], [1050, 176], 0.86, '#d8c49c', -100); W.battleAxe(C, [1059, 226], [1034, 62], { sd: -1, W: 50 }); h.fist(); }
  const M2 = Y.foe(C, [[908, 660], [918, 550], [934, 450], [954, 352], [970, 292]], 0.78, -1, { ...F, eyes: 'wide', seed: 9, head: -24, wind: -0.3 });
  { const h = B2.backArm(C, [784, 310], [840, 240], [822, 150], 0.9, '#d8c49c', -104); W.sword(C, [822, 150], [788, 8], { w: 13 }); h.fist(); }
  const M1 = Y.foe(C, [[716, 660], [724, 560], [738, 460], [760, 362], [774, 296]], 0.82, -1, { ...F, eyes: 'wide', seed: 5, head: -24, wind: -0.3 }); 
  BM.cut(C, [[700, 366], [748, 376], [800, 360]], 17, [[-24, 92, 11], [14, 120, 13], [40, 60, 8]], { seed: 4 });
  const b = BM.bill(C, [10, 262], [1040, 416], { side: 1, k: 0.9, hk: 1.62 }), P = BM.man(C, { at: [206, 386], scale: 0.9, pose: { torso: 14, head: -4 }, feet: { n: [100, 574], f: [336, 582] }, bill: b, n: 0.14, f: 0.42, lit, dx: 5, noBill: true, el: { n: -1 } }); LV.putWith(C, P, b); M1.arm([702, 384], [662, 470], [724, 436], 'fist'); BM.cut(C, [b.at(104, 52), b.at(140, 68), b.at(172, 46)], 15, [[-26, 70, 10], [2, 104, 12], [26, 52, 8]], { seed: 7 }); BM.flecks(C, b.at(172, 60), 20, 90, 6, { spread: 50 }); 
  void M2; return C.svg(); };
