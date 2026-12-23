'use strict';
// Brine Splash (repair 2026-12-21). A grey shore. He has filled a wooden bucket from the sea and, turning from the hips with both hands on it,
// slings the lot -> the brine leaves the rim in a wide fan, torn into sheets with gaps between, and breaks over all three foes.
// Salt crusted white on the bucket's staves. (Water to the target and its neighbours.)
// Drawn left to right; he is near us at the right, facing left. Layers: sea, sand -> the two neighbours -> big foe -> sheet -> him, bucket, fists.
const K = require('../r2kit'), F9 = require('../parts_fix9'), A = require('../parts_al'), M4 = require('../parts_al4'), A5 = require('../parts_al5'), PV = require('../parts_pv'), A3 = require('../parts_al3'), Y = require('../parts_aly'), F6 = require('../parts_fxf'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_brine_splash', { land: [420, 240] }), L = [560, 60], lit = '#dceae4', r = PV.rng11(6), WC = { body: '#8cc0cc', lite: '#f2fdfd', deep: '#204a58' }, W = { tint: '#8cc4d2', dark: '#2c5c6c' };
  PV.shore(C, { seed: 14, sky: ['#33464e', '#a8bcb8'], sea: ['#4e7c84', '#1e3a40'] });
  // the bucket: bottom at bp, mouth toward the foes
  const bp = [716, 330], BK = part => Y.staveBucket(C, bp, 194, 146, 50, 70, part), G = Y.staveBucket({ ...C, raw() {}, def() {}, id_: () => 'x' }, bp, 194, 146, 50, 70), m = (u, v = 0) => G.mouth(u, v), at = G.at;
  A5.foeTall(C, [84, 578], 466, { k: 0.62, bend: [6, 2, 0, -8, -14], face: 1, head: -8, L, lit, eyes: 'wide', seed: 4, glow: 0.24, pre: q => { A5.foeArm(C, q, q.at(23.3, -0.75), [22, 330], [14, 410], 0.62, { flip: true }); A5.foeArm(C, q, q.at(23.3, 0.75), [158, 312], [168, 222], 0.62, {}); } });
  // first sheet: high, behind the other two, down on the farthest
  F6.clearWater(C, [m(0.8), [470, 96], [330, 66], [214, 150], [140, 262]], [m(0.3), [480, 178], [350, 150], [240, 238], [160, 330]], { seed: 3, n: 60, veil: 0.55, w: 5, reach: [0.6, 1.02], ...W });
  A5.foeTall(C, [466, 556], 462, { k: 0.6, bend: [0, 0, 2, 6, 8], face: 1, head: 6, L, lit, eyes: 'wide', seed: 9, glow: 0.24, pre: q => { A5.foeArm(C, q, q.at(23.3, -0.75), [404, 322], [396, 406], 0.6, { flip: true }); A5.foeArm(C, q, q.at(23.3, 0.75), [534, 320], [540, 406], 0.6, {}); } });
  A5.foeTall(C, [276, 622], 590, { k: 0.82, bend: [6, 6, 0, -22, -40], face: 1, head: -12, L, lit, eyes: 'wide', seed: 17, glow: 0.26, pre: q => { A5.foeArm(C, q, q.at(23.4, -0.76), [174, 296], [142, 380], 0.82, { flip: true }); A5.foeArm(C, q, q.at(23.4, 0.76), [384, 226], [392, 108], 0.82, {}); } });
  // him: feet wide, hips round, both arms flung after the bucket: one glove under its bottom, one over the staves
  const o = { at: [890, 404], scale: 0.98, fore: [1, 1.3], mirror: true, hide: ['apron'] }, R = M4.man(C, { torso: 22, head: -4, thigh_f: -44, shin_f: 26, thigh_n: 26, shin_n: 14 }, o, { n: { to: [at(0.1, -1)[0], at(0.1, -1)[1] + 6], hand: 'under', turn: 4 }, f: { to: at(0.3, 0.9), hand: 'clasp', span: 1.5, front: true } });
  for (const q of ['foot_n', 'foot_f']) { const e = R.J(q); C.raw(`<ellipse cx="${f(e[0] - 10)}" cy="${f(Math.min(604, e[1] + 14))}" rx="58" ry="9" fill="#000" opacity="0.5" filter="url(#soft)"/>`); }
  R.put(); BK('all');
  // out of the dark mouth: what still stands in it
  { const id = 'bm' + C.id_(); C.def(`<clipPath id="${id}"><path d="${A5.PL(G.ring(0.94))}"/></clipPath>`); C.raw(`<g clip-path="url(#${id})"><path d="${smooth([m(0.9, 1.4), m(0.86, 0.2), m(0.5, -0.5), m(-0.2, -0.7), m(-1.1, -0.5), m(-1.2, 1.4)], true, 0.7)}" fill="#5c96a4"/><path d="M${m(0.7, -0.05).map(f)}Q${m(0.2, -0.6).map(f)} ${m(-0.8, -0.4).map(f)}" stroke="#f2fdfd" stroke-width="4" fill="none" opacity="0.8"/></g>`); }
  // runs on the cloth, under the sheets
  Y.wetRuns(C, [[236, 330, 90, 5], [262, 340, 150, 6], [290, 344, 100, 5], [316, 340, 170, 6], [338, 350, 80, 5], [446, 390, 84, 5], [470, 400, 120, 6], [494, 396, 66, 5], [104, 300, 84, 5], [126, 306, 120, 5], [142, 300, 60, 4]], { col: '#8fbcc6', lite: '#f2fdfd', deep: '#204a58', seed: 5 });
  // second sheet, the heaviest: full on the big one's breast; third: low, on the near one's robe; fourth: under them, past it to the big one's skirt
  F6.clearWater(C, [m(0.55, 0.6), [500, 214], [410, 210], [320, 250], [262, 306]], [m(-0.05, 0.8), [506, 276], [430, 286], [356, 322], [292, 372]], { seed: 6, n: 90, veil: 0.8, w: 6, reach: [0.7, 1.02], ...W });
  F6.clearWater(C, [m(-0.2, 0.8), [534, 324], [494, 344], [462, 382]], [m(-0.62, 0.7), [550, 362], [522, 396], [494, 432]], { seed: 9, n: 44, veil: 0.75, w: 5, reach: [0.7, 1.05], ...W });
  F6.clearWater(C, [m(-0.7, 0.6), [530, 404], [450, 452], [370, 512]], [m(-0.98, 0.2), [566, 432], [500, 500], [430, 574]], { seed: 12, n: 40, veil: 0.45, w: 5, reach: [0.6, 1.0], ...W });
  // where each strikes it bursts: short rays of water and drops thrown back
  for (const [x, y, k, sd, a0] of [[280, 338, 1.25, 3, 120], [478, 404, 0.9, 7, 100], [146, 296, 0.85, 11, 110]]) { const q = PV.rng11(sd), D = []; for (let i = 0; i < 26; i++) { const a = a0 + q() * 260, l = (26 + Math.pow(q(), 0.7) * 74) * k; D.push([x + Math.cos(a / 57.3) * l, y + Math.sin(a / 57.3) * l * 0.85, 1.6 + q() * q() * 5 * k, a, 2.2 + q()]); } for (let i = 0; i < 13; i++) { const a = (a0 + 260 * (i + q() * 0.7) / 13) / 57.3, l = (24 + q() * 34) * k; C.raw(`<path d="${A.ribD([[x, y], [x + Math.cos(a) * l * 0.55, y + Math.sin(a) * l * 0.5], [x + Math.cos(a) * l, y + Math.sin(a) * l * 0.85 + 3]], [4.6 * k, 3 * k, 0.5], 14, 0.2, i)}" fill="${i % 3 ? '#f2fdfd' : '#8cc4d2'}" opacity="0.85"/>`); } Y.globs(C, D, { ...WC, seed: sd }); }
  // drops between the sheets
  { const D = []; for (let i = 0; i < 40; i++) { const t = 0.15 + r() * 0.8, y0 = 120 + r() * 380, x = 580 - t * 440; if ([[466, 128, 62], [276, 90, 70], [92, 150, 60]].some(e => Math.hypot(e[0] - x, e[1] - y0) < e[2])) continue; D.push([x, y0, 1.6 + r() * 3.4, 170 - t * 50 + r() * 20, 2.4]); } Y.globs(C, D, WC); }
  A.gobs(C, [[596, 392, 6, 1.4, 1.6], [606, 424, 4.4, 1.5, 1.6], [590, 452, 5, 1.7, 1.5]], WC);
  R.put({ arms: true });
  return C.svg();
};
