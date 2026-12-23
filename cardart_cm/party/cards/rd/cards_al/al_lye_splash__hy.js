'use strict';
// Lye (AA, 2026-12-23, repaired). The yard of a soap boiler in the morning: kettles in a brick range, soap in its frames. From the right he tips a deep copper ladle of grey lye over the breastplate on a foe's chest -> where it runs the rust is scoured off and
// the iron with it: ragged holes with fizz on their edges, a rusty puddle under it. Layers: yard -> axe arm, foe -> straps, plate -> lye, fizz -> him, ladle.
const K = require('../r2kit'), A = require('../parts_al'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), PV = require('../parts_pv'), E3 = require('../parts_el3'), B5 = require('../parts_bm5'), G1 = require('../parts_wo1'), Z = require('../parts_al6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_lye_splash', { land: [410, 260] }), lit = '#ffe8bc', c = E3.cam(C, { v: [620, 236], H: 1.12, F: 520, L: [1.2, 2.6, 1.4], R: 9, warm: '#ffe6b4', cold: '#141210', amb: 0.42 }), r = Z.rng(5);
  Z.sky(C, 236, ['#8aa0a4', '#c8c8b0', '#f4e0b0'], { cl: '#fff4dc', op: 0.4, seed: 6 });
  // the yard's far side: a boarded drying shed with an open gallery, a tiled roof
  Z.poly(C, c.pt([[-9, 0, 0.7], [9, 0, 0.7], [9, 0, 6.4], [-9, 0, 6.4]]), '#3a342a', 1); c.tiled([-6, 0, 0.9], [12, 0, 0], [0, 0, 5.6], 26, 16, '#8a7c66', { seed: 8, vary: 0.2, jit: 0.16, hi: 0.3 });
  c.tiled([-1.9, 0, 6.2], [9, 0, 0], [0, 2.5, 0], 40, 1, '#7a6450', { brick: false, vary: 0.14, seed: 3 }); { const q = c.pt([[-2.2, 2.4, 6.0], [7.4, 2.4, 6.0], [7.0, 3.5, 7.4], [-1.8, 3.5, 7.4]]); Z.poly(C, q, '#7c4a34', 4); for (let i = 1; i < 7; i++) Z.line(C, [Z.lerp(q[0], q[3], i / 7), Z.lerp(q[1], q[2], i / 7)], 2, '#3a1e14', 0.7); }
  c.tiled([-9, 0, 6.3], [7.2, 0, 0], [0, 1.55, 0], 16, 7, '#8a7a64', { seed: 5, vary: 0.2 }); c.box(-9, -1.8, 1.5, 1.64, 6.2, 6.5, '#a08c70');
  for (const x of [0.2, 1.7, 3.2, 4.7]) c.box(x, x + 0.14, 0, 2.4, 6.05, 6.2, '#8a6a4a');
  // soap frames: wooden trays one on another, white slabs cut into bars standing in the top ones
  const frame = (x, z, n, sd) => { for (let j = 0; j < n; j++) c.box(x, x + 1.15, j * 0.2, j * 0.2 + 0.17, z, z + 0.62, j % 2 ? '#a07a4c' : '#8c683e'); const y = n * 0.2, rr = Z.rng(sd); for (let i = 0; i < 6; i++) if (rr() < 0.88) for (const zz of [0.34, 0.06]) c.box(x + 0.06 + i * 0.178, x + 0.19 + i * 0.178, y - 0.02, y + 0.19 + rr() * 0.02, z + zz, z + zz + 0.22, '#e8dcb8'); };
  frame(0.02, 4.4, 4, 3); frame(1.45, 4.1, 3, 6); frame(2.6, 3.5, 5, 9);
  Z.brickRange(C, c, -4.4, -0.55, 3.1, 0.92, [-3.5, -2.2, -1.12], { R: 0.46, seed: 4 });
  for (const [x, h, sd] of [[-3.5, 210, 3], [-2.2, 230, 7], [-1.12, 190, 11]]) { const p = c.P(x, 1.02, 3.4); PV.steamJet(C, [p, [p[0] + 14, p[1] - h * 0.35], [p[0] - 10, p[1] - h * 0.7], [p[0] + 26, p[1] - h]], 34, 70, { op: 0.34, seed: sd }); }
  PV.halo(C, [560, 300], 380, 0.4, '#ffeec8');
  // the foe
  const foot = [330, 612], M = Z.foe(C, foot, 566, { k: 0.82, face: 1, bend: [16, 6, -6, -12, 2], head: 20, L: [700, 120], lit, glow: 0.3, eyes: 'wide', seed: 6, back: { sh: [286, 236], el: [196, 250], wr: [168, 150], a: -98, kind: 'axe', L: 108, side: 1 }, armF: [[474, 366], [548, 330], { hand: 'open', a: -14 }] });
  // the breastplate: whole, on its chest, both straps over the shoulders
  const pp = [326, 252], ang = 5, tq = ang * Z.D2, q0 = (x, y) => [pp[0] + x * Math.cos(tq) - y * Math.sin(tq), pp[1] + x * Math.sin(tq) + y * Math.cos(tq)];
  require('../parts_bm').onRobe(C, M, () => { for (const q of [[q0(-64, 18), q0(-60, -24), q0(-72, -70)], [q0(54, 18), q0(48, -24), q0(56, -70)]]) A5s(C, q, 20); }); Z.lyePlate(C, pp, ang, 1);
  // the ladle: tipped, the lye over its lower lip, down on the plate
  const lad = Z.ladleSide(C, [470, 166], 56, 200, [930, 330], { w: 18 }), g1 = lad.at(276), g2 = lad.at(374), LY = { body: '#b2b3a4', low: '#8f8c78', lite: '#ffffff', deep: '#2c2a20', seed: 5 }, l = lad.lip;
  void LY; const lp = [l[0] + 3, l[1] - 9], hit = q0(66, 26);
  Z.clearRun(C, [lp, [l[0] - 16, l[1] + 4], [l[0] - 30, l[1] + 30], [hit[0] + 6, hit[1] - 14], hit], [19, 17, 11, 8, 10], { seed: 5, op: 0.92, body: '#c4cbb2', cool: '#5c6650' }); Z.clearRun(C, [[l[0] + 1, l[1] - 2], [l[0] - 6, l[1] + 18], [l[0] - 16, l[1] + 56], [l[0] - 20, l[1] + 96]], [7, 5, 3.6, 3], { seed: 8, brk: 0.5, drops: 3, body: '#c4cbb2' });
  for (const [q, w, b, sd] of [[[q0(44, 30), q0(26, 38), q0(20, 72), q0(22, 118)], [6, 6, 4, 2], 1, 3], [[q0(62, 156), q0(64, 190), q0(60, 236), q0(62, 290)], [6, 4, 3, 2.4], 0.6, 4], [[q0(27, 188), q0(29, 214), q0(26, 268)], [5, 3.4, 2.4], 0.62, 6], [[q0(78, 136), q0(82, 170), q0(80, 210)], [4, 2.6, 2], 0.6, 9]]) Z.clearRun(C, q, w, { seed: sd, brk: b, drops: 2 });
  Z.fizz(C, [q0(26, 30), q0(56, 18), q0(84, 28), q0(94, 56)], { n: 54, w: 10, z: 12, seed: 12, burst: 0 });
  // what has run off it: a rusty puddle on the flags, still working
  C.raw(`<path d="${smooth([[330, 604], [372, 592], [430, 594], [486, 588], [548, 596], [588, 606], [560, 622], [440, 626], [350, 620]], true, 0.9)}" fill="#a8906c" stroke="#3a2a1c" stroke-width="3.4" opacity="0.95"/><path d="${smooth([[370, 604], [430, 600], [500, 598], [556, 606], [500, 614], [410, 614]], true, 0.9)}" fill="#c0683022"/>`); Z.fizz(C, [[352, 604], [410, 598], [470, 602], [530, 598], [572, 606]], { n: 110, w: 12, z: 11, seed: 21 });
  const R = Z.al(C, { torso: 4, head: 2, thigh_f: -24, shin_f: 14, thigh_n: 16, shin_n: 8 }, { foot: [900, 612], scale: 0.9, mirror: true, lit: { dx: 5, dy: 4, rim: lit } }, { n: { to: g2, grip: lad.a }, f: { to: g1, grip: lad.a, front: true }, both: X => lad.haft(X) });
  R.put(); lad.bowl();
  return C.svg(); };
function A5s(C, q, w, torn) { Z.line(C, q, w + 7, INK); Z.line(C, q, w, '#5a3a22'); Z.line(C, q.map(p => [p[0], p[1] - w * 0.24]), 2.4, '#c89a68', 0.7); void torn; }
