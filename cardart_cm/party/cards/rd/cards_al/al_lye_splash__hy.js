'use strict';
// Lye (AA, 2026-12-23). The yard of a soap boiler in the morning: kettles in a brick range, soap standing in its frames. From the right he tips a long ladle of grey lye over a foe's rusted breastplate -> where it runs the rust goes and the
// straps with it: the plate has let go of one shoulder and slides down in froth, its shoulder piece and a lame already lie in the suds. Layers: yard -> axe arm, foe -> plate -> lye, froth -> his arms and ladle over the gap -> him.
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
  const foot = [330, 612], M = Z.foe(C, foot, 566, { k: 0.82, face: 1, bend: [16, 6, -6, -12, 2], head: 20, L: [700, 120], lit, glow: 0.3, eyes: 'wide', seed: 6, back: { sh: [286, 236], el: [196, 250], wr: [168, 150], a: -98, kind: 'axe', L: 108, side: -1 }, armF: [[474, 366], [548, 330], { hand: 'open', a: -14 }] });
  const pp = [326, 266], ang = 19, q0 = (x, y, k = 0.98) => { const t = ang * Z.D2; return [pp[0] + (x * Math.cos(t) - y * Math.sin(t)) * k, pp[1] + (x * Math.sin(t) + y * Math.cos(t)) * k]; };
  // the strap on the far side still holds, pulled tight over the shoulder; the near one has parted and hangs from the plate's corner
  A5s(C, [M.at(28.6, -0.62), M.at(26.6, -0.72), q0(-66, 14)], 18);
  Z.breastplate6(C, pp, ang, 0.98, { dir: 1, seed: 7, lames: 1 });
  A5s(C, [q0(64, 16), q0(86, 14), q0(100, 36), q0(98, 70)], 16, true); { const b = q0(82, 14); C.raw(`<rect x="${f(b[0] - 9)}" y="${f(b[1] - 13)}" width="18" height="26" rx="3" fill="none" stroke="${INK}" stroke-width="9" transform="rotate(20 ${f(b[0])} ${f(b[1])})"/><rect x="${f(b[0] - 9)}" y="${f(b[1] - 13)}" width="18" height="26" rx="3" fill="none" stroke="#e0b868" stroke-width="4.4" transform="rotate(20 ${f(b[0])} ${f(b[1])})"/>`); }
  // ladle: long, his two fists, its bowl tipped over the plate
  const g1 = [748, 276], g2 = [842, 300], u = [(g2[0] - g1[0]), (g2[1] - g1[1])], ul = Math.hypot(...u), at = d => [g1[0] + u[0] / ul * d, g1[1] + u[1] / ul * d], bowl = at(-262), lad = G1.ladle(C, at(210), bowl, 60, 205, { w: 19 });
  // its lower lame has let go and falls
  C.raw(`<path d="${smooth([[196, 472], [236, 462], [300, 488], [362, 530], [370, 556], [340, 560], [270, 530], [206, 508]], true, 0.6)}" fill="${Z.lin(C, [196, 480], [370, 550], [[0, '#3a261c'], [0.5, '#a08672'], [0.7, '#d0c4b4'], [1, '#6a4634']])}" stroke="${INK}" stroke-width="5"/>`); Z.line(C, [[214, 480], [290, 502], [352, 542]], 2.6, '#f0dcc0', 0.5);
  // the lye: out of the bowl, down on the plate's top, over it in one uneven sheet
  const lip = [lad.m[0] - 30, lad.m[1] + 44], LY = { body: '#b2b3a4', low: '#8f8c78', lite: '#ffffff', deep: '#2c2a20', seed: 5 }, rb = A.ribD, dr = A3.drip;
  const rr = A2.roundRun; void dr;
  void rr; const sheet = smooth([lip, [lip[0] - 24, lip[1] + 2], [lip[0] - 50, lip[1] + 24], q0(30, 6), q0(-6, 22), q0(-34, 30), q0(-52, 46), q0(-50, 74), q0(-40, 92), q0(-34, 122), q0(-24, 150), q0(-14, 172), q0(10, 180), q0(40, 178), q0(66, 168), q0(80, 140), q0(88, 104), q0(84, 66), q0(80, 34), [lip[0] - 22, lip[1] + 46], [lip[0] - 2, lip[1] + 16]], true, 0.75);
  A3.wetMass(C, [sheet], { ...LY, tear: 9, clear: 0.7, edge: 2 });
  for (const [q, w, c, o] of [[[q0(48, 44), q0(56, 90), q0(48, 130), q0(52, 170)], 9, '#ffffff', 0.55], [[q0(10, 44), q0(2, 84), q0(8, 126), q0(4, 168)], 6, '#ffffff', 0.4], [[q0(-30, 50), q0(-32, 84), q0(-20, 130), q0(-12, 164)], 5, '#b4581c', 0.6], [[q0(28, 50), q0(26, 100), q0(32, 168)], 6, '#a04c16', 0.5], [[q0(72, 60), q0(76, 110), q0(68, 150)], 5, '#a04c16', 0.5], [[q0(-10, 60), q0(-14, 110), q0(-4, 160)], 4, '#c87430', 0.5]]) Z.line(C, q, w, c, o, Z.blur(C, 1.6));
  Z.suds(C, [[q0(22, 12), q0(50, 2), q0(78, 14), q0(82, 40), q0(58, 54), q0(30, 48), q0(6, 40), q0(4, 22)], [q0(26, 158), q0(58, 150), q0(88, 158), q0(84, 190), q0(66, 216), q0(44, 200), q0(20, 186)], [q0(-18, 176), q0(8, 172), q0(14, 192), q0(-6, 204), q0(-24, 194)], [[286, 490], [318, 486], [350, 512], [344, 540], [312, 530], [284, 510]]], { seed: 6, z: [1.6, 6.4], rust: 0.9, dens: 2.4 });
  // on the flags: a heap of suds with the shoulder piece and a lame that came off first
  Z.shade(C, 470, 606, 150, 14, 0.6); B5.capPauldron(C, [548, 566], 24, 0.62); C.raw(`<path d="${smooth([[410, 588], [452, 552], [502, 556], [520, 582], [506, 594], [464, 580], [428, 600]], true, 0.6)}" fill="${Z.lin(C, [410, 0], [520, 0], [[0, '#4a3226'], [0.5, '#b0a294'], [1, '#6a4634']])}" stroke="${INK}" stroke-width="5"/>`);
  Z.suds(C, [[[356, 602], [392, 584], [436, 590], [476, 576], [512, 588], [556, 580], [604, 594], [622, 612], [560, 626], [440, 628], [360, 622]]], { seed: 9, z: [2, 8], rust: 0.8, dens: 1.9 }); Z.suds(C, [[[384, 520], [398, 516], [402, 532], [390, 538]], [[404, 556], [414, 552], [418, 566], [406, 568]]], { seed: 3, z: [1.6, 5], rust: 0.8 });
  for (const [x, y, z] of [[396, 480, 6], [388, 498, 4], [470, 250, 4], [452, 266, 5], [436, 288, 4], [462, 300, 3], [428, 226, 4]]) A.gobs(C, [[x, y, z, 1.3, 1.3]], { body: '#b2b3a4', lite: '#fff', deep: '#2c2a20' });
  const R = Z.al(C, { torso: 4, head: 2, thigh_f: -24, shin_f: 14, thigh_n: 16, shin_n: 8 }, { foot: [900, 612], scale: 0.9, mirror: true, lit: { dx: 5, dy: 4, rim: lit } }, { n: { to: g2, grip: 15 }, f: { to: g1, grip: 15, front: true }, both: () => lad.put() });
  R.put(); lad.bowl('#b8b9aa');
  return C.svg(); };
function A5s(C, q, w, torn) { Z.line(C, q, w + 7, INK); Z.line(C, q, w, '#5a3a22'); Z.line(C, q.map(p => [p[0], p[1] - w * 0.24]), 2.4, '#c89a68', 0.7); void torn; }
