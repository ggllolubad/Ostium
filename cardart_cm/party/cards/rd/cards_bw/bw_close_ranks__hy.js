'use strict';
// Oak Settle (batch bw-B, third round 2026-12-22). The long room of an inn at night. They have dragged the great settle across the floor and are down behind it -> three bolts have just come in, straight from where we stand, and are driven head first into the oak of its back, the boards burst round each -> over the top rail come only the tops of heads, fingers and weapons: helm, kettle hat, veil, the Duelist's hair combed back into its tail, and four pairs of eyes, looking for who shot.
// Anchor: the settle's top rail (y 252). Square on. Light: the hearth at the left. Layers: room -> weapons -> heads -> settle -> fingers on the rail -> bolts.
const K = require('../r2kit'), V = require('../parts_lvb'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), G2 = require('../parts_grip'), B5 = require('../parts_bw5'), B = require('../parts_bw6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('bw_close_ranks', { land: [560, 360] }), lit = '#ffcf90', T = 252; B.innHall(C);
  C.raw('<rect x="130" y="70" width="880" height="330" fill="#120a06" opacity="0.5" filter="url(#soft)"/>');
  B.clip(C, `M-10,-10H1130V${T + 40}H-10Z`, () => {
    const heads = () => {
    B2.rigged(C, () => { B.peek(C, 'oracle', 246, T, 1.0, [0.6, 0], { a: -4 }); B.peek(C, 'kettle', 616, T + 6, 0.98, [-0.7, 0.2], { a: 5 }); V.peekDuelist(C, [836, T - 4], 1.04, [-0.3, 0], { a: -4 }); }, { lit, dx: -5, wob: 2.4 });
    B2.rigged(C, () => B.peek(C, 'helm', 430, T - 6, 1.1, [0.2, 0], { a: -2 }), { lit, dx: -5, wob: 2.4 }); };
    heads();   // the first time for the halo behind everything, the second time solid, over the weapons
    const b = BM.bill(C, [700, 640], [716, 22], { side: 1, k: 0.96, hk: 1.15 }); V.still(C, () => b.put()); U.rapier(C, [944, 306], -83, 236, { k: 1.1 });
    B2.pole(C, [566, 420], [548, 112], 15, { brk: false, col: '#4c3422' }); B5.flangeHead(C, [549, 128], -93, 96, { k: 0.72, blood: false, lit });
    V.still(C, heads); });
  B.oakSettle(C, { x0: 118, x1: 1002, yt: T + 12, ys: 458 });
  G2.overEdge(C, [336, T], 92, 1.02); G2.overEdge(C, [524, T], 88, 1.02); B.railFingers(C, 176, T + 1, 1.0, { skin: '#d0b498' }); B.railFingers(C, 700, T + 1, 1.05, { skin: '#6c4630' }); B.railFingers(C, 924, T + 1, 1.0, { skin: '#3c2a22' });
  B.boltAtUs(C, [262, 338], [342, 430], 1.5, { seed: 3 }); B.boltAtUs(C, [556, 330], [578, 446], 1.55, { seed: 6 }); B.boltAtUs(C, [874, 346], [784, 424], 1.45, { seed: 9 });
  C.raw('<rect x="-10" y="-10" width="1140" height="640" fill="#0c0604" opacity="0.2"/>');
  return C.svg();
};
