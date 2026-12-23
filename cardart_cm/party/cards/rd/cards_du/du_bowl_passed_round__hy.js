'use strict';
// Leechcraft (batch du-b1, 2026-12-22). A sick-room, the day in its window. He sits at the sill and has laid his own bared forearm along it, sleeve rolled -> three fat ringed leeches lie on the skin, each its own way, heads pressed flat, thin tails trailing -> a fourth hangs half over the rim of the bowl beside his hand.
// Anchor: the arm and its leeches. Layers: room, window -> him -> sill -> bowl -> arm, hand -> leeches.
const K = require('../r2kit'), F8 = require('../parts_fix8'), F5 = require('../parts_fix5'), F7 = require('../parts_fix7'), D9 = require('../parts_du9'), PV = require('../parts_pv'), U = require('../parts_du2'), A2 = require('../parts_al2'), E6 = require('../parts_el6'), X = require('../parts_x1'), T = require('../parts_du3'), { hy, smooth, f } = K;
module.exports = () => {
  const C = hy.card('du_bowl_passed_round', { land: [560, 440] }); T.sickRoom(C);
  const ps = { torso: 6, head: 10, cape: 4 }, o = { at: [84, 762], scale: 2.4, hide: ['rapier', 'dagger', 'upperarm_n', 'forearm_n', 'hand_n'] }, R = U.fit(C, 'duelist', ps, o, { n: [430, 520], f: [-60, 700], feet: { n: [200, 1400], f: [60, 1400] } }); K.lit(C, () => R.draw(), { dx: 8, dy: 4, rim: '#f4f0d4' });
  const el = [316, 462]; T.sill(C, 436, 556);
  C.raw('<ellipse cx="980" cy="540" rx="170" ry="20" fill="#000" opacity="0.5" filter="url(#soft)"/><ellipse cx="520" cy="520" rx="270" ry="18" fill="#000" opacity="0.5" filter="url(#soft)"/>');
  const bc = [992, 418]; T.bowl(C, bc, 122, 100, 0);
  const e = [el[0] + 4, el[1] + 10], w = [676, 482], H = E6.hand6(C, w, 4, 0.86, { course: 'fire', sk: '#bc8c6c', light: 0, side: 1, fg: { thumb: { d: -34, b: [14] }, index: { d: -4, b: [10, 14] }, middle: { d: 2, b: [12, 16] }, ring: { d: 8, b: [14, 16] }, little: { d: 16, b: [14, 16] } } });
  const B = F7.wristArm(C, e, w, 60, 35, { skin: '#bc8c6c', lite: '#f0ccaa' }, () => H.draw());
  const la = Math.hypot(w[0] - e[0], w[1] - e[1]), ua = [(w[0] - e[0]) / la, (w[1] - e[1]) / la], at = (t, q) => [e[0] + ua[0] * la * t - ua[1] * 58 * q, e[1] + ua[1] * la * t + ua[0] * 58 * q], sh = R.J('upperarm_n');
  // his own sleeve, shoulder to elbow and round it on the sill, rolled back over the forearm: the shirt's pale turn first, then the coat's
  const ring = (t0, t1, k, c) => { X.body(C, smooth([[t0, -k * 0.94], [t1 - 0.02, -k * 0.94], [t1 + 0.025, 0], [t1 - 0.02, k * 0.94], [t0, k * 0.94], [t0 + 0.02, 0]].map(v => at(...v)), true, 0.6), { col: c, dark: '#1c1410', lite: '#fff0d0', w: 5, r: 9 }); };
  ring(0.06, 0.175, 1.07, '#e8dcc0'); X.body(C, smooth([at(-0.14, -0.1), at(-0.09, -0.62), at(-0.02, -0.94), at(0.07, -1.02), at(0.07, 0.9), at(-0.06, 0.8)], true, 0.5), { col: '#3f352e', dark: '#15100d', lite: '#a89a84', w: 5, r: 9 }); for (const v of [[[-0.02, -0.86], [-0.045, -0.5], [-0.03, -0.2]], [[0.02, -0.9], [0.005, -0.6], [0.012, -0.36]]]) X.line(C, v.map(z => at(...z)), 2.6, '#15100d', 0.8); { const RS = U.fit(C, 'duelist', ps, { ...o, hide: ['rapier', 'dagger', 'hand_n'] }, { n: [el[0] + 176, el[1] + 8] }), q = RS.J('forearm_n'), id = 'lc' + C.id_(); C.def(`<clipPath id="${id}"><path d="M0,0H${q[0] + 44}V${f(at(0.06, 0.96)[1])}L${q[0] + 14},${f(at(0.06, 1.35)[1])}V612H0Z"/></clipPath>`); K.lit(C, () => { C.raw(`<g clip-path="url(#${id})">`); RS.top(['upperarm_n', 'forearm_n']); C.raw('</g>'); }, { dx: 0, dy: 0 }); U.LOG('leech elbow ' + q.map(Math.round) + ' sh ' + RS.J('upperarm_n').map(Math.round)); } ring(0.035, 0.125, 1.2, '#4a3f38');
  const P = q => q.map(z => B.at(...z)); T.drip(C, B.at(0.25, -0.2), 40, 4, 5); T.drip(C, B.at(0.65, 0.7), 32, 4, 9); T.drip(C, B.at(1.25, 0.1), 34, 4, 12);
  T.ringLeech(C, P([[0.23, -0.35], [0.31, -0.3], [0.39, 0.0], [0.46, 0.12], [0.53, 0.0], [0.56, -0.22]]), 21, { seed: 3 });
  T.ringLeech(C, P([[0.65, 0.66], [0.67, 0.34], [0.73, -0.06], [0.76, -0.46], [0.73, -0.82], [0.75, -1.1]]), 20, { seed: 5 });
  T.ringLeech(C, P([[1.24, -0.2], [1.18, 0.0], [1.11, 0.12], [1.03, -0.12], [0.96, -0.42], [0.91, -0.3]]), 20, { seed: 8 });
  T.ringLeech(C, [[bc[0] - 66, bc[1] + 2], [bc[0] - 90, bc[1] + 8], [bc[0] - 104, bc[1] + 30], [bc[0] - 88, bc[1] + 58], [bc[0] - 82, bc[1] + 82], [bc[0] - 62, bc[1] + 100]], 19, { seed: 6, blood: 0 });
  return C.svg();
};
