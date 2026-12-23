'use strict';
// Cleansing Flame (pv-b1; new picture HX2, 2026-12-22). A vestry at night. A great church candle burns in a brass dish on the table. The Hexweaver has come in hurt from the fight, her sleeve torn open and bloody; she lays her arm on the table beside the candle -> the flame leans to her and draws the curse out through that wound in black strands and dry flakes, which burn up in it -> the Pursuivant steadies the dish by its ring and watches it go.
// Nobody holds her; the fire never touches her. Anchor: the flame. Layers: vestry -> him, her -> table -> dish, candle -> her arm, hand -> wound -> strands -> his fist on the ring.
const K = require('../r2kit'), P9 = require('../parts_pvz'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), H = require('../parts_hx3'), J = require('../parts_hx4'), E6 = require('../parts_el6'), HT = require('../parts_hxt'), Z = require('../parts_pv3'), N = require('../parts_hxu'), { hy } = K;
module.exports = () => {
  const C = hy.card('pv_cleansing_flame', { land: [560, 330] }), lit = '#ffd08a', sk = J.SK || '#b8967a'; P9.vestry2().vestry(C); PV.halo(C, [590, 380], 420, 0.8, '#ffb858');
  const R = Z.him(C, { torso: 14, head: 12 }, { at: [906, 548], scale: 1.06, mirror: true }, { n: [752, 528], f: [834, 440] }, { lit, dx: -5 }); R.put();
  const s = 1.36, hw = { at: [250, 506], scale: s, hide: ['pin', 'poppet', 'upperarm_n', 'forearm_n', 'hand_n', 'upperarm_f', 'forearm_f', 'hand_f'] }, G = U.fit(C, 'hexweaver', { torso: 4, head: 10 }, hw, {}); J.litClean(C, G, { dx: 5, dy: 4, rim: lit });
  X.tableTop(C, 500, 660);
  Z.dishCandle(C, [590, 542], 108, 64, { glow: 130 }); P9.candleFoot(C, [590, 536], 32.4);
  // her arm laid along the table, well clear of the candle
  const sh = G.J('upperarm_n'), el = [sh[0] + 50, sh[1] + 150], wr = [el[0] + 96, 526], arm = HT.bareArm(C, G, s, sh, el, wr, { sleeve: 0.66, seed: 7 }), q = arm.at;
  C.raw(`<ellipse cx="${wr[0]}" cy="546" rx="120" ry="9" fill="#000" opacity="0.6" filter="url(#soft)"/>`);
  J.litClean(C, { draw() { arm.put(); N.shawlCap(C, sh, el, s, { cap: 0 }); } }, { dx: 4, dy: 3, rim: lit });
  J.plain(C, () => E6.hand6(C, wr, 10, 0.52, { sk, light: 0, side: 1, fg: { thumb: { d: -26, b: [16] }, index: { d: -4, b: [8, 10] }, middle: { d: 1, b: [8, 10] }, ring: { d: 6, b: [6, 10] }, little: { d: 13, b: [4, 8] } } }).draw()); J.wristRag2(C, wr, 16, 17);
  const w0 = q(0.36, 0.05); HT.soaked(C, w0, 28, 5); N.ragWound(C, w0, 74, 27, 13, 6);
  N.unevenRun(C, [q(0.48, 0.2), q(0.62, 0.42), q(0.76, 0.3), q(0.9, 0.66)], [[0, 6], [0.4, 4], [0.8, 7], [1, 3]], 3);
  // the flame leans to it
  P9.bigFire(C, [{ p: [589, 424], w: 19, h: 176, l: -0.11, seed: 4, sw: -1 }, { p: [599, 423], w: 10, h: 92, l: -0.02, seed: 7, sw: 1 }, { p: [580, 423], w: 10, h: 78, l: -0.16, seed: 9, sw: -1 }], { bright: 1 });
  N.drawnOut(C, [w0[0] + 4, w0[1]], [566, 344], [[w0[0] + 74, w0[1] + 18], [w0[0] + 160, w0[1] - 4], [510, 336]], { n: 7, sa: 20, w: 8, flakes: 20 });
  P9.bigFire(C, [{ p: [588, 424], w: 13, h: 92, l: -0.12, seed: 12, sw: -1 }], { bright: 1 });
  // his forearm lies over the table's edge
  { const id = 'tc' + C.id_(); C.def(`<clipPath id="${id}"><rect x="620" y="498" width="400" height="130"/></clipPath>`); C.raw(`<g clip-path="url(#${id})">`); P9.bare(C, () => R.over(['forearm_n', 'hand_n'])); C.raw('</g>'); }
  return C.svg();
};
