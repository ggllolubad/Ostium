'use strict';
// Prism Lance (EE, 2026-12-23). The lists on a clear morning. He levels a tilting lance of clear cut glass in both fists, the low sun behind him -> daylight goes in at its butt -> at its point it breaks into six courses that fork,
// each by its own way -> three into the near foe, three over its head into the one behind; his attuned course the strongest. Layers: yard -> daylight -> foes -> him -> lance -> hands -> six courses -> hits.
const N = require('../parts_el24'), Z = require('../parts_el16'), X = require('../parts_el17'), { E9, A, PV, M, E5, E6, V3, hy, G, foe7, him7, solid, SOFT, PL } = X;
module.exports = (course = 'fire') => {
  const C = hy.card('el_prism_lance', { land: [700, 300], course }), i0 = M.COURSES.indexOf(course), CS = Array.from({ length: 6 }, (_, k) => M.COURSES[(i0 + k) % 6]), c = X.tiltYard(C), zA = 2.55, zB = 3.35;
  const b = [70, 330], tip = [600, 280];
  C.raw(`<path d="${PL([[-10, 40], [-10, 150], [b[0] + 6, b[1] + 16], [b[0] + 10, b[1] - 14]])}" fill="#fffbe0" opacity="0.5" ${SOFT}/><path d="${PL([[-10, 80], [-10, 122], [b[0], b[1] + 6], [b[0], b[1] - 6]])}" fill="#ffffff" opacity="0.6" ${SOFT}/>`);
  const base = { L: [600, 280], lit: '#fff0c8', glow: 0.26, face: -1, eyes: 'wide' };
  const pB = c.P(2.74, 0, zB), pA = c.P(0.98, 0, zA); X.contact(C, pB, 0.6); X.contact(C, pA, 0.8);
  const FB = foe7(C, c, [2.74, zB], { ...base, bend: [0, 4, 16, 32, 40], dy: [0, 0, 2, 8, 12], head: -10, seed: 8, near: { sh: [14, -284], el: [-52, -220], wr: [-84, -156], hand: 'fist' }, far: { sh: [56, -280], el: [122, -232], wr: [118, -314], hand: 'open' } });
  const hS = FB.q(12, -276), hB = FB.q(20, -196), hB2 = FB.q(4, -98);   // shoulder, chest, hem: one hit each, well apart
  const m = him7(C, c, [-1.36, zA], { torso: 10, head: 0 }, { course, legs: { n: -92, f: 86 }, hipY: 268 }, { n: { to: [b[0] + (tip[0] - b[0]) * 0.235, b[1] + (tip[1] - b[1]) * 0.235], grip: -5, bend: 1, len: 1 }, f: { to: [b[0] + (tip[0] - b[0]) * 0.33, b[1] + (tip[1] - b[1]) * 0.33], grip: -5, bend: 1, len: 1.1 } });
  m.shadow(m.p[0], m.p[1] + 2, 170); m.draw(); m.eye();
  const Ln = X.glassLance(C, b, tip, 25, { g: [0.19, 0.37], cols: CS.map(k => k === 'void' ? '#4a2090' : M.CC[k][0]) }); m.top('f', ['hand']); m.top('n', ['hand']); m.top('n', ['fore', 'sleeve']); m.veins('n');
  // the fork: his course straight on and heavy; each other one leaves at its own slant; the three for the far foe go over the near one's head
  const mid = (a, e, ux, dy) => [a[0] + (e[0] - a[0]) * ux, a[1] + (e[1] - a[1]) * ux + dy], go = (F, L) => { for (const [i, e, w, z] of L) { const k = CS[i]; solid(C, F, () => strand(C, k, [tip, ...w.map(([t, d]) => mid(tip, e, t, d)), e], k === 'lightning' ? z * 0.95 : z, { seed: 5 + i, w0: 0.3, drops: 8, end: k === "fire" ? 0.8 : k === "toxin" ? 1 : 0.92 })); }
    for (const [i, e, , , R] of L) solid(C, F, () => { if (i === 0 && CS[0] !== 'toxin' && CS[0] !== 'fire' && CS[0] !== 'lightning') X.take17(C, CS[0], F, e, 46, { seed: 5, c: [e[0] + 16, e[1] + 70] }); CS[i] === 'toxin' ? N.slime24(C, [e[0] + R * (i ? 0.7 : 0.4), e[1] + 2], R * (i ? 1.3 : 1.42), { seed: 4 + i, F, a: i ? 6 : 4, h: i ? 0.42 : 0.5, bow: 0.12, ...(i ? { runs: N.RUNS_S, flip: i === 2 ? 1 : -1 } : {}) }) : CS[i] === 'fire' ? N.blaze24(C, [[-0.7, 0.1], [-0.42, 0.42], [-0.06, 0.26], [0.34, 0.58], [0.74, 0.36], [1.02, -0.02]].map(([x, y]) => [e[0] + x * R * 0.86, e[1] + y * R * 0.7]), [[0.06, R * 0.6, -0.1, 0.22], [0.28, R * 1.2, -0.02, 0.27], [0.52, R * 1.6, 0.06, 0.3], [0.74, R * 0.95, 0.04, 0.26], [0.94, R * 0.6, 0.18, 0.2]], { seed: 4 + i, sparks: 5 }) : X.hit11(C, CS[i], e, R, { dir: [1, 0.2], seed: 4 + i, avoid: F.keep(40) }); }); F.eyes(); };
  go(FB, [[5, hS, [[0.26, -178], [0.66, -216]], 15, 24], [1, hB, [[0.26, -132], [0.66, -186]], 14, 24], [3, hB2, [[0.28, -98], [0.6, -170]], 13, 24]]);
  const FA = foe7(C, c, [0.98, zA], { ...base, bend: [-6, 4, 20, 44, 58], dy: [0, 2, 6, 14, 20], head: -14, seed: 5, near: { sh: [20, -272], el: [-66, -204], wr: [-118, -146], hand: 'open' } }); FA.sword([70, -268], [130, -208], [134, -122], 68, 150, 10);
  const hA = FA.at(17, 0.62), hA2 = FA.at(9, 0.35);
  go(FA, [[2, hA2, [[0.32, 56], [0.7, 50]], 14, 28], [0, [hA[0] + 6, hA[1] + 26], [[0.5, 16]], 21, 46], [4, [hA[0] - 2, hA[1] - 54], [[0.3, -58], [0.68, -66]], 14, 24]]); Ln.guard();
  return C.svg();
};
// each course a torn thing of its own, never an even rope: shadow with stars, loose shards, slime in ropes and drops
const strand = (C, k, q, w, o) => k === 'void' ? E9.night9(C, q, w * 1.15, { seed: o.seed, licks: 6, w0: 0.25, end: 0.6 }) : k === 'frost' ? E9.shards9(C, q, w * 1.1, { seed: o.seed, n: w > 20 ? 26 : 22 }) : k === 'toxin' ? Z.ropes16(C, q, w * 0.8, { seed: o.seed }) : E9.strand9(C, k, q, w, o);
module.exports.courses = true;
