'use strict';
// Chime (EF, 2026-12-23). An instrument maker's loft by day. With a small brass hammer he has struck a stand of six hanging tubes; each rings with another course -> the rings of sound go out one behind another and through the foe, the first still at the tubes, the widest about it.
// EV1, 23 Dec: plain C shavings; lightning and shadow on the robe redrawn (parts_el24).
// VC, 23 Dec: the widest wave is open and breaks on his breast (a closed ring round him was a loop of rope); a wave of shadow is two arcs of smoke.
// Drawn with him at the left, turned over at the end. Anchor: hammer on the first tube. Layers: loft -> rings' far sides -> foe -> rings' near sides -> stand -> him -> hammer, hand.
const N = require('../parts_el28'), X = require('../parts_el17'), { E9, K, A, PV, M, hy, G, lerp, foe10, him7 } = X;
const N9 = require('../parts_el29'); // VD, 23 Dec: effects by course
const N30 = require('../parts_el30'); // VF, 23 Dec: no blunt ice blocks, pointed crystals out of one bank of rime
const N31 = require('../parts_el31'); // WA, 23 Dec: the wave of water or slime is ropes and splash in one body; the ring of shadow closed
module.exports = (course = 'fire') => N30.frost30(() => {
  const C = hy.card('el_strike_the_ring', { land: [760, 300], course }), cl = M.CC[course][3], c = N.shavings24(C, () => X.luthierLoft(C)), z = 2.42, k2 = M.NEXT[course], k3 = M.NEXT[k2], k4 = M.NEXT[k3];
  X.feet(C, c, -1.3, z); X.feet(C, c, 1.5, z);
  const S = X.chimes12(C, c, { x0: -0.62, x1: 0.34, z, h: 1.86, knock: 5 }); S.frame(); const T = S.tubes();
  const F0 = [1.5, z], fp = c.P(...[1.5, 0, z]), ax = (x, y) => [fp[0] + x, fp[1] + y];
  const R = [[course, ax(50, -286), 78, 176, 20, 6], [k2, ax(-138, -288), 44, 122, 16, 8], [k3, ax(-222, -286), 26, 80, 12, 11]];
  const wv = (p, rx, ry, g0, g1) => Array.from({ length: 6 }, (_, i) => { const g = (g0 + (g1 - g0) * i / 5) * Math.PI / 180; return [p[0] + Math.cos(g) * rx, p[1] + Math.sin(g) * ry]; }), P0 = ax(-112, -196), half = (k, p, rx, ry, w, s, b) => { if (k === 'toxin' && k === k2) { if (!b) N31.ringSlime31(C, p, rx, ry, 8.5, { seed: s }); } else if (k !== 'void') N.ring24(C, k, p, rx, ry, w, b ? 'back' : 'front', { seed: s }); else if (!b) N31.nightRing31(C, p, rx, ry, w * 0.62, { seed: s }); };   // WA, 23 Dec: a ring of shadow is closed all round (two arcs were two black strips)
  for (const v of R.slice(1)) half(...v, true); 
  const F = foe10(C, c, F0, { L: [560, 280], lit: cl, glow: 0.4, bend: [-8, 0, 14, 36, 50], dy: [0, 0, 4, 12, 18], face: -1, head: -12, eyes: 'wide', seed: 5, back: { arm: [[78, -232], [150, -258], [168, -350]], sword: [-66, 150, 11] }, far: { sh: [0, -236], el: [-58, -166], wr: [-70, -92], hand: 'fist' } });
  const h = F.at(17.4, 0.3); void h; F.eyes();
  F.solid(() => {  for (const v of R.slice(1)) half(...v, false); });
  const wet = course === 'toxin' || course === 'water'; M.light(C, course, ax(-34, -196), 150, 0.6); { const q1 = wv(P0, 96, 206, -84, -4), q2 = wv(P0, 96, 206, 80, 8); if (course === 'lightning') q1[5] = q2[5] = ax(-16, -198); if (wet) N31.breakWet31(C, course, P0, 96, 206, 18, { seed: 6, R: 58 }); else if (course === 'void') N31.night31(C, [...q1, ...q2.slice(0, -1).reverse()], 25, { seed: 6, prof: [0.16, 0.5, 0.85, 0.66, 1.05, 0.9, 1.3, 1.15, 0.7, 0.95, 0.6, 0.72, 0.3, 0.1], shreds: 16, stars: 40 }); else if (course === 'frost') { N31.frostThrow31(C, q1, 15, { seed: 6 }); N31.frostThrow31(C, q2, 12, { seed: 9 }); } else { N.arc28(C, course, q1, 25, { seed: 6 }); N.arc28(C, course, q2, 21, { seed: 9 }); } } if (course === 'lightning') { const p = ax(-16, -198); PV.halo(C, p, 60, 1, '#c8beff'); C.raw(`<circle cx="${G(p[0])}" cy="${G(p[1])}" r="8" fill="#fff" filter="url(#soft)"/>`); F.solid(() => { N.bolt24(C, [p, [p[0] + 26, p[1] + 14], [p[0] + 74, p[1] - 4]], 4.6, { seed: 5, w0: 0.6, step: 10, forks: [[0.4, 1, 0.4]] }); }); } else if (course === 'frost') N31.cluster30(C, ax(12, -190), 60, { seed: 6, g: -66, n: 13, clip: false }); else if (!wet) F.solid(() => N.land28(C, course, F, ax(6, -194), 46, { seed: 6, g: 180, a: -8 }));
  [course, k2, k3, k4, M.NEXT[k4], M.NEXT[M.NEXT[k4]]].forEach((k, i) => { M.light(C, k, T[i].at(0.6), 40, 0.5); });
  const hp = T[0].at(0.24), m = him7(C, c, [-1.3, z], { torso: 8, head: 2 }, { course, bag: true, lit: { rim: cl } }, (at, s) => ({ n: { to: [hp[0] - 92, hp[1] + 34], grip: -22, bend: 1, len: 1.05 }, f: { to: [at[0] + 40 * s, at[1] - 60 * s], bend: 1 } }));
  m.draw(); const w = m.wr_n, d = X.ang(w, [hp[0] - 26, hp[1] + 8]), u = [Math.cos(d), Math.sin(d)], n = [-u[1], u[0]], hd = [hp[0] - 26, hp[1] + 8];
  A.tube(C, [[w[0] - u[0] * 30, w[1] - u[1] * 30], w, hd], 9, 7, { col: '#a87c4a', dark: '#2a180c', lite: '#f0cc94', w: 3 });
  C.g(`translate(${G(hd[0])},${G(hd[1])}) rotate(${G(d / X.D2)})`, C2 => { C2.raw(`<path d="M-9,-20H9L11,-14V14L9,20H-9L-11,14V-14Z" fill="#c8963a" stroke="${X.INK}" stroke-width="3.6" stroke-linejoin="round"/><path d="M-6,-16H0V16H-6Z" fill="#ffeeb0" opacity="0.8"/><path d="M-11,-12H11M-11,12H11" stroke="#4a2c0c" stroke-width="2.4"/>`); });
  m.top('n'); m.eye(); m.veins('n'); M.light(C, course, [hp[0] - 6, hp[1]], 44, 1); for (const [a, l] of [[-150, 26], [-118, 34], [-84, 24], [150, 22]]) { const v = [Math.cos(a * X.D2), Math.sin(a * X.D2)]; X.ln(C, [[hp[0] - 4 + v[0] * 20, hp[1] + v[1] * 20], [hp[0] - 4 + v[0] * (20 + l), hp[1] + v[1] * (20 + l)]], 3, '#fff6dc', 0.9); }
  PV.flipCard(C); return C.svg();
});
module.exports.courses = true;
