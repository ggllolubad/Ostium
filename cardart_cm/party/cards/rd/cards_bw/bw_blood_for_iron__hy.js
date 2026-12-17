'use strict';
// Tempering. Chain: the dented breastplate stands on its stand -> tongs from the forge press a red-hot rivet into the
// hole torn in it (the burn is the HP lost) -> sparks and smoke where the hot iron meets the plate; the plate is made
// good and harder (Armor for the fight).
const K = require('../r2kit'), P = require('../r2parts'), FX = require('../../element_fx'), { hy, f, poly, smooth, capsule } = K;
module.exports = () => {
  const C = hy.card('bw_blood_for_iron', { land: [500, 260] });
  const id = 'bw_come_and_take_it', at = [440, 340], h = 520, Fr = q => P.objFr(id, at, h, 0, q);
  P.ground(C, at[0], 220);
  K.obj(C, id, { at, h });
  const hole = Fr([0.62, 0.32]);
  P.puffs(C, [hole[0] + 10, hole[1] - 20], 200, { w: 34, n: 6, drift: 0.4, col: '#b8b0a4', shade: '#3a342c', op: 0.7 });
  P.pinAlong(C, 'bw_blood_for_iron', [60, 860], [532, 70], [hole[0] + 18, hole[1] + 2], -40, 520);
  C.glow(hole[0] + 10, hole[1], 50, '#ff9a40', 0.8);
  C.raw(`<circle cx="${f(hole[0] + 10)}" cy="${f(hole[1])}" r="13" fill="#ffb850" stroke="#5a1a08" stroke-width="3"/><circle cx="${f(hole[0] + 7)}" cy="${f(hole[1] - 3)}" r="5" fill="#fff0b0"/>`);
  for (let i = 0; i < 12; i++) { const a = Math.PI * (0.6 + C.r() * 1.1), d = 30 + C.r() * 90, q = [hole[0] + 10 + Math.cos(a) * d, hole[1] + Math.sin(a) * d]; C.line(`M${f(hole[0] + 10 + Math.cos(a) * d * 0.4)},${f(hole[1] + Math.sin(a) * d * 0.4)}L${f(q[0])},${f(q[1])}`, { w: 2.5, col: '#ffd890', op: 0.9 }); }
  return C.svg();
};
