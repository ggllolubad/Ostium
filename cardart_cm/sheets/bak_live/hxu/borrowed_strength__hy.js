'use strict';
// Borrowed Strength (repair 2026-12-21). A spinning loft at evening. The hedge-witch draws the strength out of the foe's axe arm as red-gold sinew and winds it on her
// spindle; the arm hangs slack and the axe slips from its fingers -> the thread's other end is already wound round the Bulwark's raised fist. Anchor: the spindle in her fists.
// Layers: loft, wheel -> Bulwark, his fist wound -> foe, slack arm, axe -> her -> threads -> spindle -> her fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), X = require('../parts_hx2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('borrowed_strength', { land: [560, 260] }), L = [486, 176], lit = '#ffd0a0'; X.spinLoft(C, { L }); X.spinWheel(C, [336, 410], 74, 532, { dim: 0.5 }); X.woolBasket(C, [646, 552], 84, 52, 6);
  const B = W.him(C, { torso: -4, head: -6 }, { at: [160, 398], scale: 0.98, feet: { n: [214, 584], f: [84, 580] } }, { n: { to: [306, 122], grip: -80, bend: 1, len: 1.4 }, f: { to: [94, 392], grip: 60 } }); B.shadow(606); B.draw(); B.top('n');
  const F = { spine: [[986, 660], [976, 540], [948, 430], [944, 350], [968, 280]], k: 1.14, face: -1, head: 14, L, lit, eyes: 'wide', seed: 6, glow: 0.32 }; PV.halo(C, [930, 300], 280, 0.35, '#ffb878'); const M = PV.cloak(C, F);
  const sh = [896, 390], el = [800, 384], wr = [752, 428]; W.battleAxe(C, [838, 498], [682, 540], { sd: -1, W: 74, lit: '#ffe8cc' }); PV.sleeve(C, sh, el, wr, 1.1, { col: M.col, rim: M.rim, op: 0.9, hand: 'open', lw: 3.2, drop: 10 });
  const o = { at: [512, 474], scale: 1.12, hide: ['pin', 'poppet'] }, a = [680, 352], b = [506, 432]; U.feetShadow(C, [424, 584], 602); const R = U.fit(C, 'hexweaver', { torso: 6, head: 2 }, o, { n: [b[0] + 14, b[1] - 6], f: [a[0] - 14, a[1] + 8], feet: { n: [420, 570], f: [568, 570] } }); K.lit(C, () => R.draw(), { dx: -5, dy: 4, rim: '#ffd8a8' });
  // the strength: many fine fibres pulled out of the arm, running together into one thread, onto the spindle; from it over her head to his fist
  // soft strands combed out through its sleeve, each from its own place, falling in with the others and twisting together into the one thread
  const pth = PV.curve([[900, 374], [850, 366], [796, 350], [742, 338], [a[0] + 6, a[1] - 2]], 60), at = t => pth[Math.round(t * 60)]; for (const [x, y, t0, o, w] of [[906, 386, 0.1, 10, 3.6], [890, 370, 0.14, -9, 3], [868, 392, 0.22, 13, 4.4], [850, 374, 0.27, -7, 3.2], [828, 390, 0.36, 14, 4], [806, 374, 0.42, -10, 3], [786, 388, 0.5, 11, 3.4], [766, 392, 0.58, 8, 2.6]]) { C.raw(`<path d="M${x - 8},${y + 4}q8,-7 17,-1" stroke="#000" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="${x}" cy="${y}" rx="9" ry="5" fill="#ff9a40" opacity="0.55" filter="url(#soft)"/>`); const q = [[x, y + 2], [x - 20, y - 9]]; for (let t = t0 + 0.12; t < 0.94; t += 0.12) { const k = 1 - t; q.push([at(t)[0], at(t)[1] + o * (0.25 + k) * Math.cos((t - t0) * 5)]); } q.push(at(0.95)); U.fibre(C, q, w); } PV.halo(C, at(0.7), 60, 0.35, '#ffb050'); X.sinew(C, [at(0.84), at(0.92), at(1)], 6); X.spindle(C, a, b, { cop: 32 });
  X.sinew(C, [[610, 372], [606, 290], [550, 160], [450, 98], [366, 112], [322, 142]], 6.5); const fq = [308, 146]; for (const [y, w] of [[34, 28], [24, 30], [14, 31], [4, 32], [-6, 31]]) X.sinew(C, [[fq[0] - w, fq[1] + y - 4], [fq[0], fq[1] + y + 8], [fq[0] + w, fq[1] + y - 6]], 6.5, { glow: 0.3 }); PV.halo(C, fq, 110, 0.5, '#ffb050');
  R.top(['hand_f']); R.top(['forearm_n', 'hand_n']);
  return C.svg();
};
