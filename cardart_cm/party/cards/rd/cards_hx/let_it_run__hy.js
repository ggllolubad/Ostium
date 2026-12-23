'use strict';
// Lancing (let_it_run; hx-L 2026-12-22). The edge of a bog under alders, a wet grey-green day. A great oak is sick: black veins under its bark all run to one boil as big as a head. Holding to its low bough with one hand, she puts a long lancet into it with the other -> it opens, and the black sap runs out in a heavy rope into her bucket.
// Anchor: lancet, cut and sap. Layers: bog, alders -> oak, bough -> bucket's back -> boil -> her -> lancet, near fist, far fist over the bough -> sap -> bucket's front, sedge.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hx6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('let_it_run', { land: [580, 300] }), lit = '#f0f2cc', B = Z.alderBog(C, {}); const bo = [700, 266, 92], bg = [528, 142];
  const arm = [[352, 216], [482, 268], [552, 170]], o = { at: [282, 358], scale: 1.1, hide: ['pin', 'poppet', 'upperarm_f', 'forearm_f', 'hand_f'] }, g = [462, 306], R = U.fit(C, 'hexweaver', { torso: 6, head: -2 }, o, { n: g, feet: { n: [220, 556], f: [366, 560] } }), h = [g[0] + 9, g[1] - 9];
  Z.shade(C, 226, 574, 80, 12); Z.shade(C, 380, 578, 80, 12); J.litClean(C, R, { dx: 7, dy: 3, rim: lit }); require('../parts_hxz').farArm(C, ...arm, 1.1); Z.overArm(C, R);
  require('../parts_pvr').patched('./parts_hx6', [['  body(C, S([[x0 + 70, 4]', "  require('./parts_hxz').oakBough(C, x0, [492, 138]); if (0) body(C, S([[x0 + 70, 4]"], ['[[0.42, -70, 70, 5]', '[[0.86, -76, 66, 5]']]).sickOak(C, { x0: 720, x1: 1010, bough: bg, boil: bo }); Z.overTop(C, [559, 126], 88, 0.72, 1);
  const L = Z.boilOn(C, bo), { s, p } = Z.sapCut(C, L, 'back'); Z.longLancet(C, h, [s[0] + 6, s[1]]); Z.clean(C, () => R.top(['hand_n']));
  Z.shade(C, s[0] - 12, 586, 90, 14); H.pail(C, [s[0] - 12, 590], -90, 96, 56, { inside: '#0c0812' }); Z.sapRope(C, [p[0] - 2, p[1] + 8], [s[0] - 12, 500]); Z.sapCut(C, L, 'front');
  for (const [x, y, hh] of [[520, 606, 40], [780, 604, 44], [60, 608, 46], [980, 606, 44]]) B.sedge(x, y, hh, 26, true);
  return C.svg();
};
