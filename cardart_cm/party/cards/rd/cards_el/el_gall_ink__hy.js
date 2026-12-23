'use strict';
// Gall Ink (repair 2026-12-22). A tanner's shed: leaning out over the rail of the plank gallery he upends a big stone bottle -> black-green ink falls straight down out of it -> on to the iron breastplate of the foe below, who has
// thrown its head back -> it eats through the iron: holes with raw green edges run into each other, the plate sags and drips.
// Anchor: the bottle's mouth straight over the plate. Layers: shed, gallery -> him -> bottle, rail -> foe -> plate, clipped holes -> ink.
const Z = require('../parts_el21'), K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), W = require('../parts_bw'), X = require('../parts_el14'), { hy, f, smooth } = K;
const N22 = require('../parts_el22');
module.exports = (course = 'toxin') => {
  const C = hy.card('el_gall_ink', { land: [500, 400], course }), c = E4.tannery(C, { y1: 306, x1: 640 }), r = PV.rng11(5); c.gallery();
  const mo = [556, 176], a = -58, at = d => [mo[0] + Math.cos(a * Math.PI / 180) * d, mo[1] + Math.sin(a * Math.PI / 180) * d], sc = 0.5, ft = [772, 304];
  // both hands carry the bottle: the far one under its foot, the near one under its belly, fingers over the front
  const nn = [-Math.sin(a * Math.PI / 180), Math.cos(a * Math.PI / 180)], G1 = (d, o) => [at(d)[0] + nn[0] * o, at(d)[1] + nn[1] * o];
  const wN = G1(52, 27), wF = G1(112, 34);
  const R = M.mage(C, { torso: 34, head: -8 }, { at: [ft[0], ft[1] - 288 * sc], scale: sc, mirror: true, course, bag: false, legs: { n: { a: [ft[0] - 36, ft[1] - 28 * sc] }, f: { a: [ft[0] + 54, ft[1] - 28 * sc] } } }, { n: { to: wN, open: true, bend: 1, len: 1.3, hand: 27, spread: 0.45, curl: 0.35, wrist: -30 }, f: { to: wF, open: true, bend: 1, len: 1.2, hand: 26 } }); R.shadow(ft[0], ft[1], 120);
  E4.stoneBottle(C, mo, a, 134); R.top('f', null, true); R.draw({ far: false, near: false }); R.eye(); R.top('n', null, true); R.veins('n', course, 1, 0.42, 0.9); c.rail();
  // the foe below, his size and proportions; head thrown back, both hands flung up and out
  const F = PV.cloak(C, { spine: [[566, 860], [556, 690], [534, 540], [492, 424], [452, 358]], w: [112, 110, 114, 116, 46], k: 1.08, face: 1, head: -30, L: [620, 200], lit: '#d8d8a0', eyes: 'wide', seed: 6, glow: 0.24, near: { sh: [430, 446], el: [300, 520], wr: [214, 452], hand: 'open' }, far: { sh: [612, 460], el: [752, 520], wr: [800, 428], hand: 'open' } }), av = F.eyesAt.map(e => [...e, 50]);
  // the plate, what has gone of it cut out
  const bp = [560, 536], hit = [566, 440]; N22.plate22(C, [534, 432], -8, 1.02);
  const hole = (x, y, w, h, sd) => { const q = PV.rng11(sd), n = 15, o = Array.from({ length: n }, (_, i) => { const t = i / n * 6.2832, k = 0.72 + q() * 0.5; return [x + Math.cos(t) * w * k, y + Math.sin(t) * h * k]; }), d = smooth(o, true, 0.85); C.raw(`<path d="${d}" fill="#0a0806" stroke="#1c340a" stroke-width="15"/><path d="${d}" fill="#0a0806" stroke="#7fb42a" stroke-width="8"/><path d="${d}" fill="#0a0806" stroke="#e4ff9c" stroke-width="2.4"/>`); for (let i = 0; i < n; i++) if (Math.sin(i / n * 6.28) > 0.3 && q() < 0.75) M.rivulet(C, [o[i], [o[i][0] + 1, o[i][1] + 12 + q() * 26], [o[i][0] - 1, o[i][1] + 24 + q() * 60]], 6 + q() * 5, r, { col: '#6a9a22', dp: '#14200a', lt: '#f2ffb4', lw: 2 }); return o; };
  M.light(C, 'toxin', hit, 170, 0.8); N22.eaten22(C, [[546, 452], [560, 442], [580, 440], [598, 450], [606, 468], [604, 490], [592, 498], [580, 514], [566, 506], [554, 490], [544, 474]], [[549, 484, 34, 4], [567, 506, 70, 6.5], [583, 510, 26, 4.4], [598, 492, 46, 5]], { seed: 5 }); void hole;
  // the ink: thin at the lip, a sheet that widens and twists as it falls, torn into runs and drops above the plate
  Z.inkFall21(C, [mo[0] - 6, mo[1] + 3], [hit[0], hit[1] - 6], 17, { seed: 5 });
  A.gobs(C, Array.from({ length: 22 }, () => { const g = (-90 + (r() - 0.5) * 190) * Math.PI / 180, l = 26 + r() * 86; return [hit[0] + Math.cos(g) * l, hit[1] + Math.sin(g) * l * 0.6, 2.6 + r() * r() * 9, g, 1.4]; }).filter(p => !av.some(e => Math.hypot(p[0] - e[0], p[1] - e[1]) < 60)), { body: '#4e7a1c', deep: '#0c1606', lite: '#e4ff9c', seed: 4 });
  M.warp(C, () => M.slime(C, [[-40, 2], [-24, -9], [-6, -5], [12, -13], [34, -4], [46, 9], [22, 11], [4, 20], [-18, 9]].map(([x, y]) => [hit[0] + x, hit[1] + y]), { seed: 5, col: '#4e7a1c', dp: '#0c1606', gloss: [[[hit[0] - 26, hit[1] - 2], [hit[0] - 10, hit[1]], [hit[0] + 4, hit[1] - 4]]] }), { freq: '0.03', scale: 9 });
  M.fume(C, [[600, 400], [626, 340], [600, 270], [636, 200]], 18, 44, { op: 0.4, seed: 7 }); M.fume(C, [[500, 460], [470, 420], [486, 380]], 12, 26, { op: 0.3, seed: 9 });
  return C.svg();
};
