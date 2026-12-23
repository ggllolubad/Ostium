'use strict';
// The Long Sentence (repair 2026-12-22). The duelist has set a great hourglass down before the foe and turned it, his open hand still flat on its top plate -> the sand runs: a hollow above, a thread through the waist, a heap below -> the foe's time is measured out before its eyes and it shrinks from the glass, hands at its hood.
// Anchor: his palm on the plate. Layers: foe -> glass -> him, his hand.
const K = require('../r2kit'), LV = require('../parts_lvd'), P5 = require('../parts_pv5'), G = require('../parts_dub'), F7 = require('../parts_fix7'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), F3 = require('../parts_fix3'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_the_long_sentence', { land: [660, 380] }), L = [640, 300], lit = '#dce8f8'; P5.withRaw(C, s => /stroke="#0a0d12" stroke-width="4.4"|stroke="#e8f0fa" stroke-width="1.6"/.test(s) ? '' : s, () => F7.longCell(C));
  G.days(C, [[34, 62, 5, 5], [374, 74, 2, 2], [772, 46, 5, 2], [1058, 150, 1, 5]]);
  const M = Y.foe(C, [[962, 640], [966, 540], [964, 440], [948, 350], [926, 300]], 0.8, -1, { L, lit, eyes: 'wide', seed: 5, head: 6, rimW: 3.6 }); for (const [sh, el, wr, fl] of [[[1000, 372], [1068, 336], [1046, 232], true], [[908, 368], [822, 372], [800, 272], false]]) { F3.handUp(C, M, sh, el, wr, { flip: fl }); const l = Math.hypot(wr[0] - el[0], wr[1] - el[1]), u = [(wr[0] - el[0]) / l, (wr[1] - el[1]) / l]; G.line(C, [[wr[0] - u[0] * 13, wr[1] - u[1] * 13], [wr[0] + u[0] * 13, wr[1] + u[1] * 13]], 15, '#0d0a09'); }
  F7.sandGlass(C, [664, 590], 98, 258, { lit });
  const o = { at: [392, 450], scale: 1.04, hide: ['rapier', 'dagger', 'hand_n'] }, p = [664, 328]; U.feetShadow(C, [200, 560], 604);
  const R = U.fit(C, 'duelist', { torso: 24, head: 14, cape: -14, sash: 6 }, o, { n: [612, 298], f: [330, 420], feet: { n: [520, 596], f: [196, 600] } }); K.lit(C, () => R.draw(), { dx: 6, dy: 4, rim: '#ffe0a8' });
  LV.rough(C, () => F7.flatGlove(C, p, 1, 0.92)); return C.svg();
};
