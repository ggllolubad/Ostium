'use strict';
// Clean the Lock. Close crop at the waist, seated. Chain: the Pursuivant sits with the crossbow across his lap (his far
// fist steadying its fore-end) -> a bodkin bolt's needle point held like a pick in his near fist -> prising a rusted,
// fouled bolt up out of the lock (the horn nut and its slot behind it) -> rust flakes and grit falling off it; two more
// fouled bolts already discarded on the bench beside him (all Fouled Bolts taken out).
// 3D: the bow lies across his thighs pointing right, seen a little from above so the tiller's top face, its groove and
// the nut show; drawn by me (fbar forms). Anchors: the far fist solved onto the fore-end, the near fist onto a point
// just above and behind the nut; the bodkin runs from that fist down to the slot under the fouled bolt's tail.
// Layers: figure (seated, bow hidden) -> bench edge and discarded bolts -> tiller, groove, nut -> fouled bolt -> bodkin ->
// fists over -> rust flakes.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_clean_the_lock', { land: [860, 120] });
  P.inkDefs(C);
  const s = 1.6, base = { thigh_n: -82, shin_n: 84, thigh_f: -82, shin_f: 84, torso: 14, head: 22 }, o = { at: [400, 470], scale: s, hide: ['crossbow'] };
  const R0 = A.hero(C, base, o), pv = R0.J('pelvis');
  // the bow across the lap: butt at his left, the nut in front of his belly, the fore-end out to the right
  const lap = [pv[0] + 60, pv[1] - 40], dir = [Math.cos(-8 * Math.PI / 180), Math.sin(-8 * Math.PI / 180)], n = [-dir[1], dir[0]];
  const T = (a, b = 0) => [lap[0] + dir[0] * a + n[0] * b, lap[1] + dir[1] * a + n[1] * b];
  const nut = T(120, -6);
  const rf = A.reach(C, base, 'f', T(330, -20), o, { ua: [-180, 180, 4], fa: [-150, 20, 4] });
  const rn = A.reach(C, rf.pose, 'n', [nut[0] - 30, nut[1] - 110], o, { ua: [-180, 180, 4], fa: [-150, 20, 4] });
  const R = A.hero(C, rn.pose, o); R.put();
  // the bench he sits on, its edge, and two fouled bolts discarded on it: rusted heads, bent, the vanes gone
  A.fbar(C, [[0, 560], [1120, 548]], 40, { pal: A.PAL.wood, t: 18, grain: 6, seed: 3 });
  for (const [x, y, a] of [[90, 548, -4], [180, 552, 6]]) A.bolt(C, [x + 150, y], [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)], 150, { w: 9, shaft: '#6a5038', vane: '#3a2a1a' });
  // the tiller with its groove, the nut, the prod off the right edge
  { const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12 - 0.5; pts.push(T(560 - 90 * Math.pow(Math.abs(t) * 2, 1.6), t * 520)); } A.fbar(C, pts, pts.map((_, i) => 26 - 10 * Math.abs(i / 6 - 1)), { pal: A.PAL.steel, t: 7, dents: 2, seed: 7 }); }   // the prod across the nose, bowed (its string off: unspanned for cleaning)
  A.fbar(C, [T(-180), T(200), T(600)], [70, 64, 58], { pal: A.PAL.wood, t: 18, grain: 8, seed: 5 });
  C.raw(`<path d="M${f(T(130, -6)[0])},${f(T(130, -6)[1])}L${f(T(620, -6)[0])},${f(T(620, -6)[1])}" stroke="#1a0e06" stroke-width="12" stroke-linecap="round"/>`);
  C.raw(`<ellipse cx="${f(nut[0])}" cy="${f(nut[1])}" rx="20" ry="15" fill="#d2c6a8" stroke="${INK}" stroke-width="2.4"/><path d="M${f(nut[0] - 10)},${f(nut[1] - 6)}q8,-6 18,0" stroke="#f4ead4" stroke-width="2" fill="none"/><rect x="${f(nut[0] - 4)}" y="${f(nut[1] - 16)}" width="8" height="12" fill="#3a2e20"/>`);
  // the fouled bolt: rusted orange-brown, its head crusted, its shaft dark and swollen, wedged in the groove at the nut
  // and being prised up (its tail lifted out of the slot)
  const fu = [Math.cos(-20 * Math.PI / 180), Math.sin(-20 * Math.PI / 180)], ftip = T(150, -20), fhead = [ftip[0] + fu[0] * 300, ftip[1] + fu[1] * 300];
  A.bolt(C, fhead, fu, 300, { w: 15, head: 'iron', shaft: '#6a4428', vane: '#3a2a1a', halo: 3 });
  // rust crusted on it: blistered orange-brown scabs along the shaft and over the head
  for (let i = 0; i < 12; i++) { const p = [ftip[0] + fu[0] * (40 + i * 22), ftip[1] + fu[1] * (40 + i * 22) + (i % 2 ? 3 : -3)], r = 5 + (i % 3) * 2, pp = []; for (let k = 0; k < 6; k++) { const t = k / 6 * Math.PI * 2; pp.push([p[0] + Math.cos(t) * r * (0.7 + 0.3 * Math.sin(k * 2.1 + i)), p[1] + Math.sin(t) * r * 0.6]); }
    C.raw(`<path d="M${pp.map(q => f(q[0]) + ',' + f(q[1])).join('L')}Z" fill="${i % 2 ? '#9a4e1c' : '#b8622a'}" stroke="#3a1a08" stroke-width="1.2"/>`); }
  // the bodkin: a long four-sided needle head on its shaft, held in his near fist, its point under the fouled bolt's tail
  const nf = R.fist('n'), pt = T(140, -14), d0 = [pt[0] - nf[0], pt[1] - nf[1]], dl = Math.hypot(...d0), du = [d0[0] / dl, d0[1] / dl];
  A.bolt(C, pt, du, dl + 120, { w: 10, head: 'silver', vane: '#e2d4ae', halo: 2 });
  R.over(['hand_n']); R.over(['hand_f']);
  // rust flakes falling: small flat chips of rust, irregular, with an edge and a lit face
  let z = 5; const rnd = () => ((z = (z * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 16; i++) { const c = [pt[0] + 10 + rnd() * 140, pt[1] + 20 + rnd() * 130], r = 4 + rnd() * 6, a = rnd() * 6, pts = []; for (let k = 0; k < 5; k++) { const t = a + k / 5 * Math.PI * 2, rr = r * (0.5 + rnd() * 0.6); pts.push([c[0] + Math.cos(t) * rr, c[1] + Math.sin(t) * rr * 0.6]); }
    C.raw(`<path d="${'M' + pts.map(p => f(p[0]) + ',' + f(p[1])).join('L')}Z" fill="${rnd() < 0.5 ? '#9a4e1c' : '#7a3a14'}" stroke="${INK}" stroke-width="1.2"/><path d="M${f(pts[0][0])},${f(pts[0][1])}L${f(pts[1][0])},${f(pts[1][1])}" stroke="#d8884a" stroke-width="1.2"/>`); }
  A.log('pv_clean_the_lock', `rf ${rf.d.toFixed(1)} rn ${rn.d.toFixed(1)} nut ${nut.map(Math.round)} head ${R.bbox('head').map(Math.round)}`);
  return C.svg();
};
