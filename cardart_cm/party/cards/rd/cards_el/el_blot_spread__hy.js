'use strict';
// Blot Spread (EG, 2026-12-23; EK, 23 Dec: he stands right behind them and pours). A narrow wet street at dusk: he tips his ink horn out over the middle foe's shoulder, it runs down in a great wet blot -> the foe clutches at the two beside it -> the ink runs out along both its arms and soaks into their robes
// under its hands, a blot on each, and in every blot the same course is alive. One lifts its axe to hack itself loose, the other is dragged over. 
// Anchor: the two hands on the neighbours. Layers: street -> him -> neighbours, their blots -> middle foe, its arms -> one body of ink over breast, shoulders and sleeves -> fists -> his near arm, horn, what runs out of it -> what lives in the ink.
const N = require('../parts_el28'); // VC, 23 Dec: one bolt through the ink from foe to foe; slime, water, frost and holes as single unlike bodies
const X = require('../parts_el22'), { K, A, PV, M, E, E4, E5, E9, hy, f, smooth, lerp, foe10, him7 } = X;
const V26 = require('../parts_el26'); // VA, 23 Dec, third look: a separate short strike in each blot; the liquids lie in the ink as wet blots of its own shape
module.exports = (course = 'fire') => {
  const C = hy.card('el_blot_spread', { land: [560, 420], course }), cl = M.CC[course][3], c = E4.wetStreet(C, {});
  PV.halo(C, [560, 380], 460, 0.4, '#a0948c');
  const hm = [628, 288], HA = 112, horn = K => X.horn22(K, hm, HA, 31, 178, -1), probe = horn(new (require('../kit').Card)('x', { back: false })), hg = probe.q[6];
  const R = him7(C, null, [], { torso: 4, head: 8 }, { p: [776, 640], k: 0.86, mirror: true, course, bag: false, lit: { rim: cl } }, { n: { to: hg, grip: probe.d[6], bend: 1, len: 1.04 }, f: { to: probe.q[10], grip: probe.d[10], bend: 1, len: 1.2 } }); R.draw({ near: false });
  const k = 1.12, ink = (F, p, R, o) => A.clipTo(C, F.outline, () => X.inkBlot13(C, course, X.blotD(p, R, o), { seed: o.seed, sheen: [[[[-0.6, -0.4], [-0.3, -0.62], [0.1, -0.66]], 0.05], [[[0.3, -0.2], [0.5, 0.1], [0.44, 0.4]], 0.04], [[[-0.5, 0.1], [-0.44, 0.4], [-0.3, 0.56]], 0.03]].map(([q, w]) => [q.map(v => [p[0] + v[0] * R, p[1] + v[1] * R]), w * R]) }));
  // the two beside it
  const F1 = foe10(C, null, [], { p: [226, 724], k, hd: 0.62, L: [560, 420], lit: cl, glow: 0.3, face: 1, head: -8, bend: [30, 16, 0, -16, -26], eyes: 'wide', seed: 4, back: { arm: [[-46, -236], [-126, -262], [-146, -366]], axe: [-88, 86, 60, 1, 56] } });
  const F2 = foe10(C, null, [], { p: [920, 724], k, hd: 0.62, L: [560, 420], lit: cl, glow: 0.3, face: -1, head: 14, bend: [34, 26, 8, -18, -34], dy: [0, 0, 4, 14, 22], eyes: 'wide', seed: 9, back: { arm: [[40, -230], [112, -190], [150, -132]], hand: 'open' } });
  const g1 = [300, 474], g2 = [828, 486];
  ink(F1, [g1[0] - 16, g1[1] + 14], 58, { seed: 5, drops: 0, runs: [[-0.5, 1.0, 0.08], [0, 1.8, 0.1], [0.4, 0.7, 0.07]] }); ink(F2, [g2[0] + 24, g2[1] + 12], 60, { seed: 8, drops: 0, runs: [[-0.36, 0.8, 0.1], [0.1, 1.5, 0.12], [0.5, 1.0, 0.09]] });
  // the middle one, drenched
  const F = foe10(C, null, [], { p: [556, 744], k: 1.16, hd: 0.62, L: [560, 200], lit: cl, glow: 0.34, face: -1, head: 8, bend: [0, 4, 6, 2, -4], eyes: 'wide', seed: 6 }), av = F.keep(40);
  const s1 = [498, 436], s2 = [618, 436], e1 = [404, 508], e2 = [716, 514], kk = 1.0, arm = (s, e, w) => PV.sleeve(C, s, e, w, kk, { col: F.col, rim: F.rim, op: 0.9, hand: null, drop: 10 }); arm(s1, e1, g1); arm(s2, e2, g2);
  // one ragged blot under the horn, over the near shoulder and the breast; along both sleeves only thin broken runs, black cloth between
  { const c0 = [562, 512], D = [...X.blotD(c0, 84, { seed: 6, drops: 0, licks: [[-96, 1.16, 0.14]], runs: [[-0.62, 0.5, 0.05], [-0.3, 1.3, 0.07], [0.02, 0.6, 0.05], [0.3, 0.9, 0.06], [0.6, 0.45, 0.05]] }), A.ribD([[606, 398], [604, 430], [592, 470], [580, 520]], [20, 34, 44, 40], 24, 0.14, 4)], sh = [[[[520, 470], [505, 500], [508, 540]], 3], [[[614, 414], [612, 440], [600, 462]], 3.4]];
    for (const [s, e, g, sd] of [[s1, e1, g1, 3], [s2, e2, g2, 7]]) { const m = s === s1 ? -1 : 1; D.push(A.ribD([[c0[0] + m * 30, c0[1] - 50], [s[0] - m * 10, s[1] + 34], [s[0] + m * 12, s[1] + 26]], [22, 13, 3], 20, 0.3, sd)); for (const [p, q, t0, t1, w, dy] of [[s, e, 0.3, 0.62, 5.5, -4], [s, e, 0.74, 1.0, 7, 0], [e, g, 0.2, 0.52, 5, -3], [e, g, 0.66, 1.0, 6, 0]]) { const u = [t0, (t0 + t1) / 2, t1].map((t, i) => [lerp(p, q, t)[0], lerp(p, q, t)[1] + dy + (i === 1 ? 4 : 0)]); D.push(A.ribD(u, [1.4, w, w * 0.5], 16, 0.4, sd + w)); } for (const [t, l] of [[0.5, 30], [0.94, 56]]) { const b = lerp(s, e, t); D.push(A.ribD([[b[0], b[1]], [b[0] + 1, b[1] + l * 0.6], [b[0], b[1] + l]], [4, 2.2, 3.6], 12, 0.05, sd), X.dot([b[0], b[1] + l + 1], 4)); } }
    X.inkBlot13(C, course, D, { seed: 6, k: 0.9, sheen: sh }); }
  E9.fist9(C, g1, 64, 19, F.rim, { side: 1 }); E9.fist9(C, g2, 116, 19, F.rim, { side: -1 });
  // his near arm over them, the horn mouth down, the ink running out of it on to the shoulder
  horn(C); X.pour22(C, [hm[0] - 14, hm[1] + 8], [hm[0] - 18, 412], 15, { seed: 4 }); R.top('f', ['hand']); R.top('n'); R.eye(); R.veins('n');
  // what is alive in it: the same in all three
  const B1 = [g1[0] - 24, g1[1] + 34], B2 = [g2[0] + 32, g2[1] + 34], c1 = [562, 524];
  if (course === 'lightning') { M.light(C, course, c1, 130, 0.7); M.light(C, course, B1, 70, 0.6); M.light(C, course, B2, 70, 0.6);
    N.bolt24(C, [[600, 440], [584, 474], [566, 500], [572, 536], [548, 566], [552, 604]], 8, { seed: 8, w0: 0.12, step: 12, forks: [[0.34, 1, 0.3], [0.56, -1, 0.34], [0.74, 1, 0.22]] }); PV.halo(C, [568, 516], 24, 0.8, '#d8d0ff');
    N.bolt24(C, [[B1[0] - 6, B1[1] - 34], [B1[0] - 16, B1[1] - 6], [B1[0] - 4, B1[1] + 22], [B1[0] - 14, B1[1] + 58]], 6, { seed: 5, w0: 0.12, step: 10, forks: [[0.32, 1, 0.3], [0.6, -1, 0.26]] });
    N.bolt24(C, [[B2[0] + 8, B2[1] - 36], [B2[0] + 20, B2[1] - 4], [B2[0] + 4, B2[1] + 26], [B2[0] + 14, B2[1] + 62]], 6, { seed: 11, w0: 0.12, step: 10, forks: [[0.36, -1, 0.3], [0.62, 1, 0.26]] }); }
  else for (const [i, [x, y, z, sd]] of [[562, 520, 1.5, 3], [530, 556, 0.8, 5], [604, 548, 0.9, 8], [g1[0] - 26, g1[1] + 52, 0.9, 4], [g2[0] + 34, g2[1] + 52, 0.95, 9], [e1[0] - 2, e1[1] - 2, 0.6, 6], [e2[0] + 2, e2[1] - 2, 0.6, 7]].entries()) { const w = 46 * z, big = i === 0, near = i === 1 || i === 2, arm = i > 4;
    if (course === 'toxin' || course === 'water') { if (i) continue; // it comes in where the ink lands and runs down through the blots in threads that part and meet
      const E = require('../parts_el19').E9, wt = course === 'water', lay = (D, bx, F0, p, R, sd) => { const r = PV.rng11(sd), go = () => { C.raw(`<g opacity="${wt ? 0.74 : 0.95}">`); V26.goo25(C, course, D.join(' '), E.box(bx, 90), 42, { seed: sd, rag: 3 }); C.raw('</g>'); let a = ''; for (const [a0, a1, k, z] of [[172, 252, 0.74, 0.05], [262, 292, 0.7, 0.035], [196, 236, 0.52, 0.03], [20, 64, 0.72, 0.03]]) a += A.ribD([0, 0.25, 0.5, 0.75, 1].map(t => { const g = (a0 + (a1 - a0) * t) * Math.PI / 180, q = R * (k + 0.05 * Math.sin(t * 9 + a0)); return [p[0] + Math.cos(g) * q, p[1] + Math.sin(g) * q * 0.86]; }), [0.2, R * z, R * z * 0.6, R * z * 0.8, 0.2], 24, 0.3, sd); C.raw(`<path d="${a}" fill="${wt ? '#ffffff' : '#fbffd8'}" opacity="0.8"/>`); let b = ''; for (let k = 0; k < 7; k++) { const t = r() * 6.28; b += V26.dot26([p[0] + Math.cos(t) * R * (0.95 + r() * 0.3), p[1] + Math.sin(t) * R * (0.8 + r() * 0.3)], 1.4 + r() * 2.4); } C.raw(`<path d="${b}" fill="${wt ? '#58b0d8' : '#9ed63e'}" stroke="${wt ? '#0f3c56' : '#1e380a'}" stroke-width="1"/>`); }; if (F0) A.clipTo(C, F0.outline, go); else go(); };
      M.light(C, course, [562, 520], 120, 0.5); lay([...X.blotD([560, 520], 60, { seed: 6, drops: 0, licks: [[-150, 1.2, 0.16]], runs: [[-0.62, 0.36, 0.07], [-0.24, 1.5, 0.1], [0.14, 0.34, 0.06], [0.5, 0.86, 0.08]] }), A.ribD([[611, 402], [607, 428], [594, 462], [574, 512]], [7, 11, 17, 30], 30, 0.2, 4)], [[480, 420], [650, 660]], null, [560, 518], 60, 5);
      lay(X.blotD([g1[0] - 18, g1[1] + 22], 38, { seed: 5, drops: 0, runs: [[-0.44, 0.5, 0.09], [0.06, 1.7, 0.12], [0.5, 0.3, 0.08]] }), [[g1[0] - 90, g1[1] - 60], [g1[0] + 60, g1[1] + 120]], F1, [g1[0] - 18, g1[1] + 22], 38, 8); E9.fist9(C, g1, 64, 19, F.rim, { side: 1 });
      lay(X.blotD([g2[0] + 28, g2[1] + 20], 40, { seed: 8, drops: 0, runs: [[-0.4, 0.34, 0.09], [0.12, 1.4, 0.12], [0.52, 0.7, 0.08]] }), [[g2[0] - 60, g2[1] - 60], [g2[0] + 100, g2[1] + 120]], F2, [g2[0] + 28, g2[1] + 20], 40, 11); E9.fist9(C, g2, 116, 19, F.rim, { side: -1 }); continue; }
    if (course === 'fire') M.lick(C, course, [x, y + w * 0.2], w, { seed: sd });
    else if (near) continue;
    else if (course === 'frost') N.rimeHit28(C, [x, y + (big ? 6 : 0)], w * (big ? 0.95 : 0.72), { seed: sd, g: [-84, 0, 0, -104, -74, -70, -100][i], n: big ? 15 : arm ? 6 : 9 });
    else if (course === 'toxin' || course === 'water') N.slimeHit25(C, course, [x, y - w * 0.1], w * (big ? 0.92 : 0.66), { seed: sd, a: [-6, 0, 0, 8, -9, 5, -5][i], up: 0.42, runs: big ? [[-0.66, 0.34, 0.06], [-0.3, 1.25, 0.1], [0.05, 0.3, 0.06], [0.34, 0.8, 0.085], [0.72, 0.2, 0.05]] : [[[-0.5, 1.3, 0.11], [0.2, 0.4, 0.08], [0.6, 0.8, 0.08]], [[-0.44, 0.5, 0.09], [0.36, 1.5, 0.12]], [[-0.1, 0.8, 0.1], [0.5, 0.3, 0.08]]][i % 3] });
    else if (!arm) { N.hole24(C, [x, y - w * 0.05], w * (big ? 0.47 : 0.36), w * (big ? 0.5 : 0.33), { seed: sd + 6, a: big ? 24 : 14 }); } }
  for (const Q of [F, F1, F2]) Q.eyes();
  return C.svg();
};
module.exports.courses = true;
