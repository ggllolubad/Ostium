'use strict';
// Fen Water (B+ pass 2026-12-22, second round). A stone causeway over a brown fen at dusk. He stands at the foe's side and holds a slack leather water bag high by its gathered corner -> a thin twisting pour of fen water
// falls from its horn spout through open sky -> it breaks on the crown of the hood in a low splash and runs down as a clear brown skin, the hood's folds showing through it, in streaks of unlike length.
// Layers: fen -> him -> foe -> film -> pour, splash -> weed -> skin -> fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_fen_water', { land: [360, 280] }), lit = '#e8dc9c', L = [660, 200], r = PV.rng11(4); A3.fenRoad(C);
  const F = [704, 48], o = { at: [880, 328], scale: 0.9, mirror: true, hide: ['flask'] }, R = A.fig(C, { torso: 6, head: 6, thigh_n: -6, thigh_f: 12 }, o, { f: F }); PV.log('al_fen_water', `df ${R.df} head ${R.bbox('head').map(Math.round)}`); A2.shadow(C, 880, 586, 130, 13); K.lit(C, () => R.draw(), { dx: -6, dy: 4, rim: lit });
  A2.shadow(C, 388, 592, 160, 15); const M = E3.stand(C, [384, 594], 0.84, { bend: [-20, 6, 4, 6, 12], dy: [0, 16, 40, 64, 74], face: 1, head: -2, L, lit, eyes: 'wide', seed: 5, glow: 0.4, nearTop: true, near: { el: [-116, -130], wr: [-172, -226], hand: 'open', sh: [-50, -196] }, far: { el: [142, -120], wr: [212, -186], hand: 'open', sh: [60, -196] } }), H = (x, y) => M.H(x, y);
  const c = H(-22, -174), WC = { body: '#7e7044', low: '#5c4e28', lite: '#d8cc9c', deep: '#241c0e', r: 5, gloss: 0.42 }, rb = (q, w, sd) => A.ribD(q, w, 40, 0.12, sd), D = A3.drip;
  // the skin of water: a cap on the crown, then streaks, each its own length
  A3.hoodClip(C, M, () => A3.wetMass(C, [rb([H(-80, -110), H(-68, -158), H(-44, -182), H(-10, -172), H(32, -142), H(62, -104)], [10, 20, 25, 24, 18, 6], 7), D(H(-70, -130), 96, 8), D(H(-54, -140), 164, 9), D(H(-36, -140), 62, 6), D(H(-20, -140), 128, 8), D(H(2, -134), 40, 6), D(H(20, -128), 36, 5)], { ...WC, clear: 0.3 }), 0.02);
  A3.wetMass(C, [D(H(-72, 26), 110, 7), D(H(-40, 40), 52, 5), D(H(-8, 48), 150, 7), D(H(36, 40), 74, 6), rb([H(-88, 22), H(-60, 32), H(-20, 46), H(20, 48), H(50, 34)], [3, 6, 6, 6, 3], 4)], { ...WC, clear: 0.3 });
  const S = A3.waterBag(C, F, 0.86), m = S.mouth; R.top(['hand_f']);
  // the pour: narrow, turning on itself, thinnest near the spout
  const e = [c[0] + 6, c[1] + 4], T = t => [m[0] + (e[0] - m[0]) * (1 - Math.pow(1 - t, 2.3)), m[1] + (e[1] - m[1]) * Math.pow(t, 1.3)], tw = (ph, w) => Array.from({ length: 15 }, (_, i) => { const t = i / 14, p = T(t); return [p[0] + Math.sin(t * 9 + ph) * w * t, p[1] + Math.cos(t * 9 + ph) * w * 0.6 * t]; });
  const spk = (x, y, a, l, w, k) => { const u = [Math.cos(a / 57.3), Math.sin(a / 57.3)], p = [c[0] + x, c[1] + y]; return rb([[p[0] - u[0] * 8, p[1] - u[1] * 8], [p[0] + u[0] * l * 0.55, p[1] + u[1] * l * 0.55], [p[0] + u[0] * l, p[1] + u[1] * l + l * 0.2]], [w * 1.7, w * 0.8, 1], k); };
  A3.wetMass(C, [rb(tw(0, 5), [5, 8, 6, 10, 6, 12, 7, 15], 5), rb(tw(2.6, 9), [1, 3, 5, 3, 6, 4, 7, 6], 3), rb([[c[0] - 58, c[1] + 22], [c[0] - 26, c[1] + 5], [c[0] + 8, c[1] + 3], [c[0] + 44, c[1] + 16], [c[0] + 66, c[1] + 34]], [2, 9, 12, 9, 2], 2), ...Array.from({ length: 15 }, (_, i) => { const t = (i + 0.2 + r() * 0.6) / 15, x = -54 + 116 * t, a = 206 + 128 * t; return [x, 16 - 15 * Math.sin(Math.PI * t), a, 8 + Math.pow(r(), 1.6) * 30, 3.4 + r() * 3]; }).map((q, i) => spk(...q, i))], { ...WC, clear: 0.4, tear: 6, freq: 0.07, seed: 6 });
  const dr = []; for (let i = 0; i < 52; i++) { if (i < 26) { const a = -3.3 + r() * 3.5, k = 36 + r() * 80; dr.push([c[0] + Math.cos(a) * k * 1.3, c[1] + 8 + Math.sin(a) * k * 0.55, 1.6 + r() * r() * 5, a, 1.3]); } else if (i < 36) { const p = T(0.3 + r() * 0.6); dr.push([p[0] + (r() - 0.2) * 34, p[1] + 14 + r() * 40, 1.6 + r() * 3, 1.5, 1.6]); } else { const p = H(-110 + r() * 200, 110 + r() * 190); dr.push([p[0], p[1], 1.6 + r() * 3.4, 1.57, 1.7]); } } A.gobs(C, dr, { body: '#8a7c50', lite: '#e8deb4', deep: '#1a150a' });
  A3.weed(C, [H(26, -152), H(-8, -158), H(-30, -110), H(-24, -40), H(-40, 26)], { seed: 4, k: 0.9 });
  return C.svg();
};
