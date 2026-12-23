'use strict';
// Scourge (fourth staging, director 2026-12-23). A guard yard at dusk, curtain wall and cobbles. The foe has swung a five-tailed scourge at him from in front -> he has met it with his raised forearm: the thongs are caught fast on the iron thorns there
// -> the foe has both fists on the handle, leans back with all its weight and hauls; the thongs are tight as wire, and he does not move. The thorns are the subject; one drop where a knot got through. Mace low in the other hand.
// Anchor: his thorned forearm. Layers: yard -> foe -> him -> forearm, thorns -> thongs, handle -> the foe's fists.
const K = require('../r2kit'), LM = require('../parts_lvm'), V = require('../parts_lvb'), F9 = require('../parts_fix9'), W = require('../parts_bw'), Y = require('../parts_x2'), D8 = require('../parts_du8'), A = require('../parts_al'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('bw_k_scourge', { land: [560, 230] }), lit = '#ffe6b8', L = [520, 90]; V.yard(C);
  C.raw('<ellipse cx="214" cy="606" rx="120" ry="12" fill="#000" opacity="0.6" filter="url(#soft)"/>');
  const M = Y.foe(C, [[262, 690], [244, 540], [204, 400], [166, 300], [150, 250]], 0.84, 1, { L, lit, eyes: 'wide', seed: 6, head: -12, rimW: 4, glow: 0.12, alw: 3.6 });
  const R = W.him(C, { torso: -4, head: -2 }, { at: [832, 356], scale: 0.93, mirror: true, feet: { n: [910, 558], f: [742, 560] }, lit: { dx: 5, dy: 5, rim: lit } }, { n: { to: [598, 206], len: 1.6, bend: 1, grip: -110, maxBend: 100 }, f: { to: [790, 440], len: 1.4, bend: -1, mace: true, grip: 118, maxBend: 100 } }); R.shadow(606); V.calm(C, () => R.draw()); V.still(C, () => R.draw()); V.top(C, R, 'n'); LM.neckMail(C, [[736, 184], [748, 158], [784, 132], [826, 112], [838, 134], [800, 164], [756, 196]]); V.still(C, () => R.only(['head'])); LM.solid(C, () => R.top('n'));
  const e = R.el_n, w = R.wr_n, at = (t, o) => { const l = Math.hypot(w[0] - e[0], w[1] - e[1]), u = [(w[0] - e[0]) / l, (w[1] - e[1]) / l]; return [e[0] + (w[0] - e[0]) * t + u[1] * o, e[1] + (w[1] - e[1]) * t - u[0] * o]; }, out = Math.atan2(at(0.5, 1)[1] - at(0.5, 0)[1], at(0.5, 1)[0] - at(0.5, 0)[0]) * 57.3;
  const b = [212, 384], h = [404, 322], g1 = [308, 353], g2 = [257, 369]; M.arm([176, 332], [186, 432], g2, null);
  const H = V.heldScourge(C, b, h, [[at(0.86, -14), -114], [at(0.6, -16), -104], [at(0.34, -18), -94], [at(0.06, -18), -82]], [[R.P('torso', [R.h.J.pelvis.pivot[0] - 4, R.h.J.pelvis.pivot[1] - 236]), -100], [R.P('torso', [R.h.J.pelvis.pivot[0] - 34, R.h.J.pelvis.pivot[1] - 222]), -72]], { lit, sag: [-4, 10, 26, 44] });
  M.arm([212, 330], [250, 436], g1, null); A.tube(C, [H.at(0.1), H.at(0.4), H.at(0.75)], 16, 17, { col: '#7a5232', dark: '#1e1008', lite: '#f0c890', w: 4.6 }); M.grip(g2, H.deg); M.grip(g1, H.deg);
  return C.svg();
};
