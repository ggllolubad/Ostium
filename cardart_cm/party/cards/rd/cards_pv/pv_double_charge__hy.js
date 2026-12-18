'use strict';
// Double Charge. Reversed close crop from above. Chain: the Pursuivant (mirrored, cropped at the right: shoulder, both
// fists) holds the bow level before him -> one bolt already lies in the tiller's groove -> his far fist forces a second
// bolt in beside it, pressing it down by its tail -> iron grinds on iron where the two heads bind at the groove's mouth:
// bright scrape marks on both heads, a short spray of orange sparks, the groove's edge splintering (+6, but a Fouled Bolt).
// 3D: seen from above and in front, so the tiller's top face and its groove show as a band; the two bolts lie side by
// side, the second riding up on the first's edge. Bolts different: the first plain iron with leather vanes, the second
// a broad head with pale feather vanes. Drawn by me from the measured near fist; the far fist solved onto the second
// bolt's tail.
// Layers: figure (bow hidden) -> prod (behind) -> tiller with groove -> bolt 1 -> bolt 2 -> scrape and sparks -> splinters
// -> far fist over bolt 2's tail -> near fist over the stock.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_pv'), X = require('../parts_ex'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('pv_double_charge', { land: [300, 160] });
  P.inkDefs(C);
  const s = 2.0, o = { at: [1120, 610], scale: s, mirror: true, hide: ['crossbow'] };
  const R0 = A.hero(C, {}, o), fn = R0.fist('n');
  // the tiller runs from the near fist to the left and a little up
  const dir = [-Math.cos(14 * Math.PI / 180), -Math.sin(14 * Math.PI / 180)], n = [-dir[1], dir[0]];
  const T = (a, b = 0) => [fn[0] + dir[0] * a + n[0] * b, fn[1] + dir[1] * a + n[1] * b];
  const tail2 = T(240, 30);
  const rf = A.reach(C, {}, 'f', [tail2[0] + 6, tail2[1] - 14], o, { ua: [-180, 180, 4], fa: [-150, 20, 4] });
  const R = A.hero(C, rf.pose, o); R.put();
  const PRx = 880;
  // the prod across the tiller's nose, seen from above: a steel bar spanning the card, bowed back
  { const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12 - 0.5, a = PRx - 150 * Math.pow(Math.abs(t) * 2, 1.6); pts.push(T(a, t * 560)); } A.fbar(C, pts, pts.map((_, i) => 30 - 10 * Math.abs(i / 6 - 1)), { pal: A.PAL.steel, t: 8, dents: 2, seed: 5 }); }
  // the tiller: its top face (lit) with the groove down its middle, its near side face in shade
  A.fbar(C, [T(-60), T(400), T(PRx + 30)], [110, 104, 96], { pal: A.PAL.wood, t: 22, grain: 9, seed: 6 });
  C.raw(`<path d="M${f(T(0, 0)[0])},${f(T(0, 0)[1])}L${f(T(PRx, 0)[0])},${f(T(PRx, 0)[1])}" stroke="#1a0e06" stroke-width="30" stroke-linecap="round"/><path d="M${f(T(0, -13)[0])},${f(T(0, -13)[1])}L${f(T(PRx, -13)[0])},${f(T(PRx, -13)[1])}" stroke="#b08a62" stroke-width="2" opacity="0.8"/>`);
  // bolt 1 in the groove (plain iron, dark leather vanes), bolt 2 forced in beside it, riding up on its edge
  const b1 = A.bolt(C, T(PRx - 40, -8), dir, 560, { w: 16, head: 'iron', vane: '#5a3a22', halo: 2 });
  A.bolt(C, T(PRx - 110, 24), dir, 560, { w: 16, head: 'broad', vane: '#e2dcd0', shaft: '#c09a64', halo: 2 });
  // where the heads bind: scrape marks bright on both, sparks thrown up and out, the groove's lip splintered
  const bind = T(PRx - 150, 10);
  for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { const p = T(PRx - 170 + i * 14, 8 + k * 10); C.raw(`<path d="M${f(p[0])},${f(p[1])}l${f(dir[0] * 14)},${f(dir[1] * 14)}" stroke="#ffffff" stroke-width="1.6" opacity="0.9"/>`); }
  A.sparks(C, bind, [-n[0] * 0.6 - dir[0] * 0.4, -n[1] - 0.4], 74, { n: 15, sp: 75, seed: 4 });
  X.woodChip(C, T(PRx - 160, 70), 30, 0.9); X.woodChip(C, T(PRx - 120, 90), -20, 0.7);
  { const a = T(PRx - 200, 36), b = T(PRx - 90, 36); C.raw(`<path d="M${f(a[0])},${f(a[1])}L${f(A.lerp2(a, b, 0.3)[0])},${f(A.lerp2(a, b, 0.3)[1] + 8)}L${f(A.lerp2(a, b, 0.6)[0])},${f(A.lerp2(a, b, 0.6)[1] + 2)}L${f(b[0])},${f(b[1] + 10)}" stroke="#e0c08a" stroke-width="4" fill="none"/>`); }
  R.over(['hand_f']); R.over(['hand_n']);
  A.log('pv_double_charge', `rf ${rf.d.toFixed(1)} fn ${fn.map(Math.round)} ff ${R.fist('f').map(Math.round)} bind ${bind.map(Math.round)}`);
  return C.svg();
};
