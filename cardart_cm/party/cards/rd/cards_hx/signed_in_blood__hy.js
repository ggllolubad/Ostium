'use strict';
// Signed in Blood (hx-N 2026-12-22). A notary's back room at nightfall, the old bargains hanging on their rail. A long parchment lies on the writing slope, turned to her who reads it. The quill's red nib has just come to the end of the last line, a name, still wet -> beyond the desk a foe claps its hand to its breast, for the same name has opened there and runs.
// Anchor: the red name, twice. Layers: room -> foe, its mark, its hand -> desk, slope, writ, name -> her -> quill -> fists -> candle, ink.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hx6'), N = require('../parts_hx8'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('signed_in_blood', { land: [600, 430] }), lit = '#ffd890'; N.notaryRoom(C);
  const M = Y.foe(C, [[226, 540], [226, 426], [220, 320], [208, 236], [182, 178]], 0.86, 1, { L: [100, 440], lit, eyes: 'wide', head: 12, seed: 6, rimW: 4, alw: 3.6 });
  M.sword([188, 252], [118, 318], [70, 280], 242, 116, 9);
  { const F = Z.frame([222, 318], 4); N.bloodName(C, (u, v) => F((u - 0.5) * 118, v * 25), 4.6, { runs: [[0.12, 66], [0.4, 96], [0.62, 54], [0.84, 74]], tail: false }); }
  M.arm([256, 250], [334, 322], [276, 372], 'open', true);
  const q = [[716, 570], [262, 474], [352, 270], [790, 366]]; N.slopeDesk(C, q); const P = N.longWrit(C, q, { end: 0.3, rows: 6 }); { const h0 = P(0, 0.01); require('../parts_hxu').rollEnd(C, [h0[0] - 24, h0[1] + 74], 17, 19); } N.bloodName(C, (u, v) => P(0.05 + u * 0.86, 0.47 + v * 0.105), 6.6, {});
  const s = 1.42, g = [648, 274], o = { at: [936, 446], scale: s, mirror: true, hide: ['pin', 'poppet', 'hand_n', 'hand_f'] }, w = [786, 468], R = U.fit(C, 'hexweaver', { torso: 10, head: 4 }, o, { n: w, f: g }); N.her(C, R, s, { dx: 6, dy: 3, rim: lit }, { k: 1.15 });
  const nib = P(0.905, 0.474), q0 = -67 * Math.PI / 180, along = l => [nib[0] + Math.cos(q0) * l, nib[1] + Math.sin(q0) * l], hk = 0.37, pt = along(46), ha = 170, wf = [pt[0] - Math.cos(ha * Math.PI / 180) * 172 * hk, pt[1] - Math.sin(ha * Math.PI / 180) * 172 * hk];
  // the bent wrist: skin from the forearm's end round into the hand, the rag below it
  { const e = R.J('forearm_f'), h = R.J('hand_f'), fa = Math.atan2(h[1] - e[1], h[0] - e[0]) * 180 / Math.PI, F = Z.frame(h, fa), G = Z.frame(wf, ha); Z.body(C, Z.S([F(-22, -18), F(-22, 18), F(0, 17), G(-9, 15), G(6, 14), G(16, 12), G(16, -12), G(4, -13), F(-6, -18)], 0.6), { col: J.SK, dark: '#3a281e', lite: '#f0d8b8', w: 4.4, r: 6, sh: [0, 5] }); J.wristRag2(C, F(-20, 0), fa, 21); }
  J.snuffHand(C, wf, ha, hk, { side: -1, part: 'back' }); N.quillPen(C, nib, pt, along(306), 24); J.snuffHand(C, wf, ha, hk, { side: -1, part: 'front' }); J.openHand(C, R, w, 0.47, { side: -1 }); J.wristRag2(C, [w[0] + 6, w[1] - 9], 115, 21);
  N.tallow(C, [54, 584], 78); N.inkGlass(C, [150, 596], 0.86);
  return C.svg();
};
