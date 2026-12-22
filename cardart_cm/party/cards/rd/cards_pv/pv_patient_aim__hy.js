'use strict';
// Patient Aim (repair 2026-12-21). First light over a drowned meadow. He lies flat behind the stub of a field wall at the left, his legs
// stretched out in the grass, the loaded bow laid across the top stone, cheek to the stock -> he has been there long enough for the
// dew to settle; he waits -> a long way off over open water and mist, one foe comes on, alone, not knowing.
// 3D: he is on the near bank, side on; the wall stub under the fore-end; the foe is three hundred paces off, on the far bank.
// Layers: sky, far trees, mist, water -> foe and its reflection -> bank, grass -> him, wall, bow3 -> grass in front.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_patient_aim', { land: [860, 200] }), s = 0.8, base = { torso: -14, head: -56, thigh_n: -16, thigh_f: 4, shin_n: 4, shin_f: 8, foot_n: 58, foot_f: 60 }, o = { at: [262, 484], scale: s, rot: 88, free: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige] };
  A.marsh(C, { seed: 5 });
  A.cloak(C, { spine: [[968, 352], [967, 322], [965, 292], [962, 270], [958, 258]], k: 0.2, face: -1, head: 4, L: [900, 100], lit: '#e8ecd0', eyes: 'open', seed: 4, glow: 0.2, rimW: 1.8, near: { el: [952, 306], wr: [944, 322], hand: 'fist' } });
  const R0 = A.hero(C, base, o), hj = R0.J('head'), Q = A.aim(C, base, o, { butt: [hj[0] + 12 * s, hj[1] - 14 * s], deg: -4, fa: [-160, 40, 6], bend: [-150, 5], wrist: [-180, 180] }), b3 = { s, state: 'loaded', cant: 40, span: 1.2, head: 'heavy', vane: '#f2e8c8', boltW: 15 };
  A.bank(C, { seed: 3 });
  C.raw(`<ellipse cx="230" cy="548" rx="250" ry="26" fill="#080a07" opacity="0.75" filter="url(#soft)"/>`);
  A.bowman(C, Q, o, b3, { pre: (R, X) => { const t = X.P(2.5, -13, 0); A.dryStub(C, [t[0] - 84, t[0] + 190], t[1] + 2, 612, 9); } });
  A.grassFront(C, { seed: 12, edge: [[-20, 574], [200, 580], [470, 590]], n: 110, h: 40 }); A.grassFront(C, { seed: 8, h: 40 });
  A.log('pv_patient_aim', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} hj ${hj.map(Math.round)} low ${Math.round(Math.max(...R0.pts('torso').map(p => p[1])))} feet ${R0.J('foot_n').map(Math.round)} ${R0.J('foot_f').map(Math.round)}`);
  return C.svg();
};
