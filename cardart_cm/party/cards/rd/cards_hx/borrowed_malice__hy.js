'use strict';
// Borrowed Malice (hx-b1 2026-12-22). A hut on the bog, peat-light. She has sunk her hand to the wrist in the foe's breast; the arm is black to the elbow -> dark veins run in to the place from all over its breast, and out along her arm toward her shoulder ->
// the foe arches back off its heels, emptied, both arms fallen. Anchor: the wrist in the breast. Layers: hut -> foe -> wound -> her -> veins -> black arm -> its lip of cloth.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), U = require('../parts_du2'), X = require('../parts_x1'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('borrowed_malice', { land: [470, 340] }), L = [560, 520], lit = '#ffb878'; X.bogHut(C);
  const M = PV.cloak(C, { spine: [[330, 720], [346, 610], [350, 490], [322, 384], [282, 306]], k: 1.12, face: 1, head: -12, L, lit, eyes: 'wide', seed: 5, glow: 0.16 }), S = (a, b, c, h) => PV.sleeve(C, a, b, c, 1.05, { col: M.col, rim: M.rim, op: 0.9, hand: h, drop: 0, lw: 3 }); S([262, 410], [168, 490], [112, 590], 'open');
  const h = [420, 424], o = { at: [776, 580], scale: 1.46, mirror: true, hide: ['pin', 'poppet'] }, R = U.fit(C, 'hexweaver', { torso: 12, head: -2 }, o, { n: h, f: [640, 590] }); K.lit(C, () => R.draw(), { dx: -6, dy: -3, rim: '#ffc080' });
  // the hole in the cloth, her blackened hand going in to the wrist, its near lip over her fingers
  PV.halo(C, [410, 420], 150, 0.35, '#8a5cd0'); C.raw(`<path d="${smooth([[362, 372], [404, 356], [440, 380], [452, 424], [436, 466], [396, 478], [362, 452], [350, 410]], true)}" fill="#030106" stroke="#7a50b8" stroke-width="3"/>`);
  const el = R.J('forearm_n'), sh = R.J('upperarm_n'), P = (t, o2 = 0) => { const p = U.L2(el, h, t), l = Math.hypot(h[0] - el[0], h[1] - el[1]); return [p[0] - (h[1] - el[1]) / l * o2, p[1] + (h[0] - el[0]) / l * o2]; }; U.LOG('malice el ' + el.map(Math.round) + ' sh ' + sh.map(Math.round));
  C.def(`<clipPath id="fb"><path d="${smooth(M.outline, true, 0.7)}"/></clipPath>`); C.raw('<g clip-path="url(#fb)">'); for (const [a, l, q, w] of [[150, 150, 3, 9], [196, 190, 5, 10], [232, 130, 7, 8], [104, 190, 9, 9], [76, 150, 11, 7], [128, 200, 13, 8]]) A.veinTree(C, [404 + Math.cos(a * U.D2) * 40, 418 + Math.sin(a * U.D2) * 48], a, l, w, { seed: q, cols: ['#5a34a0', '#b48cf0'], op: 0.8 }); C.raw('</g>');
  X.blackArm(C, () => R.top(['forearm_n', 'hand_n'])); X.line(C, [P(0.94, 28), P(0.5, 34), P(0.06, 36)], 3, '#b490ec', 0.75); X.line(C, [P(0.9, -24), P(0.5, -30), P(0.1, -34)], 2.4, '#e8a060', 0.5);
  // and up past the elbow: black branching under the green sleeve, to her shoulder
  for (const [t, o, a, l, q] of [[0.02, -14, -24, 150, 4], [0.02, 6, -8, 170, 8], [0.04, 24, 14, 120, 12]]) { const p = P(t, o); A.veinTree(C, p, a, l, 11, { seed: q, cols: ['#050208', '#7a50b8'], op: 0.95 }); }
  for (const [x, y, d, l, q] of [[420, 366, -70, 120, 3], [446, 384, -46, 150, 6], [440, 470, -20, 90, 9]]) { const u = [Math.cos(d * U.D2), Math.sin(d * U.D2)], n = [-u[1], u[0]]; C.raw(`<path d="${A.ribD([[x, y], [x + u[0] * l * 0.35 + n[0] * 12, y + u[1] * l * 0.35 + n[1] * 12], [x + u[0] * l * 0.7 - n[0] * 10, y + u[1] * l * 0.7 - n[1] * 10], [x + u[0] * l, y + u[1] * l]], [6, 11, 7, 1], 24, 0.4, q)}" fill="#0a0612" opacity="0.85" filter="url(#soft)"/>`); }
  C.raw(`<path d="${smooth([[352, 366], [404, 350], [430, 372], [420, 420], [424, 462], [396, 482], [356, 458], [346, 410]], true)}" fill="none"/><path d="${smooth([[430, 366], [452, 396], [456, 436], [436, 474], [412, 482], [428, 452], [434, 416], [422, 380]], true)}" fill="#0c0807" stroke="#a87c58" stroke-width="2.4"/>`);
  return C.svg();
};
