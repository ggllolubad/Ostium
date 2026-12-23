'use strict';
// Snuff Out (hx-J 2026-12-22). A card table at the end of a night. Her finger and thumb come in from the right and close on the candle: a last bead of fire between them, a last thread of smoke -> the light goes off the foe across the table as we look: its hands on the cloth and its cards are still just lit, its hood is already gone into the dark, and only the eyes are left.
// Anchor: the pinch on the wick. Layers: dark room, chairs -> foe -> table, cards -> foe's hands -> candle -> arm, hand -> glow, smoke.
const K = require('../r2kit'), PV = require('../parts_pv'), E6 = require('../parts_el6'), A3 = require('../parts_al3'), Y = require('../parts_x2'), H = require('../parts_hx3'), J = require('../parts_hx4'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('the_final_hour', { land: [600, 330] }), cp = [612, 500], R = J.cardRoom(C, cp); J.tallBack(C, 330, 150, 420, 92, 0.12); J.tallBack(C, 860, 300, 420, 62, 0.2);
  const M = Y.foe(C, [[330, 560], [330, 470], [330, 380], [334, 290], [342, 246]], 1.12, 1, { L: [612, 420], lit: '#343a50', eyes: 'wide', seed: 5, rimW: 2, head: 6, shadow: false, glow: 0.02 });
  // the candle's last light on arm and hand alike: one faint rim, and the sleeve lies over the hand's root, so no line crosses the wrist
  const far = { col: '#0c0807', rim: '#8c6a40', op: 0.62, lw: 2.2 }, arm = (sh, el, wr) => { PV.sleeve(C, sh, el, wr, 0.92, { ...far, hand: null, drop: 0 }); const a = Math.atan2(wr[1] - el[1], wr[0] - el[0]) * 57.3; const e = [wr[0] + Math.cos(a / 57.3) * 11, wr[1] + Math.sin(a / 57.3) * 11]; C.raw(`<ellipse cx="${e[0]}" cy="${e[1]}" rx="17" ry="18.5" fill="${far.col}" transform="rotate(${a.toFixed(1)} ${e[0]} ${e[1]})"/>`); };
  R.table(); PV.foeHand(C, [276, 508], [0.96, 0.1], 1.05, { type: 'open', ...far }); arm([280, 390], [212, 470], [272, 507]);
  J.playCard(C, [[430, 470], [486, 462], [512, 492], [452, 502]], 'drop', 3); J.playCard(C, [[470, 516], [534, 512], [548, 548], [478, 554]], 'leaf', 2); PV.foeHand(C, [452, 440], [0.98, 0.2], 0.92, { type: 'open', ...far, flip: true }); arm([388, 392], [398, 458], [446, 440]); J.playCard(C, [[724, 520], [792, 528], [778, 566], [704, 556]], null); J.playCard(C, [[752, 512], [820, 524], [802, 562], [730, 546]], 'drop', 1); J.playCard(C, [[840, 470], [894, 476], [890, 500], [832, 494]], null, 0, 0.3);
  const W = J.stubCandle4(C, cp, 118, 44).wick, a = 150, k = 1.42, u = [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)];
  const X0 = new (require('../kit').Card)('x', { back: false }), o = { side: -1 }, t0 = J.snuffHand(X0, [0, 0], a, k, { ...o, part: 'back' }).tip, wr = [W[0] - t0[0], W[1] - 2 - t0[1]]; void u;
  PV.halo(C, W, 210, 0.7, '#ffb050'); J.lastSmoke(C, [W[0] - 4, W[1] - 30], 250, { lean: -46 });
  J.wrapArm(C, [1180, -80], [wr[0] + 16, wr[1] - 10], 82, 40, { sk: '#7c6656', rag: '#6c6654' }); J.snuffHand(C, wr, a, k, { ...o, part: 'back' });
  PV.halo(C, W, 46, 0.95, '#ffd070'); J.ell(C, W[0], W[1] + 2, 7, 10, '#fff4c0'); J.snuffHand(C, wr, a, k, { ...o, part: 'front' }); J.ell(C, W[0], W[1] + 9, 5, 6, '#ffffff', 0.95); J.wristRag(C, [wr[0] + 8, wr[1] - 5], a, 42);
  return C.svg();
};
