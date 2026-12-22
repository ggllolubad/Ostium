'use strict';
// Red Letter (repair 2026-12-21). A scriptorium by candle. Over her shoulder: she writes one great red letter on a curling parchment, quill in her near fist -> as the
// strokes are made, the same letter opens as cuts across the breast of the foe standing before the desk. Anchor: the letter on the sheet, copied on the foe.
// Layers: room -> foe, its letter -> desk, parchment, letter -> her -> quill -> fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), O = require('../parts_or2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_red_letter', { land: [640, 330] }), L = [986, 330], lit = '#ffd494'; O.scriptorium(C, { L: [980, 320] });
  const F = { spine: [[846, 660], [848, 540], [840, 410], [850, 320], [880, 246]], k: 1.2, face: -1, head: -14, L: [1000, 330], lit, eyes: 'wide', seed: 6, glow: 0.3, shadow: false, far: { el: [990, 410], wr: [1040, 290], hand: 'open' } }; PV.halo(C, [800, 260], 300, 0.4, '#ffc880'); const M = PV.cloak(C, F); O.cutLetter(C, [836, 402], 130, lit); PV.sleeve(C, [760, 370], [676, 310], [668, 190], 1.1, { col: M.col, rim: M.rim, op: 0.9, hand: 'open', lw: 3.2 });
  const pg = O.desk(C, { x0: 470, x1: 1060, y0: 536, y1: 620 }); O.redLetter(C, pg);
  W.taper(C, [1056, 530], 70, 13);
  const q = pg(0.48, 0.3), o = { at: [332, 640], scale: 1.86 }, R = O.orac(C, 'oracle', { torso: 20, head: 8 }, o, { n: [q[0] - 20, q[1] - 62] }); R.draw(); O.quillPen(C, [q[0], q[1]], [q[0] - 96, q[1] - 250]); K.lit(C, () => R.top(['hand_n']));
  // the shaft lies in the crook of the hand: over the knuckle at the top, under the fingers below
  { const h = [q[0] - 23, q[1] - 62]; C.def(`<clipPath id="crook"><path d="M${h[0] - 200},${h[1] - 400}H${h[0] + 200}V${h[1] - 2}L${h[0] - 200},${h[1] + 6}Z"/></clipPath>`); C.raw('<g clip-path="url(#crook)">'); O.quillPen(C, [q[0], q[1]], [q[0] - 96, q[1] - 250]); C.raw('</g>'); }
  return C.svg();
};
