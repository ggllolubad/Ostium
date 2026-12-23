'use strict';
// Powder Charge (AA, 2026-12-23). The siege lines at dusk. He has fired the train (its burnt track runs back over the mud) and comes running at us, linstock in hand -> behind him the kegs go up under the foes' siege tower ->
// it breaks across the middle: the top half topples, foes are thrown off it. Layers: sky, castle, field -> top half, foes in the air -> fire -> lower half -> kegs -> gabions, train -> him.
const K = require('../r2kit'), A = require('../parts_al'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), PV = require('../parts_pv'), G1 = require('../parts_wo1'), Z = require('../parts_al6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const P = [756, 440], C = hy.card('al_powder_charge', { land: [740, 330] }), lit = '#ffc070', r = Z.rng(6);
  Z.sky(C, 392, ['#2a2e3a', '#6a4c44', '#d8905a'], { cl: '#3a2c30', op: 0.6, seed: 7, n: 9 }); PV.halo(C, P, 560, 0.55, '#ff9a40');
  // the besieged town on its hill, far off
  C.raw(`<path d="M-10,392V330L40,326V286H52V276H64V286H76V324L150,318V262H160V250H172V262H184V250H196V262H206V314L300,322V292H310V282H322V292H334V282H346V326L430,344L520,362L640,372V392Z" fill="#3a2c2c" stroke="#1c1414" stroke-width="3"/>`); for (const [x, y] of [[60, 304], [178, 284], [328, 306]]) C.raw(`<rect x="${x}" y="${y}" width="6" height="11" fill="#ffc060"/>`);
  C.raw(`<rect x="-10" y="384" width="1140" height="256" fill="${Z.lin(C, [0, 384], [0, 612], [[0, '#7a5a40'], [0.3, '#5a422e'], [1, '#231810']])}"/>`); C.raw(`<ellipse cx="${P[0]}" cy="492" rx="460" ry="92" fill="${Z.rad(C, [P[0], 492], 460, [[0, '#ffb050', 0.85], [0.5, '#e07a2c', 0.35], [1, '#e07a2c', 0]])}"/>`);
  // trenches: two dark cuts running across, their thrown-up lips
  const cut = (y, h, x0, x1, sd) => { const rr = Z.rng(sd), a = Array.from({ length: 14 }, (_, i) => [x0 + (x1 - x0) * i / 13, y + (rr() - 0.5) * 7 + 5 * Math.sin(i)]), b = a.map(([x, q]) => [x, q + h + (rr() - 0.5) * 6]); C.raw(`<path d="${smooth(a.map(([x, q]) => [x, q - h * 0.5]), false)}L${b[13].map(f)}${smooth(b.slice().reverse(), false).replace(/^M/, 'L')}Z" fill="#8a6848" stroke="#1c120a" stroke-width="3"/><path d="${smooth(a, false)}L${b[13].map(f)}${smooth(b.slice().reverse(), false).replace(/^M/, 'L')}Z" fill="#140c08"/>`); Z.line(C, b, 4, '#c08858', 0.7); };
  cut(412, 15, -20, 520, 4); cut(446, 22, -20, 430, 7); for (let i = 0; i < 11; i++) { const x = 20 + i * 36 + r() * 14; Z.poly(C, [[x, 410], [x + 26, 378 - r() * 10], [x + 31, 384 - r() * 6], [x + 9, 414]], '#6a4c30', 2.6); }
  for (let i = 0; i < 90; i++) { const t = r(), y = 480 + 130 * t, x = r() * 1120, z = 3 + 9 * t * r(); C.raw(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(z * 1.7)}" ry="${f(z * 0.7)}" fill="${r() < 0.5 ? '#1c120a' : '#9a7048'}" opacity="0.6"/>`); }
  // smoke behind it all, then the upper half going over
  A3.gasMass(C, [smooth([[560, 330], [540, 200], [600, 90], [700, 20], [860, -30], [1010, 20], [1100, 130], [1090, 290], [1000, 400], [800, 420]], true, 0.9)], { body: '#5a4438', shade: '#1a1210', lite: '#ffab5c', seed: 9, tear: 70, thin: 0.36, op: 0.95, ly: 1, lx: 0 });
  C.g('translate(808,240) rotate(-17)', X => Z.towerHalf(C, X, 'top', { w: 92, sd: 66, h: 158, seed: 5 }));
  // foes in the air, whole and armed
  const FO = { L: [P[0], 380], lit, glow: 0.34, rimW: 2.6, eyes: 'wide', shadow: false };
  const fall = (c, a, k, face, bend, o) => C.g(`translate(${c[0]},${c[1]}) rotate(${a})`, () => Z.foe(C, [0, 110 * k / 0.32], 220 * k / 0.32, { ...FO, k, face, bend, ...o }));
  fall([580, 150], -48, 0.3, -1, [16, 10, 0, -6, -14], { L: [40, 100], back: { sh: [-6, -44], el: [-44, -74], wr: [-50, -116], a: -96, kind: 'axe', L: 40, side: -1, haft: 9 }, armN: [[34, -10], [62, -44], { hand: 'open' }] });
  fall([996, 236], 28, 0.3, -1, [20, 12, 0, -8, -14], { L: [-60, 60], armF: [[44, -56], [52, -104], { hand: 'open' }], armN: [[-44, -14], [-66, -54], { hand: 'open', flip: true }] });
  // the fire: up through the break
  G1.boom(C, [P[0], P[1] - 40], 128, { a0: -176, a1: -4, seed: 7, smoke: false });
  C.g('translate(752,482)', X => Z.towerHalf(C, X, 'low', { w: 100, sd: 70, h: 172, seed: 8 }));
  const T = (x, y, a, l, w, b, s) => A2.tongue([x, y], a, l, w, b, s); A2.tornFire(C, [A.ribD([[660, 316], [730, 300], [800, 302], [880, 300]], [10, 26, 26, 8], 30, 0.3, 4), T(676, 312, -112, 90, 15, 24, 3), T(716, 304, -98, 120, 18, -24, 5), T(764, 300, -84, 104, 18, 24, 7), T(812, 304, -70, 128, 17, -24, 2), T(860, 306, -48, 96, 14, 22, 8)], [], { seed: 6, warp: 34, r: [5, 12, 24], cols: ['#c04c12', '#f09028', '#ffd060', '#fffbe4'], eat: 0.5, glow: 0.8 });
  // the kegs: four, in every stage of going off
  A2.tornFire(C, [A.ribD([[560, 516], [640, 512], [760, 516], [880, 512], [960, 518]], [4, 12, 16, 12, 4], 40, 0.3, 6), T(610, 490, -140, 110, 20, 22, 3), T(660, 480, -116, 90, 20, 22, 4), T(900, 484, -46, 110, 20, 22, 5), T(930, 494, -22, 90, 16, -22, 6), T(580, 500, -166, 80, 14, 20, 7)], [], { seed: 8, warp: 44, r: [6, 14, 26], cols: ['#c04c12', '#f09028', '#ffd060', '#fffbe4'], eat: 0.4, glow: 0.8 });
  G1.kegBurst(C, [596, 530], 0.72); G1.kegBurst(C, [752, 548], 0.82); G1.kegBurst(C, [902, 540], 0.76); G1.kegBurst(C, [676, 566], 0.86);
  G1.staves(C, [770, 420], [[-160, 210, 20, 60], [-146, 268, 70, 52], [-128, 206, 110, 56], [-24, 226, 30, 58], [168, 240, 40, 50], [-104, 330, 60, 44]], [[-168, 300, 30]], 13);
  // splintered beams from the break
  for (const [x, y, a, l] of [[560, 262, -30, 74], [620, 70, 70, 64], [950, 26, 24, 60], [960, 330, 12, 78]]) { const u = [Math.cos(a * Z.D2), Math.sin(a * Z.D2)], n = [-u[1], u[0]], q = (d, o) => [x + u[0] * d + n[0] * o, y + u[1] * d + n[1] * o]; Z.poly(C, [q(0, -7), q(l, -7), q(l + 16, -3), q(l + 4, 1), q(l + 20, 6), q(l, 7), q(0, 7), q(-14, 3), q(-4, 0), q(-18, -5)], '#8a6438', 3.6); Z.line(C, [q(2, -4), q(l - 4, -4)], 2.4, '#ffdc98', 0.8); }
  // near ground: gabions at the right, the burnt train running back to him
  Z.gabion(C, [1066, 606], 74, 128, { k: 0.7, lx: -1, seed: 5 }); Z.gabion(C, [966, 640], 70, 96, { k: 0.6, lx: -1, seed: 8 });
  const tr = [[650, 572], [572, 566], [500, 574], [430, 572], [380, 590], [330, 604]]; Z.line(C, tr, 15, '#120a06', 0.8, Z.blur(C, 3)); Z.line(C, tr, 6, '#0a0604', 0.95); for (let i = 0; i < 26; i++) { const q = PV.curve(tr, 26)[i]; C.raw(`<circle cx="${f(q[0] + (r() - 0.5) * 10)}" cy="${f(q[1] + (r() - 0.5) * 6)}" r="${f(1.4 + r() * 2.2)}" fill="${i < 12 ? '#ff9a3c' : '#7a6a5c'}"/>`); }
  for (const [x, y, s] of [[560, 564, 4], [474, 572, 7]]) PV.steamJet(C, [[x, y], [x - 8, y - 26], [x + 8, y - 54], [x - 6, y - 84]], 9, 22, { op: 0.4, seed: s, col: '#c8b8a8', cool: '#8a7a6c' });
  // him, running at us and past
  const R = Z.al(C, { torso: 20, head: -8, thigh_f: -44, shin_f: 30, thigh_n: 40, shin_n: 30, foot_n: 24 }, { at: [250, 398], scale: 0.94, mirror: true, lit: { dx: 7, dy: 3, rim: lit } }, { f: { to: [70, 344], grip: -106, held: X => A3.linstock(X, [94, 432], [36, 228], { w: 15, tail: 40 }) }, n: { to: [356, 398], hand: 'fist', turn: 10 } });
  R.put();
  // the match on the linstock flares, torn back by his run
  { const t = [24, 172]; PV.halo(C, t, 84, 0.7, '#ffb040'); A2.tornFire(C, [A2.tongue([t[0] - 2, t[1] + 14], -78, 92, 15, 24, 3), A2.tongue([t[0] + 8, t[1] + 12], -48, 70, 11, -24, 5), A2.tongue([t[0] - 8, t[1] + 8], -112, 46, 9, 20, 7), A2.tongue([t[0] + 10, t[1] + 14], -20, 44, 8, 18, 2)], [], { seed: 5, warp: 18, r: [3, 7, 12], cols: ['#c04c12', '#f09028', '#ffd060', '#fffbe4'], eat: 0.2, glow: 0.5 }); }
  return C.svg(); };
