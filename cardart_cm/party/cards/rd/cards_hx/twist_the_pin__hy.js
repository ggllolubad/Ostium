'use strict';
// Wax Heart (rebuilt 2026-12-23, HU). A candle maker's back shop at night. On the pouring stone stands a big heart modelled in red wax -> she holds it by one side, open hand on its lobe, and drives her long iron pin into the other -> the wax splits round the pin -> across the stone the foe it was made for doubles over, torn open in the same place.
// Anchor: the heart. Layers: shop -> foe -> stone -> heart -> her -> hand on the lobe, pin, fist.
const K = require('../r2kit'), P = require('../r2parts'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_hx'), S = require('../surf'), H = require('../parts_hx3'), J = require('../parts_hx4'), Y = require('../parts_x2'), HU = require('../parts_hxu'), HR = require('../parts_hxr'), HS = require('../parts_hxs'), W = require('../parts_hxw'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('twist_the_pin', { land: [660, 330] }), lit = '#ffd0a0'; P.inkDefs(C); W.chandlery(C);
  H.shade(C, 930, 604, 130); const M = Y.foe(C, [[930, 620], [936, 510], [928, 414], [900, 334], [866, 288]], 0.94, -1, { L: [640, 200], lit, eyes: 'wide', seed: 5, rimW: 3.6, head: -16 });
  J.up(C, M, [946, 372], [1004, 440], [1018, 366]); HS.tear(C, [884, 392], 30, 60, 11, [[-0.5, 52, 5], [0.2, 92, 7]], { seed: 6, lit }); M.arm([850, 356], [790, 462], [838, 482], 'open');
  S.slab(C, 318, 800, 418, 566, { inset: 40, col: '#8c8478' });
  const foot = [628, 532], Q = W.waxHeart(C, foot, 0.98), e = Q(40, -104), hd = [e[0] + 66, e[1] - 116];
  const s = 1.2, g = [e[0] + 43, e[1] - 76], n = Q(-116, -78), R = require('../parts_hxv').fit(C, 'hexweaver', { torso: 27, head: -8 }, { at: [312, 392], scale: s, hide: ['pin', 'poppet', 'hand_n'] }, { n, f: g }, { back: 8 });
  J.litClean(C, R, { dx: 7, dy: 4, rim: lit });
  W.waxSplit(C, e, [[172, 66, 6], [104, 62, 5.4], [38, 40, 4.4], [-96, 30, 4], [228, 40, 4]]); X.ironPin(C, hd, e, { w: 8, r: 11, glintR: 0 }); R.top(['hand_f']);
  const w = R.J('hand_n'), a = U.ang(R.J('forearm_n'), w); HU.palm6(C, w, a * 0.4 - 8, s, { side: 1, k: 0.44 }); HR.wraps(C, w, a, 13.5 * s, { n: 3 });
  return C.svg();
};
