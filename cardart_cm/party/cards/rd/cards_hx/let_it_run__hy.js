'use strict';
// Lancing (let_it_run; hx-L 2026-12-22). The edge of a bog under alders, a wet grey-green day. A great oak is sick: black veins under its bark all run to one boil as big as a head. Holding to its low bough with one hand, she puts a long lancet into it with the other -> it opens, and the black sap runs out in a heavy rope into her bucket.
// Anchor: lancet, cut and sap. Layers: bog, alders -> oak, bough -> bucket's back -> boil -> her -> lancet, near fist, far fist over the bough -> sap -> bucket's front, sedge.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), H = require('../parts_hx3'), J = require('../parts_hx4'), Z = require('../parts_hx6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('let_it_run', { land: [580, 300] }), lit = '#f0f2cc', B = Z.alderBog(C, {}); const bo = [700, 256, 92]; Z.sickOak(C, { x0: 720, x1: 1010, bough: [452, 92], boil: bo });
  const L = Z.boilOn(C, bo), { s, p } = Z.sapCut(C, L, 'back');
  Z.shade(C, s[0] - 12, 586, 90, 14); const o = { at: [282, 358], scale: 1.1, hide: ['pin', 'poppet'] }, g = [476, 258], gf = [470, 92], R = U.fit(C, 'hexweaver', { torso: 6, head: -2 }, o, { n: g, f: gf, feet: { n: [220, 556], f: [366, 560] } }); Z.shade(C, 226, 574, 80, 12); Z.shade(C, 380, 578, 80, 12); J.litClean(C, R, { dx: 7, dy: 3, rim: lit });
  Z.longLancet(C, g, [s[0] + 6, s[1]]); R.top(['hand_n']); R.top(['hand_f']);
  H.pail(C, [s[0] - 12, 590], -90, 96, 56, { inside: '#0c0812' });
  Z.sapRope(C, [p[0] - 2, p[1] + 8], [s[0] - 12, 500]); Z.sapCut(C, L, 'front');
  for (const [x, y, h] of [[520, 606, 40], [780, 604, 44], [60, 608, 46], [980, 606, 44]]) B.sedge(x, y, h, 26, true);
  return C.svg();
};
