'use strict';
// Bout (batch du-F, 2026-12-22). The end wall of a tilt-yard at noon, fresh limewash. A foe has its back to it -> the rapier has gone in all round it, touch after touch, his blade still hangs in the air where it was a moment ago -> its robe is cut in one place after another, and it is sagging, a hand on the one that told.
// Anchor: the point and its after-images. Layers: wall -> foe's shadow -> foe, cuts -> after-images -> him -> blade, fist.
const K = require('../r2kit'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), T = require('../parts_du6'), W = require('../parts_bw'), T3 = require('../parts_du3'), D9 = require('../parts_du9'), { hy, f } = K;
module.exports = () => { const C = hy.card('du_hundred_touches', { land: [330, 300] }), L = [700, 40], lit = '#fff0c8'; T.tiltWall(C);
  // it gives way to the left, half turned, off the wall: a foot already out, sword up between them, a hand on the touch that told
  const F0 = B2.F0(C, { L, lit, glow: 0.2 }); T.ell(C, 236, 592, 130, 11, '#3a2810', 0.5, 'filter="url(#soft)"'); BM.foeLeg(C, F0, [230, 470], [214, 520], [196, 572], 10, 0.78);
  const M1 = Y.foe(C, [[254, 590], [256, 500], [250, 392], [232, 286], [216, 212]], 0.77, 1, { L, lit, eyes: 'wide', seed: 5, head: 4, rimW: 4, glow: 0.12, shadow: false, w: [118, 98, 90, 82, 42] });
  D9.robeSlit(C, [288, 446], [276, 588], [332, 578], () => BM.foeLeg(C, { ...F0, rim: '#2a2018' }, [280, 420], [306, 506], [312, 568], 4, 0.78));
  M1.arm([212, 290], [142, 296], [104, 210], null); W.sword(C, [104, 210], [58, 62], { w: 10 }); M1.grip([104, 210], -107);
  T.clothTear(C, [308, 410], 34, 100, 28, 4); T.clothTear(C, [196, 486], 34, 84, 26, 5); T.clothTear(C, [254, 540], 32, 96, 0, 6);
  // the one that told: high under the ribs, a hand pressed on it, the blood running down that side
  T3.thinRun(C, [[212, 334], [208, 372], [211, 408], [206, 446]], 6.4, 5); T3.thinRun(C, [[225, 336], [227, 362], [224, 388]], 4.6, 9); { // his near arm: down from under the hood's collar, elbow close to his side, forearm back across the belly; the light goes round the elbow, the crook folds
    const P = [[246, 350], [322, 380]], l = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]), u = [(P[0][0] - P[1][0]) / l, (P[0][1] - P[1][1]) / l]; PV.foeHand(C, P[0], u, 0.77, { type: 'open', col: M1.col, rim: M1.rim, op: 0.92, flip: true, lw: 2.3 });
    const out = [[292, 284], [312, 312], [330, 346], [338, 370], [332, 390], [314, 397], [288, 388], [256, 372], [238, 363]], inn = [[246, 337], [266, 345], [284, 349], [289, 341], [280, 322], [266, 306]]; C.raw(`<path d="${K.smooth([...out, ...inn], true, 0.6)}" fill="${M1.col}"/>`);
    const L5 = (q, w, op) => C.raw(`<path d="${K.smooth(q, false, 0.6)}" fill="none" stroke="${M1.rim}" stroke-width="${w}" stroke-opacity="${op}" stroke-linecap="round" stroke-linejoin="round"/>`); L5(out, 3, 0.95); L5(inn.slice(0, 4), 2.6, 0.8); L5([[289, 341], [283, 326], [274, 314]], 2, 0.45); L5([[288, 350], [300, 356], [312, 368]], 2, 0.6); L5([[292, 344], [308, 346], [320, 354]], 1.8, 0.45); L5([[244, 338], [240, 350], [238, 362]], 2, 0.6); }
  const o = { at: [812, 350], scale: 0.94, mirror: true, hide: ['rapier', 'dagger'] }, g = [694, 236], e = [398, 262], a = U.ang(g, e), Lb = Math.hypot(e[0] - g[0], e[1] - g[1]); U.feetShadow(C, [700, 904], 600, 1);
  // the same blade a moment ago, twice, faint: every touch comes from this one fist
  for (const [d, l, op] of [[15, 0.98, 0.26], [-13, 0.97, 0.22], [28, 0.92, 0.13]]) { C.raw(`<g opacity="${op}">`); T.steel(C, g, a + d, Lb * l, { w: 10, k: 1.3, part: 'blade' }); C.raw('</g>'); }
  const R = U.fit(C, 'duelist', { torso: 0, head: 2, cape: 40, sash: 26 }, o, { n: g, f: [962, 168], flip: 'f', feet: { n: [694, 572], f: [904, 574] } });
  K.lit(C, () => R.draw(), { dx: -5, dy: 5, rim: lit }); T.steel(C, g, a, Lb, { w: 10, k: 1.3 }); D9.foreOnly(C, R); return C.svg(); };
