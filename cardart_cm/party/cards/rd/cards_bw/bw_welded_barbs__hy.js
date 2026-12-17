'use strict';
// Welded Barbs. Chain: the bulwark's door stands on its edge -> tongs hold a red-hot barb to its iron rim and weld it on;
// a row already done runs along the rim (Thorns) -> sparks and smoke, and the weld's burn is his (Lose HP; Weld Burn).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f, poly, smooth, capsule } = K;
module.exports = () => {
  const C = hy.card('bw_welded_barbs', { land: [500, 260] });
  const id = 'bw_aegis_of_the_door', at = [420, 330], h = 540, Fr = q => P.objFr(id, at, h, 0, q);
  P.ground(C, at[0], 220);
  K.obj(C, id, { at, h });
  // the barbs already welded along the door's right edge, each standing straight out from it on its weld
  const done = P.spikesOn(C, id, at, h, 0, 'right', 0.08, 0.62, { k: 4, L: 46 });
  const w = P.edge(id, at, h, 0, 'right', 0.74, 0.74, { inset: 2 })[0];
  P.puffs(C, [w[0] + 30, w[1] - 30], 200, { w: 34, n: 6, drift: 0.4, col: '#b8b0a4', shade: '#3a342c', op: 0.7 });
  P.pinAlong(C, 'bw_welded_barbs', [680, 800], [92, 79], [w[0] + 50, w[1] + 4], -30, 520);
  P.at(C, [w[0] + 4, w[1]], 0, 1, C2 => C2.cel(poly([[0, -10], [50, 0], [0, 10]]), '#ff9a40', { w: 3, tone: 0, light: poly([[0, -8], [46, 0], [0, -2]]), li: 'rgba(255,240,180,0.8)' }));
  C.glow(w[0] + 10, w[1], 50, '#ff9a40', 0.8);
  for (let i = 0; i < 12; i++) { const a = Math.PI * (-0.4 + C.r() * 1.4), d = 30 + C.r() * 90, q = [w[0] + Math.cos(a) * d, w[1] + Math.sin(a) * d]; C.line(`M${f(w[0] + Math.cos(a) * d * 0.4)},${f(w[1] + Math.sin(a) * d * 0.4)}L${f(q[0])},${f(q[1])}`, { w: 2.5, col: '#ffd890', op: 0.9 }); }
  return C.svg();
};
