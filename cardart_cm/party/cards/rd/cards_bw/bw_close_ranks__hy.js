'use strict';
// Oak Settle (batch bw-B, 2026-12-22). The long room of an inn at night. They have dragged the great settle across the floor -> three bolts have come in and stand in the oak of its high back -> behind it, shoulder to shoulder, the company: only faces, shoulders and weapons over the top rail, every one a different height.
// Anchor: the settle's top rail (y 322). Seen from the bolts' side, square on. Light: the hearth at the left. Layers: room -> company, back to front -> settle -> bolts -> fists on the rail -> stool and spilled mug.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), BM = require('../parts_bm'), O2 = require('../parts_or2'), B2 = require('../parts_bm2'), G2 = require('../parts_grip'), B5 = require('../parts_bw5'), B = require('../parts_bw6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_close_ranks', { land: [560, 360] }), lit = '#ffcf90'; B.innHall(C);
  C.raw('<rect x="130" y="120" width="880" height="330" fill="#120a06" opacity="0.45" filter="url(#soft)"/>');
  B.clip(C, 'M-10,-10H1130V420H-10Z', () => {
    const o = O2.orac(C, 'oracle', { torso: -10, head: -6 }, { at: [238, 420], scale: 1.0, hide: [] }, { n: [294, 270], f: [312, 372] }); BM.litUp(C, () => o.draw(), { dx: -5, dy: 4, rim: lit, k: 1.3 }); B2.pole(C, [304, 640], [288, 58], 13, { brk: false, col: '#6a4a30' }); B.body(C, B.S([[276, 66], [274, 44], [288, 28], [302, 44], [300, 66]]), { col: '#b8903c', dark: '#3a2408', lite: '#fff2b8', w: 4, r: 5 }); o.hand('n');
    const b = BM.bill(C, [946, 640], [966, 26], { side: 1, k: 0.96, hk: 1.2 }), P = BM.man(C, { at: [832, 398], scale: 0.96, pose: { torso: 0, head: 0 }, bill: b, n: [952, 330], f: [958, 240], lit, dx: -5, noBill: true }); P.putWith(b);
    const R = W.him(C, { torso: -2, head: -4 }, { at: [634, 402], scale: 1.0, lit: { dx: -6, dy: 4, rim: lit } }, { n: { to: [588, 296], mace: true, grip: -97, len: 1.3, bend: 1, maxBend: 110 }, f: { to: [752, 400], grip: 30, len: 1.4, bend: -1 } }); R.draw(); B.maceOver(C, R, 0.95, { lit });
    const d = BM.duel(C, { torso: 4, head: 2 }, { at: [412, 392], scale: 0.98 }, { n: [492, 270], f: [520, 340] }, { lit, dx: -5 }); d.put(); const g = d.fist('n'); U.rapier(C, g, -87, 214, { k: 1.1 }); d.top(['hand_n']); });
  B.oakSettle(C, { x0: 150, x1: 978, yt: 322, ys: 482 });
  B.stuckIn(C, [352, 408], 58, 122, { seed: 3, w: 10 }); B.stuckIn(C, [590, 388], 116, 134, { seed: 6, w: 10 }); B.stuckIn(C, [806, 430], 74, 112, { seed: 9, w: 10 });
  return C.svg();
};
