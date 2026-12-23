'use strict';
// Echoing Hex (urgent batch 2026-12-22). A sea cave by moonlight. She shouts her curse into the mouth of a huge coiled shell -> the same voice bursts out of a second, greater shell at the foe's back ->
// it has spun round, its cloak blown flat by the sound. Anchor: the two mouths. Layers: sea, cave -> far shell -> sound -> foe -> near shell -> her -> her hands on its lip.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), O = require('../parts_or2'), X = require('../parts_x1'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('echoing_hex', { land: [640, 260] }), L = [610, 170], lit = '#c8f4e8'; X.seaCave(C);
  // the ledge the great shell rests on: flat-topped, wet and lit, a hollow worn in it where the shell lies
  X.boulder(C, [[838, 612], [850, 556], [888, 522], [960, 508], [1060, 504], [1150, 500], [1150, 612]]); C.raw('<ellipse cx="1016" cy="532" rx="118" ry="17" fill="#000" opacity="0.8" filter="url(#soft)"/>');
  const B = X.seaShell(C, [1010, 392], 176, -128, -1, { lit: [-0.6, -0.7] });
  X.boulder(C, [[902, 612], [908, 572], [946, 548], [1010, 541], [1090, 538], [1150, 532], [1150, 612]]); C.raw('<path d="M936,551Q1010,537 1108,537" stroke="#04100e" stroke-width="9" fill="none" opacity="0.7" filter="url(#soft1)"/>');
  U.LOG('B ' + B.m.map(Math.round) + ' ' + B.u.map(v => v.toFixed(2)));
  const F = { spine: [[716, 590], [720, 500], [726, 410], [716, 336], [690, 286]], k: 0.86, face: 1, head: -8, L, lit, eyes: 'wide', seed: 5, glow: 0.12, wind: 0.6, near: { el: [764, 432], wr: [812, 372], hand: 'open' }, far: { el: [640, 424], wr: [606, 482], hand: 'open' } };
  for (let i = 0; i < 4; i++) O.ring(C, B.m, 70 + i * 46, 150, 224, 1 - i * 0.16);
  PV.cloak(C, F);
  X.boulder(C, [[330, 600], [340, 520], [392, 462], [470, 450], [560, 468], [606, 522], [612, 600]]);
  const A1 = { m: [399, 272] };
  const o = { at: [100, 410], scale: 1.12, hide: ['pin', 'poppet', 'hand_n'] }; U.feetShadow(C, [110, 260], 604); const R = U.fit(C, 'hexweaver', { torso: 19, head: -6 }, o, { n: [330, 330], f: [A1.m[0] + 60, A1.m[1] + 10], feet: { n: [30, 588], f: [184, 584] } }); K.lit(C, () => R.draw(), { dx: 6, dy: 3, rim: '#c8f4e8' });
  X.seaShell(C, [492, 350], 122, -140, -1, { lit: [0.6, -0.7] }); R.top(['head']); R.top(['forearm_n']); { const h = R.J('hand_n'), a = U.ang(R.J('forearm_n'), h); require('../parts_hxu').palm6(C, h, a - 8, 1.12, { open: 0.7 }); require('../parts_hx4').wristRag2(C, h, a, 20); }
  return C.svg();
};
