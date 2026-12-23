'use strict';
// Plague Pyre (AB, 2026-12-23). A walled field outside a plague town, night. With a hay fork he feeds bedding and rags to a low heap that burns with small blue tongues -> the green fumes that rise off the three foes behind it drift over the fire
// -> and catch from it, one after another: the first is a blue blaze over its head, the second is just taking, the third still only smokes. Layers: sky, town, wall, grass -> fumes behind -> foes -> burning fumes -> heap -> him, fork.
const K = require('../r2kit'), A = require('../parts_al'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), PV = require('../parts_pv'), Z = require('../parts_al6'), W = require('../parts_al7'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_plague_pyre', { land: [470, 440] }), lit = '#a8c4ff', r = Z.rng(5);
  C.raw(`<rect x="-10" y="-10" width="1140" height="640" fill="${Z.lin(C, [0, 0], [0, 400], [[0, '#0e1424'], [0.6, '#24304c'], [1, '#4a5674']])}"/>`); for (let i = 0; i < 70; i++) C.raw(`<circle cx="${f(r() * 1120)}" cy="${f(r() * 230)}" r="${f(0.8 + r() * 1.5)}" fill="#e8f0ff" opacity="${f(0.4 + r() * 0.6)}"/>`);
  for (const [x, y, w] of [[120, 90, 170], [560, 60, 200], [1000, 120, 190]]) C.raw(`<path d="${A.ribD([[x - w, y + 8], [x - w * 0.3, y - 6], [x + w * 0.4, y + 4], [x + w, y - 6]], [2, 14, 17, 2], 40, 0.4, x)}" fill="#3a4664" opacity="0.6" ${Z.blur(C, 5)}/>`);
  W.townFar(C, 214, 620, 344, 150, { seed: 6 });
  C.raw(`<path d="M-10,352Q300,330 620,344T1130,336V420H-10Z" fill="#1a2430"/>`); Z.grass(C, 392, 640, { base: ['#4c5a50', '#10160e'], lite: '#8aa0a0', dark: '#0a0f0a', seed: 7 });
  Z.dryWall(C, -20, 1140, x => 356 + 5 * Math.sin(x / 90), () => 430, { seed: 8, k: 0.8, hz: '#1c2638', cols: ['#6c7484', '#5a6272', '#7c8494', '#4e5666', '#666a78'], course: 22 }); C.raw(`<rect x="-10" y="418" width="1140" height="26" fill="#0a0e0c" opacity="0.6" ${Z.blur(C, 7)}/>`);
  PV.halo(C, [470, 420], 420, 0.55, '#4a78e8'); PV.halo(C, [800, 330], 330, 0.4, '#7ca070');
  // the fumes: off each hood and shoulder, up and over toward the fire
  const G = { body: '#7f9a34', shade: '#34460f', lite: '#dcec88', tear: 34, thin: 0.44, deep: 16, fx: 0.012, fy: 0.02 }, F = [[660, 548, 372], [834, 540, 366], [1004, 532, 360]], gas = (q, w, sd, o = {}) => A3.gasMass(C, [A.ribD(q, w, 40, 0.3, sd)], { ...G, seed: sd, ...o });
  gas([[1000, 300], [1010, 200], [980, 120], [900, 78], [820, 86]], [26, 52, 46, 34, 10], 5); gas([[836, 300], [846, 200], [812, 130], [740, 96], [670, 110]], [26, 48, 44, 34, 12], 9); gas([[664, 310], [668, 220], [640, 150], [580, 140]], [26, 46, 40, 16], 14);
  const FO = { L: [470, 380], lit, glow: 0.26 };
  Z.foe(C, F[2].slice(0, 2), F[2][2], { ...FO, k: 0.54, face: -1, bend: [0, 4, 8, 14, 18], head: -8, eyes: 'wide', seed: 5, back: { el: [1078, 356], wr: [1068, 268], a: -84, kind: 'cleaver', side: 1 }, armN: [[958, 394], [926, 344], { hand: 'open', a: -10 }] });
  Z.foe(C, F[1].slice(0, 2), F[1][2], { ...FO, k: 0.54, face: -1, bend: [0, 0, -2, -4, -4], head: 2, eyes: 'wide', seed: 8, armF: [[784, 308], [776, 244], { hand: 'open', a: 0 }], front: { el: [874, 410], wr: [904, 350], a: -70, kind: 'axe', L: 84, side: 1, W: 44 } });
  Z.foe(C, F[0].slice(0, 2), F[0][2], { ...FO, k: 0.54, face: -1, bend: [6, 4, 0, -4, -2], head: -12, eyes: 'wide', seed: 11, armF: [[606, 330], [584, 262], { hand: 'open', a: 0, flip: true }], armN: [[706, 380], [744, 318], { hand: 'open', a: -20, flip: true }] });
  // caught: the first all alight, the second along its edge, the third by a spark
  const t = (p, a, l, w, b, s) => A2.tongue(p, a, l, w, b, s);
  gas([[1010, 214], [990, 168], [960, 140]], [18, 26, 12], 21, { thin: 0.5 });
  W.blueFire(C, [A.ribD([[640, 214], [646, 170], [628, 134], [572, 128], [516, 176]], [22, 34, 34, 28, 12], 40, 0.3, 4), t([660, 180], -84, 120, 20, 22, 3), t([626, 150], -98, 130, 22, -20, 5), t([586, 134], -108, 100, 18, 18, 7), t([548, 150], -122, 80, 15, -20, 8), t([674, 214], -68, 84, 15, 20, 9), t([520, 180], 140, 60, 12, 20, 4), t([690, 244], -58, 54, 11, -16, 6), t([632, 226], -130, 56, 12, 16, 2)], { seed: 6, at: [610, 150], R: 220, k: 0.7, hot: [A.ribD([[640, 190], [626, 148], [584, 138]], [6, 14, 8], 30, 0.2, 3)] });
  W.blueFire(C, [A.ribD([[676, 118], [724, 100], [772, 112], [806, 146]], [12, 20, 20, 8], 40, 0.3, 7), t([700, 108], -104, 70, 13, 18, 3), t([738, 100], -86, 84, 15, -18, 5), t([776, 112], -74, 62, 12, 18, 7), t([808, 146], -60, 44, 9, 16, 4)], { seed: 9, at: [740, 104], R: 130, k: 0.6 });
  W.blueFire(C, [A.ribD([[838, 88], [868, 78], [896, 80]], [6, 11, 5], 30, 0.3, 3), t([854, 82], -98, 40, 8, 16, 3), t([880, 78], -80, 46, 9, -16, 5)], { seed: 12, at: [866, 78], R: 70, k: 0.6, warp: 16 });
  for (let i = 0; i < 26; i++) { const x = 500 + r() * 400, y = 30 + r() * 190; C.raw(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(1 + r() * 2.2)}" fill="#cfe2ff" opacity="0.9"/>`); }
  // the heap: straw pallet, folded sheets, a bolster, rags
  const px = 452, py = 588; Z.shade(C, px, py + 4, 230, 20, 0.75); PV.halo(C, [px, 470], 260, 0.55, '#5a8cff');
  W.blueFire(C, [[-150, 470, 70], [-96, 420, 90], [-30, 384, 104], [44, 392, 92], [104, 440, 88], [156, 486, 66]].map(([x, y, l], i) => t([px + x, y + 40], -90 + x * 0.06, l + 34, 20, i % 2 ? 20 : -20, i + 3)), { seed: 15, warp: 22 });
  const st = { col: '#8c7a54', lite: '#d8e0f0', dark: '#0c0a10' };
  W.clothLump(C, [[-190, 586], [-178, 530], [-120, 508], [0, 512], [120, 502], [186, 532], [196, 588], [0, 598]].map(([x, y]) => [px + x, y]), [[[px - 160, 552], [px - 40, 562], [px + 150, 548]]], { ...st, stripes: [-140, -90, -40, 10, 60, 110, 160].map(x => ({ q: [[px + x, 500], [px + x * 1.06, 600]], c: '#4c5c7c', w: 9 })), char: [[[px - 196, 590], [px - 190, 556], [px - 150, 572], [px - 120, 596]], [[px + 200, 590], [px + 190, 540], [px + 150, 560], [px + 130, 596]]] });
  W.clothLump(C, [[-140, 516], [-134, 476], [-84, 452], [-8, 452], [16, 484], [10, 518], [-60, 524]].map(([x, y]) => [px + x, y]), [[[px - 122, 494], [px - 60, 484], [px, 496]], [[px - 100, 512], [px - 40, 504], [px + 6, 510]]], { ...st, col: '#a8a294' });
  W.clothLump(C, [[-4, 512], [4, 470], [44, 448], [110, 456], [146, 490], [150, 516], [70, 524]].map(([x, y]) => [px + x, y]), [[[px + 16, 492], [px + 70, 478], [px + 130, 498]]], { ...st, col: '#7c3c34', char: [[[px + 150, 520], [px + 146, 480], [px + 112, 474], [px + 96, 510]]] });
  W.clothLump(C, [[-86, 462], [-92, 434], [-60, 412], [10, 402], [56, 414], [66, 444], [50, 464], [-20, 468]].map(([x, y]) => [px + x, y]), [[[px - 70, 446], [px - 10, 436], [px + 50, 446]], [[px - 80, 432], [px - 66, 444], [px - 74, 456]]], { ...st, col: '#c4bca4' });
  for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, x = px + s * (60 + r() * 140), y = 520 + r() * 76, a = (s > 0 ? 0 : 180) + (r() - 0.5) * 70, l = 16 + r() * 30; Z.line(C, [[x, y], [x + Math.cos(a * Z.D2) * l, y + Math.sin(a * Z.D2) * l]], 4, '#120d08'); Z.line(C, [[x, y], [x + Math.cos(a * Z.D2) * l, y + Math.sin(a * Z.D2) * l]], 1.9, '#c8b888'); }
  // the small blue tongues on it
  W.blueFire(C, [[-176, 540, 50, 12], [-128, 486, 58, 13], [-74, 440, 66, 14], [-22, 416, 70, 15], [30, 414, 64, 14], [70, 456, 62, 13], [122, 470, 58, 13], [172, 534, 54, 12], [-40, 508, 44, 11], [28, 516, 46, 11], [100, 524, 40, 10], [-104, 528, 38, 10]].map(([x, y, l, w], i) => t([px + x, y + 8], -90 + (r() - 0.5) * 30, l, w, i % 2 ? 24 : -24, i + 2)), { seed: 18, warp: 16, r: [4, 8, 14], eat: 0.3 });
  // him: low behind the fork, a rag of sheet on its tines
  const a = [104, 330], b = [292, 432], u = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...u), at = d => [a[0] + u[0] / l * d, a[1] + u[1] / l * d], deg = Math.atan2(u[1], u[0]) / Z.D2;
  const R = Z.al(C, { torso: 14, head: -4, thigh_f: -26, shin_f: 14, thigh_n: 22, shin_n: 8 }, { foot: [150, 590], scale: 0.84, lit: { dx: 6, dy: 4, rim: '#a8c8ff' } }, { n: { to: at(56), grip: deg + 180 }, f: { to: at(150), grip: deg + 180, front: true }, both: Q => W.pitchFork(Q, at(-10), b, 72) }); R.put();
  return C.svg(); };
