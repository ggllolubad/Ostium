'use strict';
// Death's Ledger. Chain: a foe stands bleeding from its wounds -> the Hexweaver sits on her stool with the black
// ledger open across her knees and tallies them in blood with her pin, stroke by stroke, the newest stroke still wet
// on the page -> what is written comes due (Doom for every wound counted).
// Anchor: her measured lap (the rig's near thigh, seated: the thigh's upper edge from hip to knee). The ledger stands
// on it, its traced lower edge (trace/hx__deaths_ledger.json) on the thigh, its pages tipped up toward us; the stool
// is put under her pelvis; the pin's tip (the rig's own pin in her far fist, R.tip) is solved onto a point of the
// traced right page; her near fist is solved onto the book's left edge. The tally is drawn in the book's own pixel
// frame inside the right page's traced outline, ending at the pin's tip.
// Layers: foe -> its wounds and blood -> stool -> hero -> ledger -> red tally on the page -> both fists redrawn over
// the book's edges (the far one with its pin).
const K = require('../r2kit'), P = require('../r2parts'), X = require('../parts_hx'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('deaths_ledger', { land: [520, 250] }); P.inkDefs(C);
  C.foe2 = true;   // the full hooded foe with arms (foe2.js, 2026-12-22)
  const floor = 600;
  // the foe at the right, its wounds open and running
  const Fo = hy.foe(C, 'recoil', { at: [800, floor + 2], h: 520, near: [[-126, -350], [-168, -446]], far: [[116, -330], [132, -232]] }), k = Fo.s;
  const w1 = [Fo.chest[0] + 4, Fo.chest[1] - 10], w2 = [Fo.front[0] + 26, Fo.front[1] + 40];
  X.cut(C, [w1[0] - 26, w1[1] - 12], [w1[0] + 26, w1[1] + 12], 15, { col: '#d0301c', glow: 0.3 });
  X.cut(C, [w2[0] - 20, w2[1] + 10], [w2[0] + 22, w2[1] - 10], 13, { col: '#d0301c', glow: 0.25 });
  X.wetStain(C, [w1[0] - 4, w1[1] + 6], 22, 8, [[-14, 70, 9], [2, 110, 10], [16, 50, 7]]);
  X.wetStain(C, [w2[0] + 2, w2[1] + 4], 18, 7, [[-8, 80, 8], [10, 46, 6]]);
  P.blood(C, [Fo.front[0] + 20, floor - 6], 22, { runs: 0, fleck: 6 });
  // her: seated, the near thigh level (her lap), the far one under it
  const sc = 1.25, o = { at: [270, floor - 178], scale: sc, rot: 0, hide: ['poppet'] };
  const base = { thigh_n: -88, shin_n: 70, thigh_f: -30, shin_f: 22, torso: 4, head: 14 };
  const R0 = X.probe(base, o), pel = R0.J('pelvis'), knee = R0.J('shin_n');
  // the ledger: its lower edge on the lap, centred over the knee half of the thigh, pages tipped up toward us
  const L = X.feats('deaths_ledger'), ls = 0.21, low = L.lines.low, lowMid = low[Math.floor(low.length / 2)];
  const lap = X.lerp(pel, knee, 0.62), bp = X.pinPlan('deaths_ledger', lowMid, [lap[0], lap[1] - 18 * sc], -8, ls);
  const pR = X.region(bp, 'pageR'), tallyAt = [1180, 120], writeP = bp.at(tallyAt), leftEdge = bp.at([40, 160]);
  const near = X.reach(base, o, 'n', bp.at([380, 330]), { sh: [-120, 120], el: [-140, 140], step: 3 });   // near hand under the book, steadying it (hidden by it)
  // the far fist: solved so the pin's tip lands on the page where the tally ends
  let best = null; for (let a = -160; a <= 100; a += 6) for (let b = -140; b <= 140; b += 6) for (const hr of [-80, -50, -20, 10, 40]) { const pose = Object.assign({}, near.pose, { upperarm_f: a, forearm_f: b, hand_f: hr }), Rp = X.probe(pose, o), t = Rp.tip('pin'), d = Math.hypot(t[0] - writeP[0], t[1] - writeP[1]); if (!best || d < best.d) best = { d, pose }; }
  const pose = best.pose, R = X.probe(pose, o), tip = R.tip('pin');
  X.stool(C, [pel[0] - 30, pel[1] + 30 * sc / 1.25], 74, { h: floor - pel[1] - 30 - 4 });
  X.draw(C, pose, o);
  bp.put(C);
  // the tally, in blood: groups of four strokes struck through, row after row down the right page; the last stroke
  // wet and ending at the pin's tip
  const PR = L.regions.pageR, xs = PR.map(q => q[0]), ys = PR.map(q => q[1]), x0 = Math.min(...xs) + 60, y0 = Math.min(...ys) + 40;
  X.inPin(C, bp, C2 => { let s2 = ''; const rr = C.r;
    const rows = [[x0, y0, 4], [x0, y0 + 90, 3], [x0, y0 + 180, 2]];
    for (const [rx, ry, gN] of rows) for (let g = 0; g < gN; g++) { const gx = rx + g * 150;
      for (let i = 0; i < 4; i++) { const sx = gx + i * 26 + (rr() - 0.5) * 6; s2 += `<path d="M${f(sx)},${f(ry)}L${f(sx + 4)},${f(ry + 66)}" stroke="#7a0c06" stroke-width="9" stroke-linecap="round"/>`; }
      s2 += `<path d="M${f(gx - 12)},${f(ry + 52)}L${f(gx + 96)},${f(ry + 10)}" stroke="#7a0c06" stroke-width="9" stroke-linecap="round"/>`; }
    const lx = x0 + 2 * 150, ly = y0 + 180;
    s2 += `<path d="M${f(lx)},${f(ly)}L${f(tallyAt[0])},${f(tallyAt[1] + 0)}" stroke="#a01208" stroke-width="10" stroke-linecap="round"/><path d="M${f(lx - 2)},${f(ly + 2)}L${f(tallyAt[0] - 3)},${f(tallyAt[1] + 2)}" stroke="#f08070" stroke-width="3" stroke-linecap="round" opacity="0.8"/>`;
    C2.raw(s2); });
  X.draw(C, pose, o, { only: ['hand_f', 'pin'] });
  if (process.env.HXDBG) console.warn('  HY deaths_ledger: near ' + near.d.toFixed(1) + ' pin ' + best.d.toFixed(1) + ' tip ' + tip.map(Math.round) + ' write ' + writeP.map(Math.round) + ' lap ' + lap.map(Math.round) + ' pel ' + pel.map(Math.round));
  return C.svg();
};
