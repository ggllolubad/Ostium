'use strict';
// Under Oath (pv-b2, 2026-12-22). A stone chapter room, one shaft of day falling on the oath table. The foe has come to swear: its hand lies flat on the open book, and the book is turned to the foe -> from across the table he sets his gauntleted fist down on the back of that hand -> the lie bites: light burns up out of the writing between its fingers and the sleeve is smoking.
// One man, one foe, nothing tied. Anchor: the hand on the page. Layers: room, shaft -> foe -> him -> table, book -> light -> hand, sleeve -> his fist -> smoke.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), Y = require('../parts_x2'), Z = require('../parts_pv3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('pv_under_oath', { land: [560, 430] }), lit = '#ffecc0', L = [600, 260]; Z.oathRoom(C);
  const M = Y.foe(C, [[200, 740], [202, 600], [208, 460], [222, 346], [218, 286]], 1.08, 1, { L, lit, eyes: 'wide', seed: 12, head: -14, rimW: 4.4, alw: 4 }); M.arm([190, 360], [90, 352], [72, 240], 'open');
  const R = Z.him(C, { torso: 20, head: 10 }, { at: [806, 530], scale: 1.12, mirror: true }, { f: [488, 476], n: [744, 500] }, { lit, dx: -5 }); R.put();
  X.tableTop(C, 446, 660, { seed: 6 });
  // the book lies turned to the foe: foot toward it (left), head toward him; its spine runs left to right, one page nearer us
  C.raw('<path d="M330,560L800,566L820,590L360,586Z" fill="#000" opacity="0.6" filter="url(#soft)"/>');
  const B = Z.book3(C, [364, 508], [34, 58], [418, -6], [-3, -26], { bow: 0.8, th: 0.6, cover: '#4a2418' }), Lp = (u, v) => B(-1, 1 - u, v), Rp = (u, v) => B(1, u, v); { const gt = [0, 0.33, 0.66, 1].map(v => B(1, 0, v)); X.line(C, gt, 26, '#3a2410', 0.5, 'filter="url(#soft)"'); X.line(C, gt, 7, '#1c0f06'); }
  for (const M2 of [Lp, Rp]) Z.script(C, M2, { rows: 15, u0: 0.1, u1: 0.94, v0: 0.04, v1: 0.97, h: 0.017, step: 0.035, w: 2.3, ragged: 0.12, seed: M2 === Lp ? 4 : 9 });
  // the light under the hand
  const hc = B(1, 0.12, 0.5); PV.halo(C, hc, 190, 1, '#ffd070'); PV.halo(C, hc, 90, 1, '#fffbe0');
  Z.burning(C, [[520, 484, 118, 84, 0], [630, 488, 84, 44, 8]], 5);
  Z.palmDown(C, [440, 508], [1, -0.03], 1.08, { rim: '#ffd890', sq: 0.7 }); Z.bareArm(C, [256, 370], [272, 514], [440, 508], 1.0, { rim: '#f8d8a0' });
  PV.steamJet(C, [[430, 470], [410, 400], [440, 320], [420, 230]], 12, 34, { op: 0.75, col: '#8c847c', cool: '#4c4640', hot: '#ffb060', seed: 6, licks: [[0.4, 60, 30]] });
  { const id = 'uo' + C.id_(); C.def(`<clipPath id="${id}"><rect x="300" y="447" width="700" height="200"/></clipPath>`); C.raw(`<g clip-path="url(#${id})">`); R.over(['upperarm_f', 'forearm_f']); C.raw('</g>'); R.over(['hand_f']); C.raw(`<g clip-path="url(#${id})">`); R.over(['upperarm_n', 'forearm_n']); C.raw('</g>'); R.over(['hand_n']); }
  PV.flames(C, [[660, 494, -66, 40], [662, 526, -50, 32]].map(([x, y, a, l], i) => ({ b: [x, y], a, L: l, w: 14, s: 3, ph: i * 1.7 })), { glow: 0 });
  return C.svg();
};
