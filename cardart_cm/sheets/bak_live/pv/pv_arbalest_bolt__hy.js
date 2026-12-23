'use strict';
// Arbalest Bolt (repair 2026-12-21). At the right, facing left, the Arbalester, rocked back by the kick, just loosed -> a bolt as long as his
// arm has taken the foe full in the breast, lifted it off its feet and thrown it back against the timber gate -> the gate's
// planks have stove in behind it, cracks running out, dust and splinters; one lost boot-print scrape on the ground.
// 3D: a yard before a palisade gate; the foe's back is against the gate, its feet a foot clear of the ground, its shadow below.
// Layers: sky -> palisade -> gate (stove in) -> foe -> bolt -> splinters, dust -> him, bow3, fists.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_arbalest_bolt', { land: [300, 270] }), s = 0.95, o = { cls: 'pursuivant_arbalester', at: [902, 442], scale: s, rot: 0, free: true, mirror: true, bow: 'loosed', skip: [A.RUN.pavise, A.RUN.guige] }, r = A.rng11(14), D = (q, z = true) => 'M' + q.map(p => p.map(f).join(',')).join('L') + (z ? 'Z' : '');
  A.nightSky(C, { moon: null, hor: 430, top: '#1e1c20', low: '#6a5440', stars: 14, clouds: 9, seed: 21 });
  // the palisade: sharpened logs, each its own height and lean
  for (let i = 0; i < 24; i++) { const x = -20 + i * 50, w = 25 + r() * 4, t = 96 + r() * 40, ln = (r() - 0.5) * 8, v = 0.62 + r() * 0.3; C.cel(D([[x - w, 560], [x - w + ln, t + 38], [x + ln, t], [x + w + ln, t + 34], [x + w, 560]]), `rgb(${[92, 68, 46].map(z => Math.round(z * v))})`, { w: 4, tone: 0.35, hatch: 0.12 }); C.raw(`<path d="M${f(x - w + ln + 5)},${f(t + 40)}L${f(x - w + 6)},556" stroke="#e8c08a" stroke-width="2.4" opacity="0.28"/>`); for (let j = 0; j < 3; j++) { const a = x - w * 0.5 + r() * w, b = t + 60 + r() * 260; C.raw(`<path d="M${f(a)},${f(b)}q${f(3 - r() * 6)},40 0,${f(50 + r() * 60)}" stroke="#1a0f08" stroke-width="2" fill="none" opacity="0.6"/>`); } }
  // the gate: broad planks between two posts, two cross rails
  const gx = 96, gw = 72, N = 5, hit = [276, 282];
  C.cel(D([[gx - 34, 580], [gx - 34, 60], [gx, 60], [gx, 580]]), '#5e4430', { w: 5, tone: 0.35, hatch: 0.12 }); C.cel(D([[gx + N * gw, 580], [gx + N * gw, 60], [gx + N * gw + 36, 60], [gx + N * gw + 36, 580]]), '#6e5038', { w: 5, tone: 0.35, hatch: 0.12 });
  C.raw(`<rect x="${gx}" y="84" width="${N * gw}" height="490" fill="#080504"/>`);
  for (let i = 0; i < N; i++) { const x = gx + i * gw, v = 0.8 + r() * 0.25, bk = true, q = bk ? null : [[x + 2, 88], [x + gw - 2, 88], [x + gw - 2, 572], [x + 2, 572]], cl = `rgb(${[122, 86, 54].map(z => Math.round(z * v))})`, pl = (p, extra = 0) => { C.cel(D(p), cl, { w: 4, tone: 0.24 + extra, hatch: 0.1 }); };
    if (q) pl(q); else { const a = [228, 150, 128, 158, 214][i] + r() * 14, b = [372, 432, 452, 440, 392][i] + r() * 14, jag = (y, dir) => { const e = []; for (let k = 0; k <= 5; k++) e.push([x + 2 + (gw - 4) * k / 5, y + dir * (k % 2 ? 26 : 0) * (0.6 + r())]); return e; }; pl([[x + 2, 88], [x + gw - 2, 88], ...jag(a, 1).reverse()]); pl([...jag(b, -1), [x + gw - 2, 572], [x + 2, 572]]); }
    for (let j = 0; j < 5; j++) { const a = x + 10 + r() * (gw - 20), b = r() < 0.4 ? 94 + r() * 12 : 478 + r() * 30; C.raw(`<path d="M${f(a)},${f(b)}q${f(4 - r() * 8)},20 0,${f(26 + r() * 40)}" stroke="#241308" stroke-width="2" fill="none" opacity="0.6"/>`); } }
  for (const y of [112, 494]) { A.fbar(C, [[gx - 4, y], [gx + N * gw + 4, y]], 34, { pal: A.PAL.wood, t: 7, grain: 7, seed: y }); for (let i = 0; i < N; i++) A.rivet(C, [gx + gw * (i + 0.5), y], 6); }
  A.flagFloor(C, { floorY: 560, L: [520, 380], R: 900, floorWarm: '#6a4e34', floorCold: '#1a120c', corner: 0.6 });
  A.halo(C, [430, 250], 460, 0.42, '#ffb878');
  const base = { torso: -12, head: -8 }, R0 = A.hero(C, base, o), hj = R0.J('head'), Q = A.aim(C, base, o, { butt: [hj[0] - 14 * s, hj[1] - 20 * s], deg: 170, fa: [-160, 40, 6], bend: [-150, 5], wrist: [-150, 150] }), b3 = { s, state: 'loosed', cant: 40, span: 1.35, steel: '#a4aeb8' }, m0 = A.bow3(C, Q.B, b3).muzzle, u = Q.B.dir, P1 = a => [m0[0] + u[0] * a, m0[1] + u[1] * a];
  // the foe, driven into the gate, feet off the ground: folded over the bolt
  C.raw('<ellipse cx="300" cy="586" rx="120" ry="13" fill="#000" opacity="0.65" filter="url(#soft)"/>');
  const F = { spine: [[352, 556], [284, 474], [236, 372], [250, 264], [286, 190]], w: [98, 96, 90, 82, 42], k: 0.86, face: 1, head: -6, L: [620, 200], lit: '#ffc88a', col0: '#080504', seed: 17, eyes: 'wide', glow: 0.36, shadow: false, wind: 0.2, far: { el: [388, 244], wr: [470, 176], hand: 'open' }, near: { el: [356, 408], wr: [456, 440], hand: 'open' } };
  const M = A.cloakAt(C, F), t = A.crossings(M.outline, m0, u)[0], en = P1(t + 26), L = 300;
  A.streak(C, P1(4), P1(t - 170), 30, { lines: 6, seed: 6 });
  A.cloak(C, F); A.pierce(C, en, u, 1.3, { runs: [[4, 92], [-9, 44]], lit: '#ffd0a0' }); A.bolt(C, P1(t + 26 + 110), u, L, { w: 21, head: 'heavy', keep: [108, L + 12], vane: '#f0e4c0' });
  // broken wood thrown out round it, and dust shaken off the gate
  for (let i = 0; i < 40; i++) { const a = -Math.PI * 0.95 + r() * Math.PI * 1.9, d = 128 + r() * 120, p = [250 + Math.cos(a) * d * 1.0, 280 + Math.sin(a) * d], l = 30 + r() * 58, w = 2 + r() * 3.4, th = a + (r() - 0.5), c = [Math.cos(th), Math.sin(th)]; if (p[0] < 10 || p[1] < 20 || (p[0] > 200 && p[0] < 400 && p[1] < 220) || (p[0] > 330 && p[1] > 190 && p[1] < 400) || (p[0] > 150 && p[0] < 400 && p[1] > 330)) continue; C.cel(D([[-0.5, 0.2], [-0.42, 1], [0.1, 1.1], [0.5, 0.1], [0.05, -0.8], [-0.36, -1], [-0.46, -0.4], [-0.3, 0]].map(([x, y]) => [p[0] + c[0] * l * x - c[1] * w * y, p[1] + c[1] * l * x + c[0] * w * y])), r() < 0.5 ? '#d8a870' : '#a87848', { w: 1.8, tone: 0.1, hatch: 0, rough: false }); }
  for (let i = 0; i < 60; i++) C.raw(`<circle cx="${f(90 + r() * 420)}" cy="${f(90 + r() * 470)}" r="${f(0.8 + r() * 2)}" fill="#e8c898" opacity="${f(0.25 + r() * 0.4)}"/>`);
  A.bowman(C, Q, o, b3);
  A.log('pv_arbalest_bolt', `d ${Q.d.toFixed(1)} df ${Q.df.toFixed(1)} en ${en.map(Math.round)} m ${m0.map(Math.round)}`);
  return C.svg();
};
