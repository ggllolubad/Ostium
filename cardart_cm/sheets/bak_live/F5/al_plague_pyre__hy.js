'use strict';
// Plague Pyre (AB, 2026-12-23). A walled field outside a plague town, night. With a hay fork he feeds bedding and rags to a burning heap -> the green fumes that rise off the three foes behind it drift over the fire
// -> and catch from it, one after another: the first is a blaze over its head, the second is just taking, the third still only smokes. Layers: sky, town, wall, grass -> fumes behind -> foes -> burning fumes -> heap -> him, fork.
const K = require('../r2kit'), A = require('../parts_al'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), PV = require('../parts_pv'), Z = require('../parts_al6'), W = require('../parts_al7'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_plague_pyre', { land: [470, 440] }), lit = '#ffcf94', r = Z.rng(5);
  C.raw(`<rect x="-10" y="-10" width="1140" height="640" fill="${Z.lin(C, [0, 0], [0, 400], [[0, '#0e1424'], [0.6, '#24304c'], [1, '#4a5674']])}"/>`); for (let i = 0; i < 70; i++) C.raw(`<circle cx="${f(r() * 1120)}" cy="${f(r() * 230)}" r="${f(0.8 + r() * 1.5)}" fill="#e8f0ff" opacity="${f(0.4 + r() * 0.6)}"/>`);
  for (const [x, y, w] of [[120, 90, 170], [560, 60, 200], [1000, 120, 190]]) C.raw(`<path d="${A.ribD([[x - w, y + 8], [x - w * 0.3, y - 6], [x + w * 0.4, y + 4], [x + w, y - 6]], [2, 14, 17, 2], 40, 0.4, x)}" fill="#3a4664" opacity="0.6" ${Z.blur(C, 5)}/>`);
  W.townFar(C, 214, 620, 344, 150, { seed: 6 });
  C.raw(`<path d="M-10,352Q300,330 620,344T1130,336V420H-10Z" fill="#1a2430"/>`); Z.grass(C, 392, 640, { base: ['#4c5a50', '#10160e'], lite: '#8aa0a0', dark: '#0a0f0a', seed: 7 });
  Z.dryWall(C, -20, 1140, x => 356 + 5 * Math.sin(x / 90), () => 430, { seed: 8, k: 0.8, hz: '#1c2638', cols: ['#6c7484', '#5a6272', '#7c8494', '#4e5666', '#666a78'], course: 22 }); C.raw(`<rect x="-10" y="418" width="1140" height="26" fill="#0a0e0c" opacity="0.6" ${Z.blur(C, 7)}/>`);
  PV.halo(C, [470, 400], 440, 0.75, '#ff9a3c'); PV.halo(C, [800, 330], 330, 0.4, '#7ca070');
  // the fumes: off each hood and shoulder, up and over toward the fire
  const G = { body: '#7f9a34', shade: '#34460f', lite: '#dcec88', tear: 34, thin: 0.44, deep: 16, fx: 0.012, fy: 0.02 }, F = [[682, 550, 376], [846, 542, 368], [994, 534, 360]], gas = (q, w, sd, o = {}) => A3.gasMass(C, [A.ribD(q, w, 40, 0.3, sd)], { ...G, seed: sd, ...o });
  gas([[1000, 270], [1010, 190], [980, 110], [930, 74], [850, 84], [790, 70]], [24, 44, 44, 34, 24, 6], 5); gas([[848, 280], [856, 200], [826, 130], [770, 96], [700, 112]], [24, 44, 42, 36, 14], 9); gas([[682, 290], [688, 210], [656, 146], [590, 130], [520, 170], [480, 250]], [24, 42, 42, 36, 26, 12], 14);
  const FO = { L: [470, 380], lit, glow: 0.26 };
  Z.foe(C, F[2].slice(0, 2), F[2][2], { ...FO, k: 0.54, face: -1, bend: [0, 6, 14, 26, 34], head: -14, eyes: 'wide', seed: 5, back: { s: -0.7, el: [1074, 398], wr: [1082, 330], a: -76, kind: 'sword', L: 118 }, armN: [[980, 402], [964, 338], { hand: 'open', a: -14 }] });
  Z.foe(C, F[1].slice(0, 2), F[1][2], { ...FO, k: 0.54, face: -1, bend: [0, 0, -2, -4, -4], head: 2, eyes: 'wide', seed: 8, armF: [[790, 364], [768, 428], { hand: 'open', a: -14 }], back: { s: -0.7, el: [900, 392], wr: [906, 318], a: -84, kind: 'axe', L: 84, side: -1, W: 44 } });
  Z.foe(C, F[0].slice(0, 2), F[0][2], { ...FO, k: 0.54, face: -1, bend: [6, 4, 0, -4, -2], head: -12, eyes: 'wide', seed: 11, armF: [[622, 340], [600, 278], { hand: 'open', a: 0 }], armN: [[738, 352], [744, 272], { hand: 'open', a: -10, flip: true }] });
  // caught: the first all alight, the second along its edge, the third by a spark
  const t = (p, a, l, w, b, s) => A2.tongue(p, a, l, w, b, s);
  const fire = (sh, o = {}) => A2.tornFire(C, sh, o.hot || [], { warp: 24, r: [5, 12, 22], eat: 0.5, glow: 0.5, ...o }), up = (list, o) => fire(list.map(([x, y, l, w, a, b], i) => t([x, y], a, l, w, b, i + 3)), o);
  // where the first one's fume touches the flames it burns, up to its hood ...
  PV.halo(C, [610, 140], 170, 0.6, '#ff9a3c'); fire([A.ribD([[536, 176], [580, 146], [636, 140], [682, 158], [706, 196]], [12, 22, 26, 22, 8], 40, 0.36, 4), ...[[536, 170, 74, 15, -104, 16], [566, 150, 104, 18, -96, -18], [604, 138, 126, 20, -88, 18], [642, 138, 108, 18, -82, -16], [676, 154, 86, 16, -74, 18], [704, 182, 62, 13, -62, -14], [584, 156, 40, 13, 100, 10], [650, 156, 36, 12, 74, -10]].map(([x, y, l, w, a, b], i) => t([x, y], a, l, w, b, i + 3))], { seed: 6, r: [6, 14, 26] });
  // ... the second one's is just taking ...
  PV.halo(C, [786, 88], 100, 0.5, '#ff9a3c'); up([[746, 106, 50, 12, -102, 14], [772, 96, 72, 15, -92, -16], [802, 100, 60, 14, -82, 16], [828, 118, 42, 11, -68, -14], [764, 104, 26, 10, 170, 6], [804, 106, 24, 10, 8, -6]], { seed: 9 });
  // ... and a spark has reached the third's
  up([[884, 80, 30, 8, -98, 14], [902, 76, 40, 9, -84, -14]], { seed: 12, warp: 12, r: [3, 7, 13] });
  for (let i = 0; i < 40; i++) { const x = 400 + r() * 480, y = 20 + r() * 330; if (x > 610 && y > 170) continue; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(1 + r() * 2.2)}" fill="${i % 3 ? '#ffb040' : '#fff0b0'}" opacity="0.95"/>`); }
  // the heap: straw pallet, folded sheets, a bolster, rags
  const px = 452, py = 588; Z.shade(C, px, py + 4, 230, 20, 0.75); PV.halo(C, [px, 440], 280, 0.7, '#ff9434');
  // the fire itself: up out of the heap from behind, leaning toward the foes
  fire([A.ribD([[px - 130, 540], [px - 60, 440], [px, 400], [px + 80, 430], [px + 150, 540]], [40, 60, 70, 60, 40], 50, 0.24, 3), ...[[-140, 500, 120, 24, -100, 18], [-96, 450, 170, 30, -94, -18], [-44, 410, 210, 34, -88, 16], [14, 396, 236, 36, -80, -16], [66, 410, 200, 32, -74, 18], [112, 450, 150, 28, -72, -18], [156, 506, 104, 22, -74, 16]].map(([x, y, l, w, a, b], i) => t([px + x, y], a, l, w, b, i + 3))], { seed: 15, warp: 34, r: [8, 18, 34] });
  const st = { col: '#8c7a54', lite: '#dce4f4', dark: '#0c0a10' }, M = q => q.map(([x, y]) => [px + x, y]), wood = (a, b, w) => A.tube(C, M([a, Z.lerp(a, b, 0.5), b]), w, w, { col: '#7a5434', dark: '#160c06', lite: '#d8b890', w: 4.4 });
  wood([-84, 560], [-168, 416], 17); { const k = [px - 172, 408]; C.raw(`<circle cx="${k[0]}" cy="${k[1]}" r="14" fill="#8a6240" stroke="${INK}" stroke-width="4.4"/><circle cx="${k[0] - 4}" cy="${k[1] - 4}" r="4" fill="#e8d0b0"/>`); } wood([70, 540], [176, 436], 14); wood([20, 540], [206, 520], 14);
  // the straw pallet, doubled over and split
  W.clothLump(C, M([[-206, 596], [-200, 566], [-150, 520], [-84, 470], [-40, 462], [-14, 486], [10, 540], [30, 598]]), [M([[-180, 584], [-110, 540], [-40, 520]]), M([[-60, 474], [-34, 510], [-20, 560]])], { ...st, stripes: [0, 1, 2, 3, 4].map(i => ({ q: M([[-196 + i * 44, 600], [-150 + i * 34, 540 + i * 4], [-70 + i * 17, 466 + i * 8]]), c: '#4a5a80', w: 8 })), char: [M([[-210, 600], [-204, 568], [-172, 566], [-150, 600]])] });
  // a blanket flung over the other side, its corners down
  W.clothLump(C, M([[-30, 470], [20, 424], [66, 420], [104, 452], [140, 506], [196, 560], [208, 596], [170, 582], [150, 600], [96, 588], [64, 602], [20, 590], [-10, 540]]), [M([[30, 440], [54, 500], [52, 590]]), M([[70, 436], [104, 510], [120, 584]]), M([[92, 456], [140, 530], [180, 576]])], { ...st, col: '#84382e', t: 0.55, stripes: [{ q: M([[-10, 560], [60, 574], [130, 566], [196, 566]]), c: '#d8b078', w: 7 }], char: [M([[214, 600], [200, 556], [166, 548], [160, 604]]), M([[60, 606], [66, 576], [96, 572], [106, 604]])] });
  // a torn sheet, slid down the front
  W.clothLump(C, M([[-92, 476], [-54, 430], [0, 408], [42, 420], [48, 452], [22, 470], [32, 520], [8, 556], [-8, 514], [-28, 540], [-44, 500], [-74, 512]]), [M([[-40, 432], [-22, 470], [-26, 530]]), M([[4, 416], [10, 470], [10, 540]]), M([[-70, 460], [-58, 480], [-60, 506]])], { ...st, col: '#b4ac98', t: 0.5, char: [M([[12, 560], [-4, 530], [20, 516], [36, 534]])] });
  // a bolster on top, its end tied
  W.clothLump(C, M([[-112, 470], [-124, 446], [-112, 424], [-60, 402], [-6, 386], [14, 396], [18, 420], [4, 436], [-50, 456], [-94, 474]]), [M([[-98, 430], [-90, 448], [-94, 466]]), M([[-64, 410], [-54, 430], [-58, 450]]), M([[-10, 392], [2, 410], [-2, 432]])], { ...st, col: '#d0c8b0', t: 0.8, stripes: [{ q: M([[-120, 440], [-50, 416], [16, 402]]), c: '#4a5a80', w: 6 }, { q: M([[-116, 458], [-50, 436], [16, 416]]), c: '#4a5a80', w: 6 }], char: [M([[-130, 474], [-118, 440], [-98, 446], [-90, 480]])] });
  for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, x = px + s * (60 + r() * 140), y = 520 + r() * 76, a = (s > 0 ? 0 : 180) + (r() - 0.5) * 70, l = 16 + r() * 30; Z.line(C, [[x, y], [x + Math.cos(a * Z.D2) * l, y + Math.sin(a * Z.D2) * l]], 4, '#120d08'); Z.line(C, [[x, y], [x + Math.cos(a * Z.D2) * l, y + Math.sin(a * Z.D2) * l]], 1.9, '#c8b888'); }
  // the small blue tongues on it
  fire([[-196, 566, 56, 13], [-150, 516, 64, 15], [-104, 456, 80, 17], [-52, 410, 74, 16], [40, 420, 80, 17], [92, 446, 88, 17], [142, 506, 76, 16], [190, 556, 62, 14], [-60, 526, 44, 12], [36, 540, 50, 13], [96, 520, 46, 12], [-120, 566, 38, 11], [150, 584, 38, 11]].map(([x, y, l, w], i) => t([px + x, y + 8], -90 + (r() - 0.5) * 26, l, w, i % 2 ? 24 : -24, i + 2)), { seed: 18, warp: 16, r: [4, 9, 16], eat: 0.3 });
  // him: low behind the fork, a rag of sheet on its tines
  const a = [92, 236], b = [248, 356], u = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...u), at = d => [a[0] + u[0] / l * d, a[1] + u[1] / l * d], deg = Math.atan2(u[1], u[0]) / Z.D2;
  const R = Z.al(C, { torso: 10, head: 4, thigh_f: -26, shin_f: 14, thigh_n: 22, shin_n: 8 }, { foot: [150, 590], scale: 0.84, lit: { dx: 6, dy: 4, rim: '#ffd09a' } }, { n: { to: at(72), grip: deg + 180 }, f: { to: at(162), grip: deg + 180, front: true }, both: Q => W.yokeFork(Q, at(-4), b, 158, 1) }); R.put();
  // a torn sheet hung over the tines, their points out beyond it
  { const P = (d, o) => [at(l + d)[0] - u[1] / l * o, at(l + d)[1] + u[0] / l * o], a0 = P(74, -46), a1 = P(122, -44), b1 = P(126, 44), b0 = P(82, 44); W.clothLump(C, [a0, [(a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2 - 5], a1, P(130, 0), b1, [b1[0] + 6, b1[1] + 40], [b1[0] - 8, b1[1] + 72], [b1[0] - 22, b1[1] + 44], [b0[0] + 4, b0[1] + 78], [b0[0] - 12, b0[1] + 38], P(70, 6)], [[P(88, -38), P(92, 8), [b0[0] + 2, b0[1] + 56]], [P(112, -38), P(112, 14), [b1[0] - 10, b1[1] + 54]]], { col: '#c0b8a0', lite: '#fff4dc', dark: '#0c0a10', t: 0.6 }); }
  return C.svg(); };
