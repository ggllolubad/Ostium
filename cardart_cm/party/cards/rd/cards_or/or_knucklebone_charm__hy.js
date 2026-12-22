'use strict';
// Omen Stone (or_knucklebone_charm, or-b2 redraw, 2026-12-22). A shingle beach under chalk cliffs, a grey morning, nobody on it. The Augur holds a great holed sea-stone up before the bulwark's eye slit -> through the hole the same beach is not empty: a foe is coming across the stones with its axe up. He is warned.
// Anchor: the hole. Layers: beach -> bulwark -> augur -> stone, what it shows -> her fingers.
const K = require('../r2kit'), PV = require('../parts_pv'), O = require('../parts_or2'), X = require('../parts_x1'), Y = require('../parts_x2'), U = require('../parts_du2'), A3 = require('../parts_al3'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_knucklebone_charm', { land: [560, 290] }), c = [556, 296]; N.shingleBeach(C); N.groyne(C, [[330, 372, 40, 9, 2], [384, 388, 52, 11, -2], [446, 408, 64, 14, 3], [520, 436, 80, 18, -3], [612, 470, 100, 22, 4], [724, 520, 130, 28, -4]]); N.pebbles(C, 330, 420, 700, { seed: 4, s0: 3, s1: 8 }); N.pebbles(C, 400, 640, 620, { seed: 3, s0: 7, s1: 38 });
  const oB = { at: [170, 760], scale: 1.9, hide: ['door', 'mace', 'bedroll'] }, B = U.fit(C, 'bulwark', { torso: 8, head: 4 }, oB, { n: [330, 640] }); K.lit(C, () => B.draw(), { dx: 7, dy: 6, rim: '#f4f4e0' }); N.LOG('omen helm ' + B.bbox('head').map(Math.round));
  const o = { at: [958, 560], scale: 1.42, mirror: true, hide: ['hand_n'] }, R = O.orac(C, 'oracle_augur', { torso: 6, head: -2 }, o, { n: [744, 372], f: [700, 260] }); K.lit(C, () => R.draw(), { dx: 7, dy: 6, rim: '#f4f4e0' }); N.LOG('omen augur ' + R.bbox('head').map(Math.round));
  X.body(C, N.S([[690, 320], [752, 312], [770, 338], [768, 374], [748, 396], [700, 396]], 0.7), { col: '#94826c', dark: '#20160f', lite: '#fff0d4', w: 5, r: 12 }); K.lit(C, () => R.top(['forearm_n']), { dx: 5, dy: 5, rim: '#f4f4e0' });
  N.omenStone(C, c, 172, 140, [-30, -10, 88, 82], () => { N.shingleBeach(C, { warm: true }); N.pebbles(C, 330, 460, 420, { seed: 8, s0: 4, s1: 16, x0: 380, x1: 760 }); PV.halo(C, [c[0], c[1] - 20], 170, 0.5, '#ffc070'); C.raw('<g transform="translate(-26,0)">'); const M = Y.foe(C, [[560, 470], [556, 420], [552, 370], [546, 322], [538, 294]], 0.47, -1, { L: [470, 200], lit: '#ffe0b0', eyes: 'wide', seed: 5, head: 2, rimW: 3.4, glow: 0.12, shadow: false }); M.axe([574, 330], [614, 330], [604, 272], -112, 60, 38, -1, 44); M.arm([520, 334], [490, 366], [472, 330], 'open'); C.raw('</g>'); });
  N.fingersRound(C, [730, 350], 22, { a: -90, k: 1.0, sk: '#a8947c' });
  return C.svg();
};
