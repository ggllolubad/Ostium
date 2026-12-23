'use strict';
// Scourge (third staging, 2026-12-22, sheets/bw_scourge.md). A guard yard. The foe has swung a five-tailed scourge at him from in front -> he has met it with his raised forearm: the thongs are caught fast on the iron thorns of his forearm and shoulder plate -> he wrenches the arm back,
// the thongs go taut and the handle flies out of the foe's open hand. The thorns are the subject; one drop where a knot got through. Mace low in the other hand.
// Anchor: his thorned forearm. Layers: yard -> foe -> him -> forearm, thorns -> thongs, handle -> foe's hand.
const K = require('../r2kit'), V = require('../parts_lvb'), F9 = require('../parts_fix9'), W = require('../parts_bw'), Y = require('../parts_x2'), D8 = require('../parts_du8'), A = require('../parts_al'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('bw_k_scourge', { land: [560, 230] }), lit = '#ffe6b8', L = [520, 90]; D8.guardYard(C);
  const M = Y.foe(C, [[120, 690], [134, 540], [154, 390], [186, 272], [212, 216]], 0.84, 1, { L, lit, eyes: 'wide', seed: 6, head: 6, rimW: 4, glow: 0.12 });
  F9.shoulderArm(C, M, [196, 306], [292, 330], [338, 226], 0.88, { a: 24 });
  const R = W.him(C, { torso: -4, head: -2 }, { at: [832, 356], scale: 0.93, mirror: true, feet: { n: [910, 558], f: [742, 560] }, lit: { dx: 5, dy: 5, rim: lit } }, { n: { to: [598, 206], len: 1.6, bend: 1, grip: -110, maxBend: 100 }, f: { to: [790, 440], len: 1.4, bend: -1, mace: true, grip: 118, maxBend: 100 } }); R.shadow(606); V.calm(C, () => R.draw()); V.body(C, V.PL([[742, 176], [760, 148], [800, 124], [826, 116], [830, 136], [792, 164], [752, 190]]), { col: '#2a241f', dark: '#120d0a', lite: '#2a241f', w: 0.1, r: 4 }); V.still(C, () => R.draw()); V.top(C, R, 'n');
  const e = R.el_n, w = R.wr_n, at = (t, o) => { const l = Math.hypot(w[0] - e[0], w[1] - e[1]), u = [(w[0] - e[0]) / l, (w[1] - e[1]) / l]; return [e[0] + (w[0] - e[0]) * t + u[1] * o, e[1] + (w[1] - e[1]) * t - u[0] * o]; }, out = Math.atan2(at(0.5, 1)[1] - at(0.5, 0)[1], at(0.5, 1)[0] - at(0.5, 0)[0]) * 57.3;
  F9.tornScourge(C, [414, 116], 20, [[at(0.86, -14), -114], [at(0.6, -16), -104], [at(0.34, -18), -94], [at(0.06, -18), -82]], [[R.P('torso', [R.h.J.pelvis.pivot[0] - 4, R.h.J.pelvis.pivot[1] - 236]), -100], [R.P('torso', [R.h.J.pelvis.pivot[0] - 34, R.h.J.pelvis.pivot[1] - 222]), -72]], { lit });
  return C.svg();
};
