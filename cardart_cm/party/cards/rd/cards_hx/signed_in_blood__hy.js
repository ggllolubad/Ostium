'use strict';
// Signed in Blood (hx-N 2026-12-22). A notary's back room at nightfall, the old bargains hanging on their rail. A long parchment lies on the writing slope, turned to her who reads it. She has just lifted the quill, its nib red: the last line is a name, still wet -> beyond the desk a foe claps its hand to its breast, for the same name has opened there and runs.
// Anchor: the red name, twice. Layers: room -> foe, its mark, its hand -> desk, slope, writ, name -> her -> quill -> fists -> candle, ink.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hx6'), N = require('../parts_hx8'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('signed_in_blood', { land: [600, 430] }), lit = '#ffd890'; N.notaryRoom(C);
  const M = Y.foe(C, [[226, 540], [226, 426], [220, 320], [208, 236], [182, 178]], 0.86, 1, { L: [100, 440], lit, eyes: 'wide', head: 12, seed: 6, rimW: 4, alw: 3.6 });
  M.sword([188, 252], [118, 318], [70, 280], 242, 116, 9);
  { const F = Z.frame([222, 318], 4); N.bloodName(C, (u, v) => F((u - 0.5) * 118, v * 25), 4.6, { runs: [[0.12, 66], [0.4, 96], [0.62, 54], [0.84, 74]] }); }
  M.arm([256, 250], [334, 322], [276, 372], 'open', true);
  const q = [[716, 570], [262, 474], [352, 270], [790, 366]]; N.slopeDesk(C, q); const P = N.longWrit(C, q, { end: 0.43, rows: 8 }); N.bloodName(C, (u, v) => P(0.05 + u * 0.86, 0.6 + v * 0.105), 8.4, {});
  const s = 1.42, g = [606, 254], o = { at: [936, 446], scale: s, mirror: true, hide: ['pin', 'poppet', 'hand_n'] }, w = [786, 468], R = U.fit(C, 'hexweaver', { torso: 10, head: 4 }, o, { n: w, f: g }); N.her(C, R, s, { dx: 6, dy: 3, rim: lit }, { k: 1.15 });
  const nib = [574, 330]; N.quillPen(C, nib, [g[0] - 2, g[1] + 2], [634, 50], 26); R.top(['hand_f']); Z.ell(C, nib[0] - 3, nib[1] + 15, 3.6, 5, '#b81c12', 1, 'stroke="#3c0604" stroke-width="1.6"'); J.openHand(C, R, w, 0.62, { side: -1 }); J.wristRag2(C, [w[0] + 8, w[1] - 12], 115, 25);
  N.tallow(C, [54, 584], 78); N.inkGlass(C, [150, 596], 0.86);
  return C.svg();
};
