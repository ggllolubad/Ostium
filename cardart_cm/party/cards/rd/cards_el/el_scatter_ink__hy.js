'use strict';
// Scroll (repair 2026-12-21). A library stair: from the landing he whips a long scroll open like a banner, right across the hall over the stair -> the letters tear loose from its under edge and turn into the course as they fall ->
// they strike three foes: one low on the steps, one at the foot, one near us. Each takes it differently: one ducks under its arm, one topples back a step, one bends over its breast.
// Anchor: his fists on the roller. Layers: shelves -> stair -> him -> far foes -> scroll -> letters -> near foe.
const Z = require('../parts_el21'), K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), X = require('../parts_el14'), { hy, f, smooth } = K;
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
const N25 = require('../parts_el25'); // EV2, 23 Dec: the courses' effects in single versions
const N32 = require('../parts_el32'); // WB, 23 Dec: slime falls as one swelling, sagging rope that runs into its splash
const N30 = require('../parts_el30'); // VF, 23 Dec: the old frost stamp out, pointed crystals out of one bank of rime
module.exports = (course = 'fire') => N30.frost30(() => {
  const sol = course === 'fire' ? (c0, F0, fn) => fn() : X.solid; // glow and haze stay outside the foes; fire keeps its own glow
  const C = hy.card('el_scatter_ink', { land: [560, 330], course }), [c0, c1, c2, cl] = M.CC[course], c = E.libraryStair(C, {}), r = PV.rng11(9);
  c.tiled([-6, 0, 0.7], [12, 0, 0], [0, 0, 4.7], 16, 7, '#7e6e5a', { seed: 4, brick: false, w: 2 });
  // the stone landing at the left, plain, its front of dressed blocks; no steps in sight
  c.box(-3.4, -1.15, 0, 1.0, 3.1, 4.3, '#a89a84'); c.tiled([-3.4, 0, 3.095], [2.25, 0, 0], [0, 1.0, 0], 4, 4, '#a89a84', { seed: 6, w: 2 }); c.box(-3.45, -1.08, 0.94, 1.02, 3.02, 4.3, '#b8aa92', { w: 3 });
  // him on the landing
  const zh = 3.5, ph = c.P(-2.0, 1.0, zh), sm = c.s(zh) * 1.8 / 606, hp = [ph[0], ph[1] - 296 * sm * 1.12], fist = [hp[0] + 116, hp[1] - 98];
  const R = M.mage(C, { torso: 4, head: -10 }, { at: hp, scale: sm * 1.12, course, legs: { n: { a: [ph[0] - 34, ph[1] - 8] }, f: { a: [ph[0] + 36, ph[1] - 8] } } }, { n: { to: fist, grip: -80, bend: 1, len: 1.1 }, f: { to: [fist[0] + 4, fist[1] + 34], grip: -80, bend: 1, len: 1.1 } });
  R.shadow(ph[0], ph[1] + 4, 150); 
  // foes
  const F1 = X.foe10(C, c, [0.42, 3.3], { bend: [0, 0, -4, -14, -10], dy: [0, 4, 10, 20, 30], face: 1, head: 14, L: [600, 120], lit: cl, eyes: 'open', seed: 3, glow: 0.3, near: { el: [70, -190], wr: [104, -280], hand: 'open', sh: [20, -230] }, far: { el: [-70, -170], wr: [-96, -90], hand: 'open', sh: [-20, -240] } });
  const F2 = X.foe10(C, c, [1.72, 2.7], { bend: [0, 6, 22, 44, 56], dy: [0, 2, 6, 12, 16], face: -1, head: 4, L: [900, 120], lit: cl, eyes: 'wide', seed: 5, glow: 0.3, far: { el: [156, -200], wr: [200, -120], hand: 'open', sh: [80, -250] }, near: { el: [-24, -170], wr: [-74, -110], hand: 'open', sh: [30, -240] } });
  R.draw();
  // the scroll: a ribbon of parchment from his roller across the card
  const mainP = [[fist[0] + 6, fist[1] + 10], [fist[0] + 90, fist[1] - 66], [fist[0] + 220, fist[1] - 62], [fist[0] + 370, fist[1] - 16], [fist[0] + 520, fist[1] - 40], [fist[0] + 640, fist[1] - 92], [fist[0] + 750, fist[1] - 70]];
  const S = X.scroll14(C, mainP, 100, { course });
  A.tube(C, [[fist[0] - 10, fist[1] - 62], [fist[0] + 2, fist[1] + 82]], 15, 15, { col: '#8a5a34', dark: '#241206', lite: '#e0a868', w: 3 }); for (const [x, y] of [[-12, -68], [3, 88]]) C.raw(`<circle cx="${f(fist[0] + x)}" cy="${f(fist[1] + y)}" r="11" fill="#b08040" stroke="#120804" stroke-width="3"/>`); R.top('f', ['hand']); R.top('n'); R.veins('n'); R.eye();
  const F3 = X.foe10(C, c, [-0.42, 1.9], { bend: [4, 2, -8, -30, -52], dy: [0, 2, 6, 12, 18], face: 1, head: 12, L: [560, 200], lit: cl, eyes: 'slit', seed: 7, glow: 0.3, near: { el: [98, -176], wr: [142, -112], hand: 'open', sh: [22, -232] }, far: { el: [-134, -190], wr: [-168, -126], hand: 'open', sh: [-64, -240] } });
  // letters tear loose along the lower edge and fall as the course
  const T = [[0.22, F3.at(18, 0.7), 50, F3], [0.62, F1.at(15.5, 0.8), 34, F1], [0.86, F2.at(14.5, -0.2), 46, F2]];
  for (const [t, q, w, F] of T) { const a = S.low(t), k = w / 74; sol(C, F, () => { T18(C, course, F, q, w * 0.78, () => course === 'toxin' ? (C._foes = C._foes || []).push(F.outline) : M.take(C, course, F, { c: [q[0], q[1] + w * 1.4], r: w * 0.86 }, { seed: Math.round(t * 20) }), { bolt: false, burn: 1, seed: Math.round(t * 20) }); if (course === 'toxin') N32.gush32(C, course, [[a[0], a[1] - 3], [a[0] + (q[0] - a[0]) * 0.2 + w * 0.2, a[1] + (q[1] - a[1]) * 0.34], [a[0] + (q[0] - a[0]) * 0.64 - w * 0.1 + (t > 0.8 ? 26 : 0), a[1] + (q[1] - a[1]) * 0.68], [q[0] + (t > 0.8 ? 6 : 0), q[1] + 2]], [0.06, 0.25, 0.15, 0.31, 0.17, 0.27, 0.13].map(v => v * w), { seed: 3 + Math.round(t * 30), wob: 0.24, drips: [[0.3, w * 0.36, w * 0.05], [0.52, w * 0.9, w * 0.07], [0.74, w * 0.44, w * 0.05]].slice(t < 0.4 ? 1 : 0), side: [[0.26, 0.66, 0, w * 0.5, w * 0.07], [0.48, 0.86, 0, -w * 0.46, w * 0.06]], land: { p: [q[0], q[1] + w * 0.12], R: w * 1.02, up: 0.36, tongues: [[-164, 0.24, 0.1], [-140, 0.34, 0.08], [-34, 0.3, 0.09], [-4, 0.2, 0.1]], clip: F.outline, a: t < 0.7 ? 8 : -8, runs: t < 0.4 ? [[-0.6, 0.5, 0.07], [-0.26, 1.8, 0.1], [0.1, 0.24, 0.05], [0.44, 1.0, 0.08], [0.76, 0.2, 0.05]] : t < 0.7 ? [[-0.5, 1.3, 0.1], [0.02, 0.3, 0.07], [0.46, 0.7, 0.08]] : [[-0.62, 0.7, 0.08], [-0.24, 0.2, 0.05], [0.14, 1.7, 0.11], [0.56, 0.4, 0.07]] } }); else if (course === 'water') Z.spray21(C, course, [[a[0], a[1] - 2], [a[0] + (q[0] - a[0]) * 0.3 + 12, a[1] + (q[1] - a[1]) * 0.34], [a[0] + (q[0] - a[0]) * 0.7 - 10, a[1] + (q[1] - a[1]) * 0.68], [q[0], q[1] - 6]], w * 0.52, { seed: Math.round(t * 30), z: w / 78, down: 1 }); else if (course === 'frost') N30.loose30(C, [[a[0], a[1] + 2], [a[0] + (q[0] - a[0]) * 0.28 + 16, a[1] + (q[1] - a[1]) * 0.34], [a[0] + (q[0] - a[0]) * 0.68 + (t > 0.8 ? 40 : -12), a[1] + (q[1] - a[1]) * 0.68], [q[0] + (t > 0.8 ? 16 : 0), q[1] - 6]], w * (t > 0.8 ? 0.42 : 0.6), { seed: Math.round(t * 30), n: 44, z: 16 + w * 0.5, k0: 0.4 }); else M.cast(C, course, [a[0], a[1] + 4], [q[0], q[1] - 8], { w: w * 1.5, sag: course === 'toxin' || course === 'water' ? 30 : 0, k: k * 0.9, seed: Math.round(t * 30), avoid: F.eyesAt }); if (course !== 'toxin') M.hit(C, course, q, w * 0.78, { dir: [0, 1], seed: 3 + Math.round(t * 9), avoid: F.eyesAt.map(e => [...e, 26]) }); }); }
  for (const F of [F1, F2, F3]) F.eyes();
  // the letters that have torn loose: thickest just under the scroll, fewer and smaller further down, clear of the faces and of each other
  { const put = []; for (let i = 0; i < 90 && put.length < 21; i++) { const b = T[i % 3], a = S.low(b[0] + (r() - 0.5) * 0.17), t = 0.06 + Math.pow(r(), 1.5) * 0.7, p = [a[0] + (b[1][0] - a[0]) * t + (r() - 0.5) * 80, a[1] + (b[1][1] - a[1]) * t], z = 21 - t * 12; if (p[0] > 1096 || put.some(q => X.len(q, p) < q[2] + z * 1.1) || [F1, F2, F3].some(F => F.eyesAt.some(e => X.len(e, p) < 58))) continue; put.push([p[0], p[1], z]); X.letter14(C, p, z, (r() - 0.5) * 70, course, put.length * 3); } }
  return C.svg();
});
module.exports.courses = true;
