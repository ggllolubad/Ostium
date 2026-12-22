'use strict';
// Cut Short (urgent batch 2026-12-22). A puppet-maker's loft by night. The foe hangs in the air like one more puppet, red threads at its wrists and shoulders -> she has a pair of great shears, a fist through each ring,
// and their blades are closing on the thread of its near wrist; one shoulder's thread is cut already and that side has dropped. Anchor: the shears' bite. Layers: loft, toys -> batten, threads -> foe -> thread -> her -> shears -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), O = require('../parts_or2'), X = require('../parts_x1'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_cut_the_cord', { land: [760, 200] }), L = [600, 130], lit = '#ffd0a0'; const c = X.puppetLoft(C); X.toy(C, [560, 396], 0.7, 'fish', 70); X.toy(C, [668, 350], 0.8, 'horse', 70);
  const F = { spine: [[958, 540], [956, 470], [950, 392], [946, 326], [922, 280]], k: 0.86, face: -1, head: 14, L, lit, eyes: 'wide', seed: 5, glow: 0.14, shadow: false, far: { el: [850, 384], wr: [780, 306], hand: 'open' }, near: { el: [1040, 400], wr: [1066, 306], hand: 'open' } }; C.raw('<ellipse cx="956" cy="594" rx="110" ry="12" fill="#000" opacity="0.5" filter="url(#soft)"/>');
  PV.halo(C, [940, 330], 260, 0.35, '#ffb070'); const M = PV.cloakAt(C, F), sF = M.at(23.5, 0.86), sB = M.at(23.5, -0.86), th = (a, b, w = 5) => O.redThread(C, [a, U.L2(a, b, 0.5), b], w, { shadow: false });
  X.oakBeam(C, [790, 34], [1050, 28], 20, { t: 6 }); th([950, 34], [sB[0], sB[1] - 4]); PV.cloak(C, F); th([1020, 32], [1068, 300]); O.redThread(C, [[884, 34], [890, 80], [872, 112], [894, 140]], 5, { shadow: false }); O.redThread(C, [[sF[0], sF[1]], [sF[0] - 14, sF[1] + 26], [sF[0] - 4, sF[1] + 54], [sF[0] - 22, sF[1] + 78]], 5, { shadow: false }); O.wound(C, [1066, 312], 22, 80, 2); O.wound(C, [782, 314], 22, 80, 2); th([812, 34], [781, 306], 6);
  const P0 = [600, 196], o = { at: [214, 470], scale: 1.3 }, G = { up: [452, 142], dn: [446, 262] }, R = O.orac(C, 'oracle', { torso: 14, head: 2 }, o, { f: G.up, n: G.dn }); K.lit(C, () => R.draw(), { dx: 6, dy: 3, rim: '#ffd0a0' });
  const S = X.shears(C, P0, -1, 15, 224, 116, 36, { opH: 21 }); U.LOG('rings ' + S.up.rc.map(Math.round) + ' / ' + S.dn.rc.map(Math.round)); R.topF(); R.topN();
  return C.svg();
};
