'use strict';
// Lantern Quarrel (repair 2026-12-21). A vaulted crypt, black: a heavy bolt with a little caged lantern slung under its shaft flies
// through it from the left -> its light runs ahead over piers and arches -> and finds the foes that were waiting there: the near
// one throws a hand up before its eyes, and its shield, no use to it now, has dropped from its other hand.
// 3D: the bolt crosses in the plane of the near foe; the second foe stands two bays deeper behind a pier.
// Layers: crypt (lit from the lantern) -> far foe -> near foe, falling shield -> streak, bolt, lantern.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), Y = require('../parts_x2'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_lantern_quarrel', { land: [470, 330] }), y = 236, tip = [642, y - 6], L = 440, u = [0.9986, -0.052], at = d => [tip[0] - u[0] * d, tip[1] - u[1] * d], hang = at(178), LL = [hang[0] - 26, hang[1] + 112], lit = '#ffc878';
  A.crypt(C, { L: LL, R: 640, far: [40, 262, 484, 706, 928, 1150], near: [], lit: '#d89a4c' });
  // light behind them on the piers, so that they stand solid black against it; their edges lit from the lantern's side
  A.halo(C, [716, 400], 170, 0.6, '#d8a050'); A.halo(C, [960, 330], 330, 0.6, '#c89048');
  { const M = Y.foe(C, [[728, 512], [726, 446], [722, 388], [724, 340], [716, 312]], 0.46, -1, { L: LL, lit, eyes: 'wide', seed: 8, glow: 0.1, col0: '#050404', rimW: 3, head: 4, wind: 0.2 }); M.arm([704, 352], [664, 398], [656, 344], 'open'); M.arm([742, 354], [776, 404], [764, 452], 'fist'); }
  { const M = Y.foe(C, [[978, 640], [984, 520], [1002, 400], [1016, 316], [996, 252]], 0.98, -1, { L: LL, lit, eyes: 'wide', seed: 5, glow: 0.1, col0: '#050404', rimW: 4.4, head: -6, alw: 4, far: { el: [898, 296], wr: [872, 192], hand: 'open' } }); M.arm([968, 384], [936, 478], [866, 452], 'open'); }
  // the shield it has let go of, tumbling to the flags
  C.raw(`<ellipse cx="800" cy="596" rx="96" ry="12" fill="#000" opacity="0.6" filter="url(#soft)"/>`); A.roundShield(C, [774, 544], 54, 74, 52, { t: 12, lit, side: 1, seed: 9 });
  for (const [a, b] of [[[842, 470], [812, 494]], [[822, 452], [790, 474]], [[858, 494], [834, 514]]]) C.raw(`<path d="M${a}L${b}" stroke="${lit}" stroke-width="3" stroke-linecap="round" opacity="0.55"/>`);
  A.streak(C, [-60, y + 34], at(L - 8), 26, { lines: 5, col: '#ffd890', op: 0.6 });
  C.raw('<g filter="url(#fig)">'); A.bolt(C, tip, u, L, { w: 23, head: 'heavy', vane: ['#f4e4bc', '#c8ac78'] });
  // an iron collar round the shaft, the lantern's ring through its eye
  for (const d of [166, 190]) { const p = at(d); A.fbar(C, [[p[0] + 1, p[1] - 15], [p[0] - 1, p[1] + 15]], 9, { pal: A.PAL.iron, t: 3 }); } C.raw('</g>');
  A.cageLantern(C, [hang[0], hang[1] + 14], 1.22, 17, { glow: 300 });
  return C.svg();
};
