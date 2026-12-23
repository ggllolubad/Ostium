'use strict';
// Death's Ledger. Chain: a foe stands bleeding from its wounds -> the Hexweaver sits on her stool with the black
// ledger open across her knees and tallies them in blood with her pin, stroke by stroke, the newest stroke still wet
// on the page -> what is written comes due (Doom for every wound counted).
// (2026-12-22: the ledger now lies on a small table, turned to her; the notes on the lap below are the first picture's.)
// Anchor: her measured lap (the rig's near thigh, seated: the thigh's upper edge from hip to knee). The ledger stands
// on it, its traced lower edge (trace/hx__deaths_ledger.json) on the thigh, its pages tipped up toward us; the stool
// is put under her pelvis; the pin's tip (the rig's own pin in her far fist, R.tip) is solved onto a point of the
// traced right page; her near fist is solved onto the book's left edge. The tally is drawn in the book's own pixel
// frame inside the right page's traced outline, ending at the pin's tip.
// Layers: foe -> its wounds and blood -> stool -> hero -> ledger -> red tally on the page -> both fists redrawn over
// the book's edges (the far one with its pin).
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), { hy, f } = K;
const Z = require('../parts_pv3'), T = require('../parts_tu'), X1 = require('../parts_x1'), U = require('../parts_du2');
module.exports = () => {
  const C = hy.card('deaths_ledger', { land: [520, 250] }); P.inkDefs(C); const W = require('../parts_hxw'), Y = require('../parts_x2'), HR = require('../parts_hxr'), HU = require('../parts_hxu'), J = require('../parts_hx4'), lit = '#e8e4c8'; W.sextonHut(C);
  const floor = 600;
  // the foe has come in at the door, hurt in two places, one hand pressed under the upper wound
  HU.poolOn(C, [806, 594], 128, 13, 6); const M = Y.foe(C, [[838, 598], [840, 498], [836, 402], [832, 316], [822, 270]], 0.96, -1, { L: [640, 160], lit, eyes: 'wide', seed: 5, rimW: 3.6, head: -10 }); M.arm([900, 356], [946, 436], [930, 506], 'open', true);
  HR.wetWound(C, [812, 372], 21, 13, { a: -14, runs: [[-0.5, 40, 5], [0.45, 66, 6]], drops: 4, to: 200, seed: 5 }); HR.wetWound(C, [848, 478], 18, 12, { a: 10, runs: [[-0.35, 72, 6], [0.5, 40, 5]], drops: 3, to: 160, seed: 8 }); M.arm([770, 352], [734, 436], [792, 430], 'open');
  // her: seated, the near thigh level (her lap), the far one under it
  const sc = 1.25, o = { at: [270, floor - 178], scale: sc, rot: 0, hide: ['pin', 'poppet', 'hand_n'] };
  const base = { thigh_n: -88, shin_n: 70, thigh_f: -30, shin_f: 22, torso: 4, head: 14 };
  // 2026-12-22: the ledger lies on a small table in front of her, open toward HER (its foot at her side, its head away from her), built on the table's plane: the spine runs away from her, the pages open to us and from us
  const tb = [[362, 352], [644, 346], [696, 474], [332, 482]], B = Z.book3(new (require('../kit').Card)('x', { back: false }), [400, 410], [12, 58], [236, -5], [-3, -24], { bow: 0.9 }), Rp = (u, v) => B(1, u, v), writeP = Rp(0.55, 0.06);
  const g = [writeP[0] + 20, writeP[1] - 58], hd = [writeP[0] + 38, writeP[1] - 112], tip = writeP, R = require('../parts_hxv').fit(C, 'hexweaver', base, o, { n: [366, 404], f: g }, { back: 8 }), pel = R.J('pelvis');
  X.stool(C, [pel[0] - 30, pel[1] + 30], 74, { h: floor - pel[1] - 34 });
  J.litClean(C, R, { dx: -7, dy: 4, rim: lit });
  // the table: a thick oak top, an apron, two near legs and one far one
  const wd = { col: '#6e4c30', dark: '#1c1009', lite: '#d8a878', w: 5, r: 8 }; for (const [x, y0, w] of [[628, 440, 22], [366, 452, 28], [646, 446, 28]]) X1.body(C, `M${x - w / 2},${y0 + 26}H${x + w / 2}L${x + w / 2 - 3},${floor}H${x - w / 2 + 3}Z`, wd); X1.body(C, T.PL2([[346, 486], [682, 478], [678, 516], [350, 524]]), wd); X1.body(C, T.PL2(tb), { ...wd, col: '#8a6240' }); X1.body(C, T.PL2([tb[3], tb[2], [tb[2][0], tb[2][1] + 15], [tb[3][0], tb[3][1] + 15]]), { ...wd, col: '#a07850' }); C.raw('<ellipse cx="520" cy="430" rx="140" ry="16" fill="#000" opacity="0.5" filter="url(#soft)"/>');
  Z.book3(C, [400, 410], [12, 58], [236, -5], [-3, -24], { bow: 0.9, cover: '#241a20' });
  { const gt = [0, 0.33, 0.66, 1].map(v => B(1, 0, v)); X1.line(C, gt, 7, '#1c0f06'); }
  Z.script(C, (u, v) => B(-1, 1 - u, v), { rows: 6, seed: 5, u0: 0.12, u1: 0.9, v0: 0.1, v1: 0.92, h: 0.05, step: 0.03, w: 1.6, col: '#2c1a10' });
  // the tally in blood on the page nearer us: strokes across her line of reading, in fives; the newest ends at the pin's tip
  // the count in blood on the page nearer us, written the way she writes: strokes stand up from her line, by fives, one steep slash; the newest ends at the pin
  for (const [v, n] of [[0.62, 5], [0.38, 5], [0.15, 2]]) W.tallyFive(C, (x, y) => Rp(0.4 + x * 0.54, v + 0.1 - y * 0.2), n, { seed: Math.round(v * 40), w: 2.8, fresh: n < 5 });
  require('../parts_hx7').noHalo(C, () => {
  X.ironPin(C, hd, tip, { w: 7, r: 8, glintR: 0 }); R.top(['forearm_n']); { const w = R.J('hand_n'), a = U.ang(R.J('forearm_n'), w); HU.palm6(C, w, a * 0.5, sc, { side: -1, k: 0.4 }); HR.wraps(C, w, a, 13.5 * sc, { n: 3 }); } R.top(['forearm_f', 'hand_f']); });
  return C.svg();
};
