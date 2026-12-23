'use strict';
// Quench (BA, 2026-12-23; the old picture kept). A water forge in the snow: the hearth glows in its open front, the wheel turns under its icicles. With long tongs in both hands he drives a red-hot bar into the stone trough
// -> the water boils round it and a great cloud of steam goes up. Layers: forge, wheel -> trough's back, water -> bar in the jaws -> him, tongs, hands -> boil -> trough's front -> steam.
const K = require('../r2kit'), A = require('../parts_al'), A2 = require('../parts_al2'), PV = require('../parts_pv'), Z = require('../parts_al6'), B = require('../parts_alb'), { hy, f, INK } = K;
module.exports = () => {
  const C = hy.card('al_quench', { land: [690, 470] }); B.hammerForge(C, { wc: [946, 300], R: 168 });
  const T = B.stoneTrough(C, 556, 852, 520, 78, 58, { q: 706 }); T.back();
  const TG = Z.tongs2(C, [556, 366], 34, { hands: [172, 176], spread: [-9, 13], jaw: 118, w: 11 }), e = TG.tip;
  // the bar: white-hot in the middle, its foot already under
  const bar = X => { PV.halo(X, [e[0] + 14, e[1] + 24], 120, 0.8, '#ffa040'); const p = [e[0] - 22, e[1] - 46], q = [712, 500]; for (const [w, c] of [[36, INK], [28, '#b8300c'], [20, '#f8781c'], [10, '#fff0b0']]) X.raw(`<path d="M${p.map(f)}L${q.map(f)}" stroke="${c}" stroke-width="${w}" stroke-linecap="${w === 36 ? 'square' : 'butt'}"/>`); };
  const R = Z.al(C, { torso: 14, head: 12, thigh_f: -22, shin_f: 10, thigh_n: 18, shin_n: 8 }, { foot: [262, 598], scale: 0.9, lit: { dx: 5, dy: 4, rim: '#ffd0a0' } }, { n: { to: TG.h[1], grip: TG.a[1] }, f: { to: TG.h[0], grip: TG.a[0], front: true }, both: X => { TG.draw(X); } });
  // steam: out of the trough behind the bar, up and over
  const steam = (q, w0, w1, op, seed, licks = []) => PV.steamJet(C, q, w0, w1, { op, seed, col: '#fbfaf4', cool: '#b4c4cc', hot: '#ffd8a8', licks });
  steam([[716, 486], [700, 400], [740, 300], [706, 190], [736, 60], [720, -30]], 40, 92, 1, 4, [[0.3, 80, 40], [0.55, 90, -46]]); steam([[676, 486], [650, 390], [672, 300], [628, 210], [650, 120]], 22, 52, 0.7, 12);
  bar(C); R.put(); TG.hot(C); T.boil(); T.front();
  for (const [q, w0, w1, o, k] of [[[[664, 494], [640, 452], [660, 400], [636, 350]], 9, 22, 0.5, 7], [[[752, 494], [776, 440], [760, 380], [790, 320]], 11, 28, 0.55, 9]]) steam(q, w0, w1, o, k);
  for (const [x, y, k] of [[642, 446, 1], [622, 474, 0.7], [782, 452, 1.1], [806, 474, 0.7], [798, 424, 0.6]]) C.raw(`<path transform="translate(${x},${y}) scale(${k})" d="M0,-9Q6,0 0,5Q-6,0 0,-9Z" fill="#dceaf0" stroke="#3a5060" stroke-width="2"/>`);
  void A; void A2; return C.svg(); };
