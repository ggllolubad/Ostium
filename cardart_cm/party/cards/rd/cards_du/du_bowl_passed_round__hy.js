'use strict';
// Leechcraft (batch du-b1, 2026-12-22). A sick-room, the day in its window. He sits at the sill and has laid his own bared forearm along it, sleeve rolled -> three black leeches hang on the skin, well apart, thin at the head and curling at the tail -> a fourth climbs over the rim of the bowl beside his hand, a thread of blood down its white side.
// Anchor: the arm and its leeches. Layers: room, window -> him -> sill -> bowl -> arm, hand -> leeches.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), A2 = require('../parts_al2'), E6 = require('../parts_el6'), X = require('../parts_x1'), T = require('../parts_du3'), { hy, smooth } = K;
module.exports = () => {
  const C = hy.card('du_bowl_passed_round', { land: [560, 440] }); T.sickRoom(C);
  const o = { at: [186, 560], scale: 1.5, hide: ['rapier', 'dagger', 'forearm_n', 'hand_n'] }, R = U.fit(C, 'duelist', { torso: 8, head: 10, cape: 4 }, o, { n: [430, 440], f: [60, 560], feet: { n: [240, 960], f: [120, 960] } }); K.lit(C, () => R.draw(), { dx: 8, dy: 4, rim: '#f4f0d4' });
  const el = R.J('forearm_n'); T.sill(C, 436, 556);
  C.raw('<ellipse cx="900" cy="540" rx="190" ry="20" fill="#000" opacity="0.5" filter="url(#soft)"/><ellipse cx="520" cy="520" rx="270" ry="18" fill="#000" opacity="0.5" filter="url(#soft)"/>');
  T.bowl(C, [908, 424], 142, 92, 0); T.leech(C, [[822, 436], [796, 420], [772, 428], [758, 456], [764, 486], [784, 498]], 17); T.drip(C, [826, 462], 44, 5, 4);
  const e = [el[0] + 4, el[1] + 10], w = [628, 474], H = E6.hand6(C, w, 6, 0.8, { course: 'fire', sk: '#a87c60', light: 0, side: 1, fg: { thumb: { d: -34, b: [14] }, index: { d: -4, b: [10, 14] }, middle: { d: 2, b: [12, 16] }, ring: { d: 8, b: [14, 16] }, little: { d: 16, b: [14, 16] } } });
  const B = A2.bareArm(C, e, w, 47, 29, { skin: '#a87c60' }); if (H && H.draw) H.draw();
  R.top(['upperarm_n']); const la = Math.hypot(w[0] - e[0], w[1] - e[1]), ua = [(w[0] - e[0]) / la, (w[1] - e[1]) / la], at = (t, q) => [e[0] + ua[0] * la * t - ua[1] * 49 * q, e[1] + ua[1] * la * t + ua[0] * 49 * q]; for (const [t0, t1, k, c] of [[0.06, 0.2, 1.24, '#e8dcc0'], [-0.12, 0.13, 1.36, '#54443a']]) { const z = [[t0, -k * 0.94], [t1 - 0.02, -k * 0.94], [t1 + 0.03, 0], [t1 - 0.02, k * 0.94], [t0, k * 0.94], [t0 - 0.06, 0]].map(v => at(...v)); X.body(C, smooth(z, true, 0.7), { col: c, dark: '#1c1410', lite: '#fff0d0', w: 5, r: 9 }); const m = [[(t0 + t1) / 2 + 0.03, -k * 0.8], [(t0 + t1) / 2 + 0.07, 0], [(t0 + t1) / 2 + 0.02, k * 0.8]].map(v => at(...v)); X.line(C, m, 3.4, '#1c1410', 0.6); }
  for (const [t, l, w1, c, m] of [[0.2, 62, 14, 1, 0], [0.58, 80, 15, -1, 0.1], [0.88, 58, 13, 1, 0]]) { const p = B.at(t, -0.62); T.drip(C, [p[0] - 2, p[1] + 2], 46, 5, 3 + l); T.leech(C, c > 0 ? [[p[0], p[1] + 4], [p[0] + 14, p[1] - 20], [p[0] + l * 0.42, p[1] - 26], [p[0] + l * 0.74, p[1] - 6], [p[0] + l * 0.98, p[1] - 4], [p[0] + l * 1.08, p[1] - 26]] : [[p[0], p[1] + 4], [p[0] + 4, p[1] - 28], [p[0] - 8, p[1] - 54], [p[0] - 2, p[1] - 82], [p[0] + 20, p[1] - 98], [p[0] + 42, p[1] - 86]], w1); }
  return C.svg();
};
