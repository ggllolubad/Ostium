'use strict';
// Firedamp (AA, 2026-12-23). A coal drift, low and propped. A poisoned foe has burst: green fire stands out of its breast to the roof -> there the gas has caught and the fire runs away along the roof over the heads of the next three -> before us the
// canary's cage swings in the blast, and the Alchemist leans back from it behind his forearm. Layers: seam, sets -> three foes -> fire on the roof -> burst foe and its fire -> him -> near prop, cage.
const K = require('../r2kit'), A = require('../parts_al'), A2 = require('../parts_al2'), A5 = require('../parts_al5'), PV = require('../parts_pv'), G1 = require('../parts_wo1'), BM = require('../parts_bm'), Z = require('../parts_al6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const B = [560, 300], C = hy.card('al_firedamp', { land: B }), lit = '#c8f488', r = Z.rng(5), GF = { cols: ['#1c5a18', '#49a82c', '#b2ee5c', '#fbffdc'] }, T = (x, y, a, l, w, b, s) => A2.tongue([x, y], a, l, w, b, s);
  const D = Z.coalDrift(C, { L: [B[0] - 40, 190], col: '#a4dc58', R: 760 }), roof = D.roof;
  // one whole pit prop, clear of everybody: foot on the floor, its head out of the frame
  { const WD = { col: '#6e5436', dark: '#1a120a', lite: '#cfe08c', w: 4, lx: -1 }; Z.shade(C, 1086, 494, 40, 8, 0.7); A.tube(C, [[1086, 492], [1085, 290], [1082, -14]], 30, 27, WD); for (const y of [170, 300, 410]) Z.line(C, [[1078, y], [1080, y + 34], [1077, y + 60]], 2, '#1a120a', 0.6); }
  PV.halo(C, [B[0] - 60, 150], 420, 0.55, '#8ad040');
  const FO = { L: [B[0], 170], lit, glow: 0.3, eyes: 'wide', rimW: 3.6 };
  Z.foe(C, [90, 566], 366, { ...FO, k: 0.55, face: 1, bend: [-20, -14, -6, -4, -6], head: -6, seed: 9, back: { sh: [64, 292], el: [30, 322], wr: [26, 392], a: 84, kind: 'cleaver', side: 1 }, armN: [[144, 330], [162, 264], { hand: 'open' }] });
  Z.foe(C, [240, 576], 376, { ...FO, k: 0.55, face: 1, bend: [-2, -2, -2, 0, 0], head: 12, seed: 6, back: { sh: [212, 296], el: [172, 330], wr: [170, 398], a: 102, kind: 'axe', L: 64, side: -1, haft: 14 }, armN: [[296, 356], [308, 286], { hand: 'open' }] });
  Z.foe(C, [410, 586], 402, { ...FO, k: 0.6, face: 1, bend: [-26, -18, -8, -8, -14], head: -16, seed: 4, back: { sh: [374, 290], el: [338, 346], wr: [346, 412], a: 70, kind: 'sword', L: 92 }, armN: [[476, 330], [488, 256], { hand: 'open' }] });
  // the fire: out of the burst one's breast, up in a leaning body, over against the roof and away along it to the left edge, licking down over their heads
  const gl = (q, w, o) => C.raw(`<path d="${A.ribD(q, w, 50, 0.1, 3)}" fill="#7fd83a" opacity="${o}" ${Z.blur(C, 26)}/>`), run = [[552, 340], [566, 250], [558, 168], [506, 112], [410, 100], [300, 112], [190, 98], [80, 110], [-20, 100]], tg = [];
  for (let i = 0; i < 24; i++) { const x = 500 - i * 22 + r() * 12, t = i / 24; tg.push(T(x, roof(x) + 42, i % 3 ? 128 + r() * 40 : 102 + r() * 22, Math.min(x < 460 && x > 330 || x < 120 ? 62 : 200, (64 + r() * 92) * (1 - t * 0.2)), 12 + r() * 8, i % 2 ? 28 : -20, i)); }
  for (const [x, y, a, l, w2] of [[590, 118, -22, 130, 18], [600, 96, -8, 150, 15], [580, 150, -44, 100, 17]]) tg.push(T(x, y, a, l, w2, 22, x));
  gl(run, [80, 90, 96, 90, 84, 80, 74, 70, 60], 0.55);
  A2.tornFire(C, [A.ribD(run, [34, 26, 30, 36, 24, 30, 18, 24, 12], 80, 0.4, 4), ...tg], [], { ...GF, seed: 7, warp: 40, r: [6, 15, 34], eat: 0.45, glow: 0 });
  const M = Z.foe(C, [578, 600], 440, { ...FO, k: 0.68, face: -1, bend: [10, 8, 4, 16, 38], head: -22, eyes: 'wide', seed: 5, armF: [[500, 306], [478, 232], { hand: 'open', flip: true }], armN: [[668, 338], [700, 264], { hand: 'open' }] });
  const w = [548, 356]; { const rent = [[-28, -92], [-2, -106], [28, -94], [52, -66], [44, -30], [62, 4], [52, 50], [40, 80], [24, 74], [12, 116], [-2, 96], [-24, 82], [-38, 46], [-58, 14], [-46, -30]].map(([x, y]) => [w[0] + x, w[1] + y]); C.raw(`<g ${Z.rag(C, 26, 0.05, 5)}><path d="${smooth(rent, true, 0.7)}" fill="#050804" stroke="#050804" stroke-width="22" stroke-linejoin="round"/><path d="${smooth(rent, true, 0.7)}" fill="#2c6a1c" stroke="#5a2a0c" stroke-width="7"/><path d="${smooth(rent.map(p => Z.lerp(p, w, 0.12)), true, 0.7)}" fill="${Z.rad(C, w, 100, [[0, '#ffffff'], [0.4, '#dcff8c'], [0.8, '#5cb832'], [1, '#2c7a1c']])}"/></g>`); void M; void BM; }
  PV.halo(C, w, 130, 0.9, '#d8ff80'); A2.tornFire(C, [A.ribD([[w[0] + 2, w[1] + 56], [w[0] - 2, w[1]], [w[0] + 10, w[1] - 70], [w[0] + 12, w[1] - 150], [w[0] - 6, w[1] - 206], [w[0] - 62, w[1] - 248]], [12, 32, 27, 27, 33, 26], 60, 0.4, 5), ...[[-16, -30, -118, 130, 18, 24], [18, -40, -60, 110, 16, -24], [-14, -90, -128, 120, 18, -22], [26, -110, -52, 100, 15, 24], [-20, -150, -146, 110, 18, 22], [26, -180, -34, 120, 18, -22], [-24, 14, 164, 86, 16, 20], [24, 16, 12, 110, 17, -22], [-4, 44, 110, 64, 12, 18]].map(([x, y, a, l, z, b], i) => T(w[0] + x, w[1] + y, a, l, z, b, i + 3))], [], { ...GF, seed: 13, warp: 36, r: [6, 14, 28], eat: 0.4, glow: 0 });
  // rags of the robe and sparks thrown out
  for (const [x, y, z, a] of [[452, 412, 18, 0.4], [470, 466, 13, 1.4], [690, 396, 19, 2.4], [664, 460, 14, 0.8], [740, 350, 16, 1.8]]) Z.clod(C, x, y, z, a);
  for (let i = 0; i < 34; i++) { const a = r() * 6.283, d = 90 + r() * 220; if (w[0] + Math.cos(a) * d < 446 || w[1] + Math.sin(a) * d * 0.8 < 250) continue; C.raw(`<path d="M${f(w[0] + Math.cos(a) * d)},${f(w[1] + Math.sin(a) * d * 0.8)}l${f(Math.cos(a) * (6 + r() * 14))},${f(Math.sin(a) * (5 + r() * 11))}" stroke="${r() < 0.5 ? '#eaffb0' : '#8ad040'}" stroke-width="${f(1.6 + r() * 2)}" stroke-linecap="round"/>`); }
  // him
  const R = Z.al(C, { torso: -20, head: 16, thigh_f: -10, shin_f: 16, thigh_n: 26, shin_n: 10 }, { foot: [866, 604], scale: 0.82, mirror: true, lit: { dx: 7, dy: 2, rim: lit } }, { f: { to: [792, 142], hand: 'open', front: true, turn: 26 }, n: { to: [952, 372], hand: 'fist' } });
  R.put();
  C.raw(`<path d="M1002,-10V32" stroke="${INK}" stroke-width="8"/><path d="M1002,-10V32" stroke="#a89468" stroke-width="4"/>`);
  // the near set's post and cap, the cage on it
  Z.canaryCage(C, [1002, 24], 0.92, -14, {});
  return C.svg(); };
