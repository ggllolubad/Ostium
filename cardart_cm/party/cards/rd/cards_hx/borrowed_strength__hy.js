'use strict';
// Borrowed Strength (repair 2026-12-21). A spinning loft at evening. The hedge-witch draws the strength out of the foe's axe arm as red-gold sinew and winds it on her
// spindle; the arm hangs slack and the axe slips from its fingers -> the thread's other end is already wound round the Bulwark's raised fist. Anchor: the spindle in her fists.
// Layers: loft, wheel -> Bulwark, his fist wound -> foe, slack arm, axe -> her -> threads -> spindle -> her fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), X = require('../parts_hx2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('borrowed_strength', { land: [560, 260] }), L = [486, 176], lit = '#ffd0a0'; X.spinLoft(C, { L }); X.spinWheel(C, [690, 330], 96, 524, { dim: 0.62 }); X.woolBasket(C, [352, 552], 92, 56, 6);
  const B = W.him(C, { torso: -4, head: -6 }, { at: [160, 398], scale: 0.98, feet: { n: [214, 584], f: [84, 580] } }, { n: { to: [306, 122], grip: -80, bend: 1, len: 1.4 }, f: { to: [94, 392], grip: 60 } }); B.shadow(606); B.draw(); B.top('n');
  const F = { spine: [[986, 660], [976, 540], [948, 430], [944, 350], [968, 280]], k: 1.14, face: -1, head: 14, L, lit, eyes: 'wide', seed: 6, glow: 0.32 }; PV.halo(C, [930, 300], 280, 0.35, '#ffb878'); const M = PV.cloak(C, F);
  const sh = [896, 390], el = [800, 384], wr = [752, 428]; W.battleAxe(C, [838, 498], [682, 540], { sd: -1, W: 74, lit: '#ffe8cc' }); PV.sleeve(C, sh, el, wr, 1.1, { col: M.col, rim: M.rim, op: 0.9, hand: 'open', lw: 3.2, drop: 10 });
  const o = { at: [512, 474], scale: 1.12, hide: ['pin', 'poppet'] }, a = [680, 352], b = [506, 432]; U.feetShadow(C, [424, 584], 602); const R = U.fit(C, 'hexweaver', { torso: 6, head: 2 }, o, { n: [b[0] + 14, b[1] - 6], f: [a[0] - 14, a[1] + 8], feet: { n: [420, 570], f: [568, 570] } }); K.lit(C, () => R.draw(), { dx: -5, dy: 4, rim: '#ffd8a8' });
  // the strength: many fine fibres pulled out of the arm, running together into one thread, onto the spindle; from it over her head to his fist
  const J = [776, 336]; for (const [x, y, k] of [[884, 384, 3.4], [860, 388, 4], [836, 394, 4.6], [812, 392, 4.2], [792, 402, 3.6], [774, 416, 3]]) { C.raw(`<ellipse cx="${x}" cy="${y}" rx="8" ry="6" fill="#ffb050" opacity="0.8" filter="url(#soft)"/>`); X.sinew(C, [[x, y], [(x * 0.45 + J[0] * 0.55), y * 0.4 + J[1] * 0.6 - 6], J], k, { glow: 0.35 }); } X.sinew(C, [J, [734, 336], [a[0] + 4, a[1] - 2]], 10); X.spindle(C, a, b, { cop: 32 });
  X.sinew(C, [[610, 372], [606, 290], [550, 160], [450, 98], [366, 112], [322, 142]], 9.5); const fq = [308, 146]; for (const [y, w] of [[36, 30], [22, 32], [8, 34], [-6, 33]]) X.sinew(C, [[fq[0] - w, fq[1] + y - 4], [fq[0], fq[1] + y + 8], [fq[0] + w, fq[1] + y - 6]], 9, { glow: 0.3 }); PV.halo(C, fq, 110, 0.5, '#ffb050');
  R.top(['hand_f']); R.top(['forearm_n', 'hand_n']);
  return C.svg();
};
