'use strict';
// Mourning Pin (hx-N 2026-12-22). A parlour shut up for the dead: shutters closed on the daylight, the looking-glass hung with crape. On the table's black velvet, edged with lace, lies a pair of long black mourning gloves -> and a long black pin with a head of cut jet stands upright through both.
// Anchor: the pin. Layers: room -> velvet, lace -> candle -> glove -> pin's shadow, pin -> wax.
const K = require('../r2kit'), PV = require('../parts_pv'), Z = require('../parts_hx6'), N8 = require('../parts_hx8'), N = require('../parts_hx9'), HR = require('../parts_hxr'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('mourning_pin', { land: [560, 420] }); N.mourningRoom(C, { L: [900, 200] }); C.raw('<clipPath id="mpt"><path d="M-20,-20H1140V336Q560,312 -20,348Z"/></clipPath><g clip-path="url(#mpt)">'); HR.slippedGlass(C, 288, 532, 62, 330); C.raw('</g>'); { const q = []; for (let i = 0; i < 24; i++) { const x = 256 + i * 13.2; q.push(x); } void q; } N8.tallow(C, [916, 392], 132, 22);
  C.raw('<ellipse cx="560" cy="476" rx="360" ry="92" fill="#c4a8d0" opacity="0.5" filter="url(#soft2)"/>');
  // a pair of plain black mourning gloves, taken off and laid one over the other, the pin through both
  HR.kidGlove(C, [604, 440], 200, 1.42, { m: -1, seed: 8 }); const g = HR.kidGlove(C, [560, 494], 171, 1.5), p = g(-104, -4), t = [p[0] + 14, 104];
  Z.line(C, [[p[0] - 4, p[1] + 4], [p[0] - 150, p[1] + 60], [p[0] - 300, p[1] + 112]], 11, '#000000', 0.5, 'filter="url(#soft)"');
  Z.ell(C, p[0], p[1] + 1, 19, 8, '#020102'); for (const [x, y] of [[-44, -8], [-32, 14], [38, 14], [46, -9], [6, -18]]) Z.line(C, [[p[0] + x, p[1] + y], [p[0] + x * 0.55, p[1] + y * 0.4], [p[0] + x * 0.24, p[1] + y * 0.1]], 3.2, '#d8bccc', 0.6);
  N.jetPin(C, [p[0], p[1] + 2], t, 44);
  return C.svg();
};
