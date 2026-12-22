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
const Z = require('../parts_pv3'), T = require('../parts_tu'), X1 = require('../parts_x1');
module.exports = () => {
  const C = hy.card('deaths_ledger', { land: [520, 250] }); P.inkDefs(C);
  C.foe2 = true;   // the full hooded foe with arms (foe2.js, 2026-12-22)
  const floor = 600;
  // the foe at the right, its wounds open and running
  const FO = { at: [800, floor - 6], h: 510, near: [[-112, -300], [-22, -344]], far: [[116, -330], [132, -232]] }, Fo = hy.foe(C, 'recoil', { ...FO, measure: true }), k = Fo.s; // one hand pressed over the upper wound's edge, the other hanging
  T.flatPool(C, [792, 594], 130, 15, { seed: 6 }); hy.foe(C, 'recoil', FO);
  const w1 = [Fo.chest[0] + 4, Fo.chest[1] - 10], w2 = [Fo.front[0] + 26, Fo.front[1] + 40];
  X.cut(C, [w1[0] - 26, w1[1] - 12], [w1[0] + 26, w1[1] + 12], 15, { col: '#d0301c', glow: 0.3 });
  X.cut(C, [w2[0] - 20, w2[1] + 10], [w2[0] + 22, w2[1] - 10], 13, { col: '#d0301c', glow: 0.25 });
  X.wetStain(C, [w1[0] - 4, w1[1] + 6], 22, 8, [[-14, 70, 9], [2, 110, 10], [16, 50, 7]]);
  X.wetStain(C, [w2[0] + 2, w2[1] + 4], 18, 7, [[-8, 80, 8], [10, 46, 6]]);
  // her: seated, the near thigh level (her lap), the far one under it
  const sc = 1.25, o = { at: [270, floor - 178], scale: sc, rot: 0, hide: ['poppet'] };
  const base = { thigh_n: -88, shin_n: 70, thigh_f: -30, shin_f: 22, torso: 4, head: 14 };
  const R0 = X.probe(base, o), pel = R0.J('pelvis'), knee = R0.J('shin_n');
  // 2026-12-22: the ledger lies on a small table in front of her, open toward HER (its foot at her side, its head away from her), built on the table's plane: the spine runs away from her, the pages open to us and from us
  const tb = [[352, 398], [656, 392], [690, 446], [344, 454]], B = Z.book3(new (require('../kit').Card)('x', { back: false }), [402, 420], [24, 40], [226, -7], [-3, -24], { bow: 0.9 }), Rp = (u, v) => B(1, u, v), writeP = Rp(0.42, 0.42);
  const near = X.reach(base, o, 'n', [430, 408], { sh: [-120, 120], el: [-140, 140], step: 3 });
  let best = null; for (let a = -160; a <= 100; a += 6) for (let b = -140; b <= 140; b += 6) for (const hr of [-80, -50, -20, 10, 40]) { const pose = Object.assign({}, near.pose, { upperarm_f: a, forearm_f: b, hand_f: hr }), Rp2 = X.probe(pose, o), t = Rp2.tip('pin'), h = X.fist(Rp2, 'f'), d = Math.hypot(t[0] - writeP[0], t[1] - writeP[1]) + Math.max(0, h[1] - writeP[1] + 34); if (!best || d < best.d) best = { d, pose }; }
  const pose = best.pose, R = X.probe(pose, o), tip = R.tip('pin');
  X.stool(C, [pel[0] - 30, pel[1] + 30], 74, { h: floor - pel[1] - 34 });
  X.draw(C, pose, o);
  // the table: a thick oak top, an apron, two near legs and one far one
  const wd = { col: '#6e4c30', dark: '#1c1009', lite: '#d8a878', w: 5, r: 8 }; for (const [x, y0, w] of [[628, 440, 22], [366, 452, 28], [646, 446, 28]]) X1.body(C, `M${x - w / 2},${y0}H${x + w / 2}L${x + w / 2 - 3},${floor}H${x - w / 2 + 3}Z`, wd); X1.body(C, T.PL2([[358, 462], [676, 454], [672, 496], [362, 504]]), wd); X1.body(C, T.PL2(tb), { ...wd, col: '#8a6240' }); X1.body(C, T.PL2([tb[3], tb[2], [tb[2][0], tb[2][1] + 15], [tb[3][0], tb[3][1] + 15]]), { ...wd, col: '#a07850' }); C.raw('<ellipse cx="520" cy="430" rx="140" ry="16" fill="#000" opacity="0.5" filter="url(#soft)"/>');
  Z.book3(C, [402, 420], [24, 40], [226, -7], [-3, -24], { bow: 0.9, cover: '#241a20' });
  { const gt = [0, 0.33, 0.66, 1].map(v => B(1, 0, v)); X1.line(C, gt, 7, '#1c0f06'); }
  Z.script(C, (u, v) => B(-1, 1 - u, v), { rows: 6, seed: 5, u0: 0.12, u1: 0.9, v0: 0.1, v1: 0.92, h: 0.05, step: 0.03, w: 1.6, col: '#2c1a10' });
  // the tally in blood on the page nearer us: strokes across her line of reading, in fives; the newest ends at the pin's tip
  for (let j = 0; j < 3; j++) for (let g = 0; g < 4; g++) { const v0 = 0.08 + g * 0.22, u0 = 0.14 + j * 0.27; if (j === 1 && g === 1) continue; if (j === 2 && g > 1) continue; for (let i = 0; i < 4; i++) X1.line(C, [Rp(u0, v0 + i * 0.036), Rp(u0 + 0.2, v0 + i * 0.036 + 0.006)], 3.6, '#9a120a'); X1.line(C, [Rp(u0 + 0.17, v0 - 0.02), Rp(u0 + 0.04, v0 + 0.14)], 3.6, '#9a120a'); }
  X1.line(C, [Rp(0.2, 0.4), Rp(0.32, 0.41), tip], 5, '#c01c10'); X1.line(C, [Rp(0.22, 0.395), Rp(0.34, 0.405)], 1.8, '#ff9a80', 0.8);
  X.draw(C, pose, o, { only: ['forearm_n', 'hand_n'] }); X.draw(C, pose, o, { only: ['forearm_f', 'hand_f', 'pin'] });
  if (process.env.HXDBG) console.warn('  HY deaths_ledger: near ' + near.d.toFixed(1) + ' pin ' + best.d.toFixed(1) + ' tip ' + tip.map(Math.round) + ' write ' + writeP.map(Math.round) + ' pel ' + pel.map(Math.round) + ' knee ' + knee.map(Math.round));
  return C.svg();
};
