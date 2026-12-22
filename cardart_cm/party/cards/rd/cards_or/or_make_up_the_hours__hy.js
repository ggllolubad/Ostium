'use strict';
// Make Up the Hours (or-b2 redraw, 2026-12-22). An old high library the desert has got into. She kneels in the drifts, head up; three small spent glasses lie broken about her, their sand lost in the rest -> she has taken the lid off a great hour-glass, steadies it by its post, and lets the sand run back into it from her raised fist, a few grains at a time.
// Anchor: the glass. Layers: library -> far dune -> her -> near dune -> glass -> sand -> fists -> small glasses, lid.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), O = require('../parts_or2'), X = require('../parts_x1'), U = require('../parts_du2'), N = require('../parts_or3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_make_up_the_hours', { land: [700, 260] }), lit = '#fff0c4'; N.sandLibrary(C);
  N.dune(C, [[-20, 452], [160, 470], [380, 446], [620, 462], [820, 424], [980, 400], [1140, 380]], 640, { seed: 6 });
  const foot = [682, 570], H = 348, W1 = 92, G0 = N.fr(foot, 2), mouth = G0(0, -H * 0.9), post = G0(-W1 * 0.86, -H * 0.44);
  const o = { at: [470, 520], scale: 1.5 }, R = O.orac(C, 'oracle', { torso: 4, head: -10 }, o, { n: [post[0] - 2, post[1]], f: [mouth[0] - 14, mouth[1] - 66] }); K.lit(C, () => R.draw({ near: false }), { dx: 7, dy: 5, rim: lit });
  N.dune(C, [[-20, 560], [140, 536], [330, 520], [500, 528], [640, 566], [840, 580], [1000, 560], [1140, 540]], 660, { seed: 4 });
  // spent hours lying about, cracked and empty; the lid of the great one
  for (const [x, y, h, a, b] of [[44, 556, 132, 58, 0.5], [312, 586, 112, -64, -0.5], [986, 580, 124, 66, 0.5]]) { N.sandGlass(C, [x, y], h, h * 0.29, { a, up: 0, lo: 0.16, broken: b, thread: false, lx: 1, seed: Math.round(x) }); N.dune(C, [[x - 130, 670], [x - 76, y + 30], [x - 10, y + 13], [x + 60, y + 19], [x + 130, 670]], 672, { seed: Math.round(x), rows: 3 }); }
  C.raw('<ellipse cx="880" cy="556" rx="100" ry="14" fill="#3a240e" opacity="0.5" filter="url(#soft)"/>'); A.lathe(C, [872, 552], [[0, 86], [9, 92], [14, 80], [22, 90], [30, 87]], { col: '#8a5630', dark: '#200f07', lite: '#f8cc98', w: 5, lx: 1, e: 0.24, top: 'flat' });
  const G = N.sandGlass(C, foot, H, W1, { a: 2, up: 0.3, lo: 0.5, top: false, lx: 1 });
  K.lit(C, () => R.topN(), { dx: 7, dy: 5, rim: lit }); N.dune(C, [[520, 670], [590, 600], [690, 590], [780, 594], [860, 670]], 672, { seed: 9, rows: 3 });
  // the grains going back in
  { const h = R.F.J('hand_n'), r = PV.rng11(6), a = [h[0] + 6, h[1] + 20], b = [mouth[0] - 4, mouth[1] + 78], cols = ['#fff0b8', '#ecc468', '#c08c38']; PV.halo(C, [mouth[0], mouth[1] - 6], 60, 0.45, '#ffe8a8'); for (let i = 0; i < 150; i++) { const t = r(), w = 5 + 9 * t, x = a[0] + (b[0] - a[0]) * t + (r() + r() - 1) * w, y = a[1] + (b[1] - a[1]) * t; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.6 + r() * 2.4)}" fill="${cols[i % 3]}" stroke="#5a3a14" stroke-width="0.9"/>`); } }
  K.lit(C, () => R.F.top(['hand_n']), { dx: 5, dy: 4, rim: lit }); N.LOG('hours ' + JSON.stringify([mouth, post, R.J('hand_n'), R.F.J('hand_n')].map(e => e.map(Math.round))));
  return C.svg();
};
