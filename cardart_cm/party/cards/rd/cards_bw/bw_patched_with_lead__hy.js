'use strict';
// Lead Patch. Chain: the torn breastplate stands on its stand with a lead patch laid over the tear -> the hammer comes
// down on the patch's rivets -> sparks fly and the patch is beaten home (Armor for the fight).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f, poly, smooth, capsule } = K;
module.exports = () => {
  const C = hy.card('bw_patched_with_lead', { land: [500, 260] });
  const id = 'bw_come_and_take_it', at = [440, 340], h = 520, Fr = q => P.objFr(id, at, h, 0, q);
  P.ground(C, at[0], 220);
  K.obj(C, id, { at, h });
  const pt = Fr([0.5, 0.42]);
  P.at(C, pt, -8, 1, C2 => { C2.cel(smooth([[-56, -40], [40, -46], [60, -4], [44, 40], [-40, 44], [-62, 6]], true, 0.5), '#7a7e86', { w: 4, shadow: poly([[-70, 10], [70, 10], [70, 60], [-70, 60]]), hatch: 0.2, light: poly([[-50, -36], [36, -40], [30, -26], [-46, -22]]) }); for (const [x, y] of [[-40, -26], [30, -32], [40, 26], [-34, 30]]) C2.raw(`<circle cx="${x}" cy="${y}" r="5" fill="#5a5e66" stroke="#140a06" stroke-width="2"/>`); });
  const hit = [pt[0] + 34, pt[1] - 30];
  P.pinAlong(C, 'bw_patched_with_lead', [60, 190], [644, 959], [hit[0] + 10, hit[1] - 10], -48, 420);
  for (let i = 0; i < 12; i++) { const a = Math.PI * (0.7 + C.r() * 1.1), d = 30 + C.r() * 100, q = [hit[0] + Math.cos(a) * d, hit[1] + Math.sin(a) * d]; C.line(`M${f(hit[0] + Math.cos(a) * d * 0.4)},${f(hit[1] + Math.sin(a) * d * 0.4)}L${f(q[0])},${f(q[1])}`, { w: 2.5, col: '#ffd890', op: 0.9 }); }
  return C.svg();
};
