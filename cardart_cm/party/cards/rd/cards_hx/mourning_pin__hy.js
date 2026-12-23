'use strict';
// Mourning Pin (hx-N 2026-12-22). A parlour shut up for the dead: shutters closed on the daylight, the looking-glass hung with crape. On the table's black velvet, edged with lace, lies a foe's fallen glove -> and a long black pin with a head of cut jet stands upright through its cuff -> what the hand was stuffed with, common sawdust, spills from the cuff.
// Anchor: the pin. Layers: room -> velvet, lace -> candle -> glove -> pin's shadow, pin -> wax.
const K = require('../r2kit'), PV = require('../parts_pv'), Z = require('../parts_hx6'), N8 = require('../parts_hx8'), N = require('../parts_hx9'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('mourning_pin', { land: [560, 420] }); N.mourningRoom(C, { L: [900, 200] }); N8.tallow(C, [916, 392], 132, 22);
  const g = N.limpGlove(C, [560, 470], 176, 1.25, 0.66), p = g(-78, -8), t = [p[0] + 14, 104];
  Z.line(C, [[p[0] - 4, p[1] + 4], [p[0] - 150, p[1] + 60], [p[0] - 300, p[1] + 112]], 11, '#000000', 0.5, 'filter="url(#soft)"');
  Z.ell(C, p[0], p[1] + 1, 19, 8, '#020102'); for (const [x, y] of [[-44, -8], [-32, 14], [38, 14], [46, -9], [6, -18]]) Z.line(C, [[p[0] + x, p[1] + y], [p[0] + x * 0.55, p[1] + y * 0.4], [p[0] + x * 0.24, p[1] + y * 0.1]], 3.2, '#d8bccc', 0.6);
  N.jetPin(C, [p[0], p[1] + 2], t, 44); require('../parts_hxu').sawdust(C, g(-186, 4), [g(-186, 4)[0] + 84, g(-186, 4)[1] + 20], 40);
  return C.svg();
};
