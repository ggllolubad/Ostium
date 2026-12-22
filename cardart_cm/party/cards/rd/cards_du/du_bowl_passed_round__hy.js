'use strict';
// Leechcraft (batch du-b1, 2026-12-22). A sick-room, the day in its window. He sits at the sill and has laid his own bared forearm along it, sleeve rolled -> two fat black leeches lie flat along the skin, well apart, a bead of blood at each head -> a third clings to the white side of the bowl beside his hand.
// Anchor: the arm and its leeches. Layers: room, window -> him -> sill -> bowl -> arm, hand -> leeches.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), A2 = require('../parts_al2'), E6 = require('../parts_el6'), X = require('../parts_x1'), T = require('../parts_du3'), { hy, smooth } = K;
module.exports = () => {
  const C = hy.card('du_bowl_passed_round', { land: [560, 440] }); T.sickRoom(C);
  const o = { at: [186, 560], scale: 1.5, hide: ['rapier', 'dagger', 'forearm_n', 'hand_n'] }, R = U.fit(C, 'duelist', { torso: 8, head: 10, cape: 4 }, o, { n: [430, 440], f: [60, 560], feet: { n: [240, 960], f: [120, 960] } }); K.lit(C, () => R.draw(), { dx: 8, dy: 4, rim: '#f4f0d4' });
  const el = R.J('forearm_n'); T.sill(C, 436, 556);
  C.raw('<ellipse cx="900" cy="540" rx="190" ry="20" fill="#000" opacity="0.5" filter="url(#soft)"/><ellipse cx="520" cy="520" rx="270" ry="18" fill="#000" opacity="0.5" filter="url(#soft)"/>');
  T.bowl(C, [908, 424], 142, 92, 0); T.flatLeech(C, [842, 450], [950, 486], 19, { bow: 0.09 }); T.drip(C, [844, 456], 34, 4, 4);
  const e = [el[0] + 4, el[1] + 10], w = [628, 474], H = E6.hand6(C, w, 6, 0.8, { course: 'fire', sk: '#a87c60', light: 0, side: 1, fg: { thumb: { d: -34, b: [14] }, index: { d: -4, b: [10, 14] }, middle: { d: 2, b: [12, 16] }, ring: { d: 8, b: [14, 16] }, little: { d: 16, b: [14, 16] } } });
  const B = A2.bareArm(C, e, w, 47, 29, { skin: '#a87c60' }); if (H && H.draw) H.draw();
  R.top(['upperarm_n']); const la = Math.hypot(w[0] - e[0], w[1] - e[1]), ua = [(w[0] - e[0]) / la, (w[1] - e[1]) / la], at = (t, q) => [e[0] + ua[0] * la * t - ua[1] * 49 * q, e[1] + ua[1] * la * t + ua[0] * 49 * q]; T.sleeveTo(C, R.J('upperarm_n'), el, at(0.12, 0)); for (const [t0, t1, k, c] of [[0.06, 0.2, 1.24, '#e8dcc0'], [0.0, 0.15, 1.3, '#54443a']]) { const z = [[t0, -k * 0.94], [t1 - 0.02, -k * 0.94], [t1 + 0.03, 0], [t1 - 0.02, k * 0.94], [t0, k * 0.94], [t0 - 0.06, 0]].map(v => at(...v)); X.body(C, smooth(z, true, 0.7), { col: c, dark: '#1c1410', lite: '#fff0d0', w: 5, r: 9 }); const m = [[(t0 + t1) / 2 + 0.03, -k * 0.8], [(t0 + t1) / 2 + 0.07, 0], [(t0 + t1) / 2 + 0.02, k * 0.8]].map(v => at(...v)); X.line(C, m, 3.4, '#1c1410', 0.6); }
  for (const [t0, o0, t1, o1, w1, b] of [[0.25, -0.4, 0.55, 0.12, 19, 0.07], [0.69, 0.3, 0.98, -0.3, 17, -0.07]]) { const p = B.at(t0, o0); T.drip(C, [p[0] - 1, p[1] + 4], 30, 3.6, 3 + t0 * 20); T.flatLeech(C, p, B.at(t1, o1), w1, { bow: b }); }
  return C.svg();
};
