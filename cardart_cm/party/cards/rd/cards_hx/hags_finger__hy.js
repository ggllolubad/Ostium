'use strict';
// Hag's Finger (2026-12-22, restaged). A gap in a high hedge at low sun. She stands off with a plain staff that ends in one long gnarled finger, holds it up before the foe and beckons: the finger is crooked back toward her -> nothing touches the foe, yet it
// comes, pitched forward, one foot ploughing a furrow, both fists clenched at its sides against it. Anchor: the crooked finger. Layers: field, hedge -> furrow -> foe -> her -> staff, finger -> fists.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('hags_finger', { land: [560, 260] }), L = [600, 200], lit = '#ffd894', fN = [918, 296], fF = [816, 258]; X.hedgeGap(C); PV.halo(C, [560, 300], 420, 0.8, '#ffe8b8');
  X.furrow(C, [[-40, 574], [30, 564], [100, 570], [150, 572]], 15); const M = PV.cloak(C, { spine: [[168, 566], [192, 484], [234, 402], [292, 334], [356, 292]], k: 0.94, face: 1, head: -20, L, lit, eyes: 'wide', seed: 5, glow: 0.12, wind: 0.35 }), S = (a, b, c) => PV.sleeve(C, a, b, c, 0.94, { col: M.col, rim: M.rim, op: 0.9, hand: 'fist', drop: 0, lw: 3 }); S([262, 350], [186, 408], [142, 486]); S([326, 360], [338, 456], [290, 520]);
  const o = { at: [952, 388], scale: 1.14, mirror: true, hide: ['pin', 'poppet'] }; U.feetShadow(C, [860, 1046], 598); const R = U.fit(C, 'hexweaver', { torso: -8, head: 8, skirt: 14 }, o, { n: fN, f: fF, feet: { n: [872, 574], f: [1040, 572] } }); K.lit(C, () => R.draw(), { dx: 7, dy: 3, rim: '#ffe0a0' });
  PV.halo(C, [520, 120], 170, 0.45, '#fff0c8'); X.hagFinger(C, [[1016, 334], fN, fF, [716, 222], [622, 190], [540, 166], [488, 108], [526, 50]], 17, [4, 5, 6], [[576, 38], [616, 72]], { from: 0.54 }); R.top(['hand_f']); R.top(['forearm_n', 'hand_n']);
  return C.svg();
};
