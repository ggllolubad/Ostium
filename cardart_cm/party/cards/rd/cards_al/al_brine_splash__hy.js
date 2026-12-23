'use strict';
// Brine Splash (repair 2026-12-21). A grey shore. He has filled a wooden bucket from the sea and, turning from the hips with both hands on it,
// slings the lot -> the brine leaves the rim in a wide fan, torn into sheets with gaps between, and breaks over all three foes.
// Salt crusted white on the bucket's staves. (Water to the target and its neighbours.)
// Drawn left to right; he is near us at the right, facing left. Layers: sea, sand -> the two neighbours -> big foe -> sheet -> him, bucket, fists.
const K = require('../r2kit'), F9 = require('../parts_fix9'), A = require('../parts_al'), M4 = require('../parts_al4'), A5 = require('../parts_al5'), PV = require('../parts_pv'), A3 = require('../parts_al3'), Y = require('../parts_aly'), F6 = require('../parts_fxf'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_brine_splash', { land: [420, 240] }), L = [560, 60], lit = '#dceae4', r = PV.rng11(6), WC = { body: '#8cc0cc', lite: '#f2fdfd', deep: '#204a58' };
  PV.shore(C, { seed: 14, sky: ['#33464e', '#a8bcb8'], sea: ['#4e7c84', '#1e3a40'] });
  // the bucket: bottom at bp, mouth toward the foes
  const bp = [716, 330], BK = part => Y.staveBucket(C, bp, 194, 146, 50, 70, part), G = Y.staveBucket({ ...C, raw() {}, def() {}, id_: () => 'x' }, bp, 194, 146, 50, 70), m = (u, v = 0) => G.mouth(u, v), at = G.at;
  A5.foeTall(C, [84, 578], 466, { k: 0.62, bend: [6, 2, 0, -8, -14], face: 1, head: -8, L, lit, eyes: 'wide', seed: 4, glow: 0.24, pre: q => { A5.foeArm(C, q, q.at(23.3, -0.75), [22, 330], [14, 410], 0.62, { flip: true }); A5.foeArm(C, q, q.at(23.3, 0.75), [158, 312], [168, 222], 0.62, {}); } });
  // the fan: torn sheets that leave the rim side by side and draw apart as they fly, gaps between them, each fraying to strings and drops: [rim from, rim to (u), degrees above the level of its lower and upper edge, speed, length, strings]
  const fan = (list, sd) => { const q = PV.rng11(sd); for (const [u0, u1, e0, e1, v, len, n] of list) { const E = (u, el) => { const a = el / 57.3, s = m(u, 0.1); return [0, 0.25, 0.5, 0.75, 1].map(k => { const t = k * len; return [s[0] - Math.cos(a) * v * t, s[1] - Math.sin(a) * v * t + 330 * t * t]; }); }; F6.clearWater(C, E(u1, e1), E(u0, e0), { seed: sd + Math.round(u1 * 90), n, veil: 0.75, w: 5.6, reach: [0.42, 1.04], tint: '#7cbccc', dark: '#24505e', u0max: 0.2 }); const T = E((u0 + u1) / 2, (e0 + e1) / 2), D = []; for (let i = 0; i < n * 0.5; i++) { const c = PV.curve(T, 20), k = 10 + Math.floor(q() * 10), p = c[k], z = c[Math.max(0, k - 2)]; D.push([p[0] + (q() - 0.5) * 52, p[1] + (q() - 0.5) * 52, 1.6 + q() * q() * 5, Math.atan2(p[1] - z[1], p[0] - z[0]) * 57.3, 2.8]); } Y.globs(C, D.filter(e => ![[466, 128, 62], [276, 90, 74], [84, 150, 62]].some(z => Math.hypot(z[0] - e[0], z[1] - e[1]) < z[2])), { ...WC, seed: sd }); } };
  // the highest two: behind the other foes, over to the farthest
  fan([[0.72, 0.97, 24, 32, 560, 0.97, 26], [0.5, 0.64, 16, 21, 570, 0.94, 14]], 3);
  A5.foeTall(C, [466, 556], 462, { k: 0.6, bend: [0, 0, 2, 6, 8], face: 1, head: 6, L, lit, eyes: 'wide', seed: 9, glow: 0.24, pre: q => { A5.foeArm(C, q, q.at(23.3, -0.75), [404, 322], [396, 406], 0.6, { flip: true }); A5.foeArm(C, q, q.at(23.3, 0.75), [534, 320], [540, 406], 0.6, {}); } });
  A5.foeTall(C, [276, 622], 590, { k: 0.82, bend: [6, 6, 0, -22, -40], face: 1, head: -12, L, lit, eyes: 'wide', seed: 17, glow: 0.26, pre: q => { A5.foeArm(C, q, q.at(23.4, -0.76), [174, 296], [142, 380], 0.82, { flip: true }); A5.foeArm(C, q, q.at(23.4, 0.76), [384, 226], [392, 108], 0.82, {}); } });
  // him: feet wide, hips round, both arms flung after the bucket: one glove under its bottom, one over the staves
  const o = { at: [890, 404], scale: 0.98, fore: [1, 1.3], mirror: true, hide: ['apron'] }, R = M4.man(C, { torso: 22, head: -4, thigh_f: -44, shin_f: 26, thigh_n: 26, shin_n: 14 }, o, { n: { to: at(0.36, 0.72), hand: 'clasp', span: 1.6 }, f: { to: [at(0.12, -1)[0], at(0.12, -1)[1] + 9], hand: 'offer', turn: -34, front: true } });
  for (const q of ['foot_n', 'foot_f']) { const e = R.J(q); C.raw(`<ellipse cx="${f(e[0] - 10)}" cy="${f(Math.min(604, e[1] + 14))}" rx="58" ry="9" fill="#000" opacity="0.5" filter="url(#soft)"/>`); }
  R.put(); BK('all');
  // out of the dark mouth: what still stands in it
  { const id = 'bm' + C.id_(); C.def(`<clipPath id="${id}"><path d="${A5.PL(G.ring(0.94))}"/></clipPath>`); C.raw(`<g clip-path="url(#${id})"><path d="${smooth([m(0.95, 1.4), m(0.9, 0.2), m(0.6, -0.5), m(-0.2, -0.7), m(-1.1, -0.5), m(-1.2, 1.4)], true, 0.7)}" fill="#5c96a4"/><path d="M${m(0.7, -0.05).map(f)}Q${m(0.2, -0.6).map(f)} ${m(-0.8, -0.4).map(f)}" stroke="#f2fdfd" stroke-width="4" fill="none" opacity="0.8"/></g>`); }
  // runs on the cloth, under the sheets
  Y.wetRuns(C, [[236, 330, 90, 5], [262, 340, 150, 6], [290, 344, 100, 5], [316, 340, 170, 6], [338, 350, 80, 5], [446, 390, 84, 5], [470, 400, 120, 6], [494, 396, 66, 5], [104, 300, 84, 5], [126, 306, 120, 5], [142, 300, 60, 4]], { col: '#8fbcc6', lite: '#f2fdfd', deep: '#204a58', seed: 5 });
  // the rest of the fan: over the near one's breast to the big one, and down over both robes
  fan([[0.28, 0.5, 13, 22, 440, 0.76, 34], [0.1, 0.22, 3, 8, 455, 0.72, 16], [-0.14, 0.05, -7, 0, 330, 0.68, 24], [-0.32, -0.2, -15, -10, 430, 0.76, 14], [-0.56, -0.38, -28, -19, 260, 0.58, 22], [-0.74, -0.64, -38, -33, 330, 0.62, 11], [-0.97, -0.82, -58, -46, 190, 0.52, 14]], 8);
  // where it strikes: drops thrown back off the cloth
  for (const [x, y, k, sd] of [[276, 344, 1.15, 3], [474, 384, 0.8, 7], [124, 300, 0.9, 11]]) { PV.halo(C, [x, y], 46 * k, 0.35, '#dff4f8'); const q = PV.rng11(sd), D = []; for (let i = 0; i < 26; i++) { const a = 100 + q() * 250, l = (14 + Math.pow(q(), 0.8) * 84) * k; D.push([x + Math.cos(a / 57.3) * l, y + Math.sin(a / 57.3) * l * 0.85, 1.6 + q() * q() * 5.4 * k, a, 2.6]); } Y.globs(C, D, { ...WC, seed: sd }); }
  A.gobs(C, [[596, 392, 6, 1.4, 1.6], [606, 424, 4.4, 1.5, 1.6], [590, 452, 5, 1.7, 1.5]], WC);
  R.put({ arms: true });
  return C.svg();
};
