// World VIII, the Fissure Worm, redrawn (2026-12-22, night). "It swims through glacier like water. The ice closes behind
// it." It has come up under the company: a ringed white burrower as thick as a man is tall, reared out of a hole it has
// just made and hooked over at the top, so the whole of its mouth is turned on us: a lamprey's sucker, thick lip, rings of
// horn hooks leaning inward, a throat with heat at the bottom. The lower third still carries the heat it melts its way
// with: there the skin is baked dark and split between the rings; above that it is wet, cold and pale, with ice on its
// bristles. A miner's pick has been in its side long enough for the flesh to grow round it.
// Rings are real folds of the body (relief), wider at the back of the bend, crowded inside it.
// Same bones: crack > seg_1 .. seg_8 > head.
'use strict';
const Q = require('./kit_rime2');
const { E, INK, P, SFig, relief, glaze, split2, dense, clipDraw, edges, veil, split, side } = Q;
const { add, sub, mul, lerp, rot, mix, ell, norm, frame } = E;
const GY = 1070, WT = ['#f6f5ee', '#d9d9d2', '#aeb1b1', '#767d88', '#3f4756'], HOT = ['#96796a', '#66503f', '#42332c', '#281d19', '#120b09'], ICE = ['#ffffff', '#d9e6eb', '#a9bfcb', '#70899d', '#3f566d'];

function fissureWorm() {
  const f = new SFig(Q.base(805, 1100, { grimeY: 1200, inkW: 2.4, inkHeavy: 5.6, wobble: 2.2 }), [400, GY], 1); Q.texturesB(f);
  const Z = q => q.map(p => [p[0], p[1], 1]);
  const J = [[377, 1019], [382, 899], [351, 781], [316, 665], [316, 544], [350, 428], [419, 329], [517, 258], [622, 262]];
  f.joint('crack', [370, GY]); J.slice(0, 8).forEach((p, i) => f.joint('seg_' + (i + 1), p, i ? 'seg_' + i : 'crack')); f.joint('head', J[8], 'seg_8');
  const C = Q.spline([[368, 1130], [377, 1019], [382, 899], [351, 781], [316, 665], [316, 544], [350, 428], [419, 329], [517, 258], [622, 262], [676, 300]], 5), S = Q.arcLen(C), L = S[S.length - 1], ws = [286, 280, 270, 262, 256, 248, 238, 222, 204, 188, 196], W = u => { const t = Math.max(0, Math.min(1, u)) * 10, a = Math.min(9, Math.floor(t)), k = t - a; return ws[a] + (ws[a + 1] - ws[a]) * k * k * (3 - 2 * k); };
  // v: +1 the outer (back) side, -1 the inside of the bend. s = +1 if the normal already points out
  const n0 = Q.at(C, S, L * 0.55), sg = n0.n[0] < 0 ? 1 : -1, q = (u, v) => { const a = Q.at(C, S, L * Math.max(0, Math.min(1, u))); return add(a.p, mul(a.n, sg * v * W(u) / 2)); };
  const us = []; { let u = 0.0; while (u < 1) { us.push(u); u += (W(u) * 0.15 * (0.8 + f.r() * 0.45)) / L; } }
  const ringP = (u, sag = 0.1) => [-1.02, -0.8, -0.4, 0, 0.4, 0.8, 1.02].map(v => q(u - sag * (1 - v * v) * W(u) / L * 0.9, v));
  // the outline follows the rings: each one bulges
  const O = []; const side2 = v => { const r = []; for (let i = 0; i < us.length - 1; i++) { const a = us[i], b = us[i + 1]; r.push(q(a, v * 0.955), q(a + (b - a) * 0.3, v * 1.015), q(a + (b - a) * 0.7, v * 1.015)); } return r; }; O.push(...side2(1), q(1, 1), q(1, -1), ...side2(-1).reverse());
  const bb = E.bbox(O), M = [{ p: [0, 0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84, 0.94, 1].map(u => q(u, 0)), r: [0, 0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84, 0.94, 1].map(u => W(u) / 2 + 2), h: 0.95 }, ...us.slice(0, -1).map((u, i) => { const m = (u + us[i + 1]) / 2, r = (us[i + 1] - u) * L * 0.5; return { p: ringP(m), r: Array(7).fill(r), h: 0.62, add: true }; })];
  const cuts = J.map((p, i) => { const t = Q.at(C, S, L * [0.095, 0.2, 0.31, 0.42, 0.53, 0.64, 0.75, 0.86, 0.96][i]); return p; }), dir = i => norm(sub(J[Math.min(8, i + 1)], J[Math.max(0, i - 1)]));
  const parts = [['crack', side(J[0], mul(dir(0), -1), 150)]]; for (let i = 0; i < 9; i++) { const nm = i < 8 ? 'seg_' + (i + 1) : 'head', r = i < 8 ? [side(J[i], dir(i), 146 - i * 5), side(J[i + 1], mul(dir(i + 1), -1), 140 - i * 5)] : side(J[8], dir(8), 104); parts.push([nm, r]); }

  // ================= behind: the far lip of the hole, thrown up
  f.bone('crack');
  const slab = (o, top) => { const d = f.part(Z(o), { fill: ICE[2], shadow: ICE[4], light: ICE[0], shade: 0.36, maxShade: 20, inkW: 2.6, inkHeavy: 6, hatch: false, cast: false, gritOp: 0.2 }); clipDraw(f, d, () => { if (top) { f.flat(Z(top), '#f2f8f9'); f.line(Z(top), 2, ICE[3], { op: 0.8 }); } const b = E.bbox(o); for (let i = 0; i < 7; i++) { const x = b[0] + f.r() * (b[2] - b[0]), y = b[1] + (0.4 + f.r() * 0.5) * (b[3] - b[1]); f.stroke([[x, y], [x + 6, y + 18], [x + 2, y + 40]], 2.8, INK, { op: 0.45 }); } }); };
  slab([[140, 1074], [120, 1000], [170, 930], [236, 900], [262, 980], [270, 1074]], [[120, 1000], [170, 930], [236, 900], [214, 952], [160, 1010]]); slab([[480, 1074], [500, 960], [560, 896], [626, 930], [650, 1010], [640, 1074]], [[500, 960], [560, 896], [626, 930], [590, 966], [530, 984]]); slab([[238, 1074], [250, 960], [300, 940], [320, 1074]]); slab([[440, 1074], [446, 940], [492, 950], [520, 1074]]);
  Q.glow(f, [372, 1050], 190, 40, P.lamp, 0.4);

  // ================= the body
  split(f, () => {
    const d = f.part(O, { fill: WT[2], light: WT[2], shade: 0.1, inkW: 2.4, inkHeavy: 6, hatch: false, cast: false, gritOp: 0.2, k: 0.9 });
    relief(f, d, bb, M, WT, { step: 4.4, soft: 20, ph: 9, th: [0.92, 0.7, 0.36, 0.06], hatch: 13, hw: 2.3, hl: 24, hop: 0.5, noise: 0.05 });
    // baked: up to where the heat gave out, a ragged edge climbing higher in the folds
    const hu = v => 0.275 + 0.022 * Math.sin(v * 3.4 + 1) + 0.012 * Math.sin(v * 9), e = []; for (let i = 0; i <= 26; i++) { const v = -1.15 + i * 2.3 / 26; e.push([...q(hu(v) + (f.r() - 0.5) * 0.02, v), 1]); } const HR = [...e, [900, 1300, 1], [-200, 1300, 1]], v0 = e[0][0] < e[26][0], HD = v0 ? [...e, [900, 1300, 1], [-200, 1300, 1]] : [...e, [-200, 1300, 1], [900, 1300, 1]];
    clipDraw(f, d, () => { relief(f, Q.regionD(HD), [bb[0], 740, bb[2], bb[3]], M, HOT, { step: 4.4, soft: 20, ph: 9, th: [0.92, 0.7, 0.36, 0.06], hatch: 13, hw: 2.3, hl: 24, hop: 0.6, noise: 0.05 });
      clipDraw(f, HD, () => { // fire between the rings, brightest at the ice
        for (const u of us) { if (u > 0.3) continue; const h = Math.pow(1 - u / 0.31, 0.8), r = ringP(u); if (h < 0.08) continue; Q.glowLine(f, r, 20 * h, P.lamp, 0.4 * h); f.stroke(r, 17 * h + 3, '#0f0706'); f.stroke(r.slice(f.r() < 0.4 ? 1 : 0, f.r() < 0.4 ? 6 : 7), 12 * h, '#b3451a'); f.stroke(r.slice(1, 6), 7.4 * h, P.lamp); if (h > 0.4) f.stroke(r.slice(2, 5), 3.4 * h, '#ffdf9a'); }
        for (let i = 0; i < 70; i++) { const p = q(f.r() * 0.28, f.r() * 2 - 1), a = f.r() * 6.3, s1 = 6 + f.r() * 12; f.line(Z([p, add(p, rot([s1, s1 * 0.3], a)), add(p, rot([s1 * 1.7, -s1 * 0.2], a))]), 1.8, f.r() < 0.35 ? '#b0947f' : '#0c0807', { op: 0.7 }); } });
      glaze(f, [...e.map(p => add(p, [0, -9])), ...e.slice().reverse().map((p, i) => add(p, [0, 16 + (i % 3) * 8]))], { cell: 16, fringe: false, gap: 2.2, heat: () => 0.62 }); });
    clipDraw(f, d, () => {
      // creases between the rings, deep on the inside of the bend; the skin's own wrinkles run with them
      for (const u of us) { if (u < 0.2) continue; const r = ringP(u); f.stroke(r, 5.2, INK, { op: 0.75 }); f.line(ringP(u - 0.006).slice(1, 6), 1.6, '#ffffff', { op: 0.75 }); if (f.r() < 0.7) f.stroke(ringP(u + 0.012).slice(1, 5), 2, INK, { op: 0.5 }); if (f.r() < 0.6) f.stroke(ringP(u + 0.02).slice(3, 7), 1.8, '#5b6472', { op: 0.6 }); }
      for (const u of us) if (u > 0.2) for (const v of [-0.94, -0.8]) f.stroke([q(u + 0.004, v), q(u + 0.012, v + 0.1), q(u + 0.01, v + 0.26)], 4, INK, { op: 0.6 });
      // veins and old bruising under the wet skin
      for (let i = 0; i < 16; i++) { const u = 0.34 + f.r() * 0.6, v = -0.7 + f.r() * 1.3, r = 9 + f.r() * 18; f.flat(ell(q(u, v), r * 1.5, r * 0.8, f.r() * 3, 9).map((p, k) => add(p, [(k % 3) * 3 - 3, (k % 2) * 4 - 2])), i % 3 ? '#8a6f80' : '#6b7f92', { op: 0.24 }); }
      for (const [u0, v0_] of [[0.42, 0.2], [0.55, -0.3], [0.66, 0.35], [0.8, 0.0]]) { const p = [0, 1, 2, 3, 4].map(i => q(u0 + i * 0.022, v0_ + Math.sin(i * 1.9) * 0.12)); f.line(p, 3, '#7b6a86', { op: 0.5 }); f.line([p[2], add(p[2], [16, 12])], 2, '#7b6a86', { op: 0.45 }); }
      // scars where rock has raked it
      for (const [a, b] of [[[0.46, 0.7], [0.53, 0.1]], [[0.48, 0.8], [0.55, 0.24]], [[0.72, -0.5], [0.77, 0.1]]]) { const m = q((a[0] + b[0]) / 2 + 0.006, (a[1] + b[1]) / 2); f.stroke([q(...a), m, q(...b)], 7, '#7c5a62', { op: 0.75 }); f.stroke([add(q(...a), [1, -2]), add(m, [1, -3]), add(q(...b), [1, -2])], 3, '#ffffff', { op: 0.85 }); }
      // rime on the crown of every fold that faces up
      for (let i = 0; i < 190; i++) { const k = Math.floor(us.length * (0.36 + f.r() * 0.64)), u = us[Math.min(us.length - 1, k)] + 0.012, v = 0.35 + f.r() * 0.66, p = q(u, v); f.stroke([p, add(p, [1, 5]), add(p, [0, 10 + f.r() * 8])], 2.2 + f.r() * 2, f.r() < 0.7 ? '#ffffff' : '#cfdfe7', { op: 0.92 }); } });
    // bristles, four to a ring, cased in ice, raked back toward the tail
    for (const [i, u] of us.entries()) { if (u < 0.33 || u > 0.97) continue; for (const v of [1.0, -1.0, ...(i % 2 ? [0.5] : [0.05])]) { const p = q(u + 0.012, v), t = Q.at(C, S, L * u), back = mul(norm(sub(q(u - 0.02, 0), q(u + 0.02, 0))), 1), out = v > 0.9 ? mul(t.n, sg) : v < -0.9 ? mul(t.n, -sg) : [0.1, -0.3], d1 = norm(add(mul(back, 0.7), mul(out, 0.9))), l = 17 + f.r() * 15; f.part([add(p, rot(mul(d1, 5), 1.5)), [...add(p, mul(d1, l)), 1], add(p, rot(mul(d1, 5), -1.5)), add(p, mul(d1, -3))], { fill: v === 1 || v === -1 ? '#cfdbe0' : '#b8a98e', shadow: '#5b6472', light: '#ffffff', shade: 0.42, inkW: 1.5, inkHeavy: 2.4, hatch: false, cast: false }); } }
  }, parts);
  // ice hanging from the inside of the hook
  f.bone('seg_7'); Q.icicles(f, [q(0.78, -1.0), q(0.84, -1.0)].sort((a, b) => a[0] - b[0]), 3, 22, 56); f.bone('seg_8'); Q.icicles(f, [q(0.88, -1.0), q(0.94, -1.0)].sort((a, b) => a[0] - b[0]), 2, 24, 50);

  // ================= the pick in its side, the flesh closed round the tine, a cord still on the haft
  f.bone('seg_2');
  { const c = [300, 838], a = q(0.24, 0.62), ln = (A, B, w0, w1, T) => { const d = norm(sub(B, A)), n = [-d[1], d[0]]; f.part([add(A, mul(n, w0)), add(B, mul(n, w1)), add(B, mul(n, -w1)), add(A, mul(n, -w0))].map(p => [...p, 1]), Object.assign({ shade: 0.42, inkW: 2.2, inkHeavy: 5, hatch: false, cast: false }, T)); }, E0 = [250, 800], H1 = [132, 772];
    ln(E0, H1, 9, 8, { fill: '#6b5641', shadow: '#231910', light: '#bfa483' }); for (let i = 0; i < 5; i++) f.stroke([lerp(E0, H1, 0.1 + i * 0.16), add(lerp(E0, H1, 0.2 + i * 0.16), [0, 2]), lerp(E0, H1, 0.3 + i * 0.16)], 2, i % 2 ? '#d3bb98' : '#231910', { op: 0.7 });
    // the head: one forged arc, square in section, drawn to a point, thickest at the eye where the haft goes through
    { const M = Q.spline([[222, 678], [244, 730], [256, 788], [272, 830], [304, 860]], 6), MS = Q.arcLen(M), ML = MS[MS.length - 1], ww = t => (t < 0.55 ? 1.5 + 13 * Math.pow(t / 0.55, 0.8) : 14.5 - 8 * (t - 0.55) / 0.45), e = (t, v) => { const z = Q.at(M, MS, ML * t); return add(z.p, mul(z.n, v * ww(t))); }, ts = Array.from({ length: 13 }, (_, i) => i / 12), T = { fill: '#77726c', shadow: '#2a2724', light: '#d6d0c4', shade: 0.3, maxShade: 9, inkW: 2.2, inkHeavy: 4.6, hatch: false, cast: false };
      const d = f.part([...ts.map(t => e(t, 1)), ...ts.slice().reverse().map(t => e(t, -1))].map((p, i) => (i === 0 || i === 25 ? [...p, 1] : p)), T); clipDraw(f, d, () => { f.flat([...ts.map(t => e(t, 0.1)), ...ts.slice().reverse().map(t => e(t, 1.2))], '#a8a298'); f.flat([...ts.map(t => e(t, -0.35)), ...ts.slice().reverse().map(t => e(t, -1.2))], '#2f2b28'); for (let i = 0; i < 9; i++) { const p = e(0.15 + f.r() * 0.7, f.r() * 1.6 - 0.8); f.stroke([p, add(p, [2, 6])], 2.4, i % 2 ? '#8a4a26' : '#e4ded2', { op: 0.7 }); } });
      f.stroke(ts.slice(0, 9).map(t => e(t, 0.12)), 1.8, '#efe9dc', { op: 0.9 });
      f.part([[236, 780], [274, 772], [282, 806], [244, 816]].map(p => [...p, 1]), Object.assign({}, T, { fill: '#5e5954' })); f.line([[240, 784], [272, 777]], 2.2, '#cfc8bb'); f.part([[266, 788], [284, 784], [288, 798], [270, 803]].map(p => [...p, 1]), { fill: '#8b7154', shadow: '#2c2015', light: '#cdb18c', shade: 0.4, maxShade: 5, inkW: 1.8, inkHeavy: 3.4, hatch: false, cast: false }); }
    f.part([[270, 826], [288, 822], [306, 834], [322, 844], [334, 860], [326, 874], [306, 872], [288, 862], [272, 846]], { fill: '#b7a5a8', shadow: '#5a4854', light: '#f6ecea', shade: 0.42, maxShade: 9, inkW: 2.2, inkHeavy: 4.6, hatch: false, cast: false }); for (const q0 of [[[280, 832], [296, 844], [302, 860]], [[296, 832], [310, 846], [314, 864]], [[284, 848], [300, 856], [318, 858]]]) f.stroke(q0, 3, INK, { op: 0.75 }); f.part([[256, 806], [282, 812], [300, 834], [290, 842], [270, 830]], { fill: '#57534f', shadow: '#1a1816', light: '#b9b3a8', shade: 0.3, inkW: 0, hatch: false, cast: false }); f.stroke([[300, 870], [298, 900], [303, 926]], 6, '#5a1612', { op: 0.85 });
    f.line([[142, 774], [138, 820], [150, 868], [140, 910]], 6.4, INK); f.line([[142, 774], [138, 820], [150, 868], [140, 910]], 3.4, '#a08a64'); for (const k of [-4, 1, 5]) f.line([[140, 910], [140 + k, 926]], 1.8, '#a08a64'); }

  // ================= the head: a sucker on the end of a tube, turned on us
  f.bone('head');
  { const c = [708, 330], A = 0.56, F = pts => pts.map(p => { const r = add(c, rot([p[0] * 78, p[1] * 128], A)); return p[2] ? [...r, 1] : r; }), one = p => F([p])[0], pol = (r, t) => one([Math.cos(t) * r, Math.sin(t) * r]), PI = Math.PI;
    // the lip: a fat ring of muscle, puckered, crusted
    const n = 26, lipO = Array.from({ length: n }, (_, i) => pol(1.2 + (i % 2) * 0.05 + f.r() * 0.03, i * 2 * PI / n)), d = f.part(lipO, { fill: WT[2], light: WT[2], shade: 0.1, inkW: 2.6, inkHeavy: 6.4, hatch: false, cast: false, gritOp: 0.2 });
    relief(f, d, E.bbox(lipO), [{ p: Array.from({ length: 25 }, (_, i) => pol(1.02, i * PI / 12)), r: Array(25).fill(25), h: 1 }, ...Array.from({ length: 20 }, (_, i) => ({ p: [pol(0.8, i * PI / 10 + 0.1), pol(1.02, i * PI / 10 + 0.12), pol(1.24, i * PI / 10 + 0.1)], r: [6, 8, 6], h: 0.7, add: true, k: -1 }))], ['#f6efe8', '#dcc9c4', '#b0979a', '#74636f', '#3c3546'], { step: 3, soft: 8, th: [0.92, 0.7, 0.4, 0.12], hatch: 9, hw: 2, hl: 15, noise: 0.05 });
    // the funnel, going down in steps to the throat
    for (const [r, k] of [[0.88, '#6d3b41'], [0.72, '#55292f'], [0.55, '#3d1b21'], [0.38, '#260f13'], [0.22, '#120607']]) { const o = Array.from({ length: 22 }, (_, i) => add(pol(r + (f.r() - 0.5) * 0.03, i * 2 * PI / 22), mul([-10, 4], (0.9 - r) * 1.6))); f.flat(o, k); f.line([...o, o[0]], r > 0.8 ? 3.4 : 2, INK, { op: 0.85 }); f.stroke(o.slice(3, 10), 5 * r, mix(k, '#d99a92', 0.5), { op: 0.7 }); }
    // the heat is a long way down: a dull red on the lower wall of the throat, no light in its middle
    { const g = add(c, [-14, 6]), w = (a, r) => add(g, rot([r, 0], a)); f.flat([w(0.3, 26), w(0.8, 34), w(1.4, 38), w(2.0, 36), w(2.6, 28), w(2.0, 24), w(1.4, 25), w(0.8, 22)], '#5a1f12', { op: 0.8 }); f.stroke([w(0.6, 31), w(1.1, 34), w(1.6, 34), w(2.2, 31)], 4.4, '#a8431b', { op: 0.7 }); f.stroke([w(1.0, 32), w(1.4, 33), w(1.8, 32)], 1.8, '#e08436', { op: 0.6 }); }
    for (let i = 0; i < 30; i++) { const t = i * PI / 15 + 0.05; f.stroke([add(pol(0.84, t), [-1, 0]), add(pol(0.6, t), [-5, 2]), add(pol(0.4, t), [-8, 3])], 3, '#2a1014', { op: 0.65 }); }   // folds running down it
    // the hooks: four rings of horn, each leaning to the throat, no two alike
    for (const [r, m, l, w, o1] of [[0.4, 9, 13, 5, 0.1], [0.56, 12, 18, 6.6, 0.3], [0.72, 15, 24, 8.6, 0], [0.89, 18, 30, 11, 0.17]]) for (let i = 0; i < m; i++) { const t = (i + o1 + (f.r() - 0.5) * 0.24) * 2 * PI / m, b = add(pol(r, t), mul([-10, 4], (0.9 - r) * 1.6)), ct = add(c, [-14, 6]), d1 = norm(sub(ct, b)), n1 = [-d1[1], d1[0]], ll = l * (0.78 + f.r() * 0.42) * (0.72 + 0.28 * Math.abs(Math.sin(t))), bend = (f.r() - 0.5) * 6 + 3, ch = f.r() < 0.08;
      f.flat(ell(b, w * 0.95, w * 0.8, t, 9), '#8e4e50'); f.line(ell(b, w * 0.95, w * 0.8, t, 9), 1.4, INK, { op: 0.75 });
      const tp = add(add(b, mul(d1, ch ? ll * 0.5 : ll)), mul(n1, bend)), o = [add(b, mul(n1, w * 0.62)), add(add(b, mul(d1, ll * 0.5)), mul(n1, w * 0.36 + bend * 0.2)), ...(ch ? [[...add(tp, mul(n1, 3)), 1], [...add(tp, mul(n1, -3)), 1]] : [[...tp, 1]]), add(add(b, mul(d1, ll * 0.45)), mul(n1, -w * 0.4 + bend * 0.2)), add(b, mul(n1, -w * 0.62)), add(b, mul(d1, -w * 0.4))];
      f.part(o, { fill: r > 0.6 ? '#dccfa9' : '#b7a67e', shadow: '#5e4c30', light: '#fffbe6', shade: 0.42, maxShade: 5, inkW: 1.6, inkHeavy: 2.8, hatch: false, cast: false }); f.line([add(b, mul(n1, 1)), add(add(b, mul(d1, ll * 0.6)), mul(n1, bend * 0.4))], 1.2, '#ffffff', { op: 0.75 }); }
    // threads of spit, freezing
    for (const [a, b] of [[4.4, 1.7]]) { const p = pol(0.9, a), r = pol(0.9, b), m = add(lerp(p, r, 0.5), [-4, 10]); f.line([p, m, r], 2.2, '#dfeef2', { op: 0.75 }); f.flat(ell(m, 2.6, 4, 0, 7), '#ffffff', { op: 0.9 }); }
    for (const t of [1.2, 1.5, 1.85, 2.2, 0.85]) Q.icicle(f, add(pol(1.2, t), [0, -5]), 24 + f.r() * 40, 10, { drop: f.r() < 0.4 }); for (let i = 0; i < 46; i++) { const p = pol(1.06 + f.r() * 0.18, PI * 1.05 + f.r() * PI * 0.8); f.stroke([p, add(p, [1, 5]), add(p, [0, 11])], 2.8, '#ffffff', { op: 0.92 }); }
    // feelers round the rim
    for (let i = 0; i < 11; i++) { const t = i * 0.57 + 0.3, p = pol(1.18, t), o = pol(1.44 + f.r() * 0.12, t + 0.1); f.stroke([p, lerp(p, o, 0.5), add(o, [0, 5])], 12, INK); f.stroke([p, lerp(p, o, 0.5), add(o, [0, 4])], 8, '#c4acac'); f.stroke([add(p, [1, -1]), add(lerp(p, o, 0.5), [1, -2])], 2.6, '#ffffff', { op: 0.8 }); } }

  // ================= the hole: broken ice before it, water boiling at its edge
  f.bone('crack');
  slab([[60, 1100], [40, 1040], [110, 1010], [190, 1026], [232, 1050], [226, 1100]], [[40, 1040], [110, 1010], [190, 1026], [160, 1044], [90, 1056]]); slab([[506, 1100], [520, 1040], [590, 1004], [690, 1030], [730, 1100]], [[520, 1040], [590, 1004], [690, 1030], [640, 1050], [570, 1056]]); slab([[190, 1100], [206, 1044], [270, 1030], [330, 1056], [346, 1100]], [[206, 1044], [270, 1030], [330, 1056], [280, 1066], [226, 1064]]); slab([[388, 1100], [400, 1054], [470, 1034], [540, 1060], [550, 1100]], [[400, 1054], [470, 1034], [540, 1060], [490, 1070], [430, 1070]]);
  { const o = [[-80, 1100], [-30, 1078], [80, 1070], [180, 1076], [300, 1070], [420, 1076], [560, 1068], [700, 1074], [800, 1082], [850, 1100], [760, 1112], [500, 1118], [240, 1118], [20, 1112]], d = f.part(Z(o), { fill: ICE[2], shadow: ICE[4], light: ICE[0], shade: 0.4, maxShade: 14, inkW: 2.6, inkHeavy: 6, hatch: false, cast: false, gritOp: 0.2 }); clipDraw(f, d, () => { f.flat(Z([[-80, 1060], [860, 1060], [860, 1088], [600, 1082], [300, 1086], [0, 1084], [-80, 1092]]), '#eef5f7'); });
    for (const p of [[[180, 1078], [230, 1072], [276, 1082], [330, 1074]], [[420, 1078], [480, 1070], [540, 1080]]]) split2(f, p, 8, { glowOp: 0.4, step: 18 });
    for (let i = 0; i < 20; i++) { const x = -20 + f.r() * 820, y = 1086 + f.r() * 20, s1 = 7 + f.r() * 15, r = [[-s1, 4], [-s1 * 0.5, -s1 * (0.5 + f.r() * 0.7)], [s1 * 0.2, -s1 * (0.8 + f.r() * 0.6)], [s1 * 0.8, -s1 * 0.3], [s1, 4]].map(p => add([x, y], p)); f.part(Z(r), { fill: ICE[1], shadow: ICE[3], light: '#ffffff', shade: 0.42, inkW: 1.9, inkHeavy: 3.8, hatch: false, cast: false }); f.flat(Z([r[1], r[2], lerp(r[2], [x, y], 0.5)]), '#ffffff', { op: 0.8 }); } }
  for (const [x, h, w] of [[214, 190, 34], [528, 220, 40]]) veil(f, [[[x - w, 1064], [x - w - 14, 1064 - h * 0.35], [x - w + 12, 1064 - h * 0.7], [x - w - 10, 1064 - h]], [[x + w, 1060], [x + w * 0.8, 1060 - h * 0.35], [x + w + 14, 1060 - h * 0.7], [x + w, 1060 - h * 1.05]]], { b: '#cfd8da', l: '#f4f8f7', s: '#a9b6bd', d: '#7d8f9b' }, { n: 14, w: 11, wave: 10, op: 0.5, fine: 0.5, fade: [0.08, 0.7] });
  return f;
}

module.exports = { heroes: [{ key: 'fissure_worm', name: 'Fissure Worm', tier: 'large', w: 900, h: 1100, flip: true, build: fissureWorm }] };
