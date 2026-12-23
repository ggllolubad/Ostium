'use strict';
// Eclipse (or_eclipse; OT, 2026-12-23). A field of standing corn at noon. She draws both open hands down over the field -> the sun has gone black, and its shadow comes across the corn with a sharp curved edge -> it goes over three foes wading toward her: two are in the dark, only their edges lit, the last is half gone, gold still on its back.
// Anchor: the black sun and the shadow's edge. Layers: sky, sun -> field -> foes far to near, corn between -> her -> near corn.
const { K, PV, Q, N, Y, HX, hy, f, D2, box, overArm } = require('../parts_ort');
module.exports = () => {
  const C = hy.card('or_eclipse', { land: [560, 116] }), sun = [566, 112], pale = '#d0ccff'; N.cornNoon(C, { sun }); N.corn(C, -20, 1140, 336, 384, 560, { seed: 3, k0: 0.24, k1: 0.5 });
  const clv = (M, sh, el, wr, a, sd, k, lit) => { const v = [Math.cos(a * D2), Math.sin(a * D2)], w0 = [wr[0] + v[0] * 20 * k, wr[1] + v[1] * 20 * k]; Q.T.noHalo(C, () => HX.steelCleaver(C, w0, v, sd, k * 0.96, {})); Q.T.backArm(C, M, sh, el, wr, k, null, lit); PV.gripFist(C, wr, v, k * 1.04, { col: M.col, rim: lit, op: 0.9 }); };
  { const M = Y.foe(C, [[690, 580], [692, 480], [686, 412], [678, 352], [671, 318]], 0.6, 1, { L: sun, lit: pale, eyes: 'wide', seed: 7, head: -14, rimW: 3.4, glow: 0.12, shadow: false }); M.arm([656, 370], [618, 436], [596, 384], 'open'); M.arm([704, 370], [732, 430], [716, 484], null); }
  N.corn(C, 340, 1140, 440, 474, 200, { seed: 5, k0: 0.6, k1: 0.8 });
  { const M = Y.foe(C, [[400, 700], [404, 580], [400, 470], [388, 370], [378, 316]], 0.88, 1, { L: sun, lit: pale, eyes: 'wide', seed: 4, head: 2, rimW: 4, glow: 0.12, shadow: false }); Q.foeAxe(C, M, [436, 392], [498, 430], [500, 344], 0.88, -94, 92, { W: 56, sd: 1, back: 76, rim: pale }); M.arm([350, 392], [312, 470], [366, 520], null); }
  N.corn(C, 196, 1140, 520, 556, 190, { seed: 6, k0: 0.9, k1: 1.1 });
  // the last one, the shadow's edge across it, its cleaver well clear of its own hood
  { const gold = '#ffd070', M = Y.foe(C, [[146, 800], [152, 660], [160, 520], [172, 412], [186, 348]], 1.04, 1, { L: [-120, 380], lit: gold, eyes: 'wide', seed: 5, head: -10, rimW: 5, glow: 0.42, shadow: false, near: { sh: [226, 436], el: [282, 484], wr: [286, 396], hand: 'open', drop: 0 } }); clv(M, [116, 430], [36, 412], [32, 292], -92, -1, 1.0, gold); }
  const lt = { dx: -5, dy: 5, rim: '#d8d4ff' }, R = Q.seer(C, { at: [956, 520], scale: 1.36, mirror: true, torso: 6, head: 0, lit: lt }, { n: { to: [778, 450], hand: 'open', abs: 172, dir: [0.2, 1] }, f: { to: [774, 314], hand: 'open', abs: 196, dir: [0.1, 1] } }); R.draw();
  N.corn(C, -20, 1140, 584, 640, 250, { seed: 8, k0: 1.2, k1: 1.8 });
  return C.svg();
};
