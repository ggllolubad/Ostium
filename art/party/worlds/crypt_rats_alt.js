// The abbey's crypt, the second pack of Crypt Rats, redrawn to stand beside the first (2026-12-23, to art/process/GRADING.md).
// The same rats (crypt_rats.js), another corner: a plain parish coffin that slid off its broken shelf, head still up on the
// stone, its lid pushed back behind it. One old grey rat, blind on this side, keeps the high end; one comes down the boards head
// first, hind feet turned back to hold on as a rat's do; one looks out at the foot; one creeps along the floor on its belly;
// one sits up and eats, the bread in both hands. Bones as before. Built facing right.
'use strict';
const K = require('../kit');
const Q = require('./kit_foe2');
const { rat, COATS } = require('./crypt_rats');
const { E, INK, foeBase } = K;
const { add, sub, mul, lerp, rot, mix, ell, Fig, norm } = E;
const { clip, tube, fold } = Q;
const GY = 790;

function build() {
  const f = new Fig(foeBase(9711, { shadowTint: '#261c14', mud: '#2a2016', groundY: GY, grimeY: 730 })), S = f.o.seed;
  const EL = Q.dye('#6d5236', { d: '#2d2014', l: '#a98a5e', dd: '#150e08' }), WAX = '#ddd0aa', LIN = Q.dye('#a79a7c');
  const elm = (o = {}) => Object.assign({ fill: EL.c, shadow: EL.d, light: EL.l, shade: 0.16, maxShade: 14, inkW: 1.7, inkHeavy: 3.6, hatch: false, tex: 'wood' + S, texOp: 0 }, o);
  const stone = (o = {}) => Object.assign({ fill: '#5f584d', shadow: '#25211c', light: '#9c927f', shade: 0.3, maxShade: 12, inkW: 1.6, inkHeavy: 3.4 }, o);
  const quad = (a, b, c, d) => (u, v) => lerp(lerp(a, b, u), lerp(d, c, u), v), hard = p => p.map(q => [...q, 1]);
  // boards run the length of the coffin: grain, joints, knots, worm
  const boards = (P, n, seams, k = 1) => {
    for (let i = 0; i < n; i++) { const v = (i + 0.5) / n + (f.r() - 0.5) * 0.02, b = f.r() * 6; f.line([0, 0.17, 0.34, 0.5, 0.67, 0.84, 1].map(u => P(u, v + 0.011 * Math.sin(u * 7 * k + b))), 1 + f.r(), i % 3 ? EL.dd : EL.l, { op: 0.4 }); }
    for (const v of seams) { f.line([P(0, v), P(1, v)], 3, INK, { op: 0.9 }); f.line([P(0, v + 0.018), P(1, v + 0.018)], 1.5, EL.l, { op: 0.5 }); }
    for (let i = 0; i < 22 * k; i++) { const q = P(f.r(), f.r()); f.flat(ell(q, 1.3, 1.1, 0, 6), '#100a06', { op: 0.75 }); }
  };
  const knot = q => { for (const r of [3, 6, 10]) f.line(ell(q, r * 1.7, r * 0.7, 0.25, 10).concat([add(q, rot([r * 1.7, 0], 0.25))]), 1.2, EL.dd, { op: 0.6 }); };
  f.joint('box', [300, 770]); f.bone('box');
  f.flat(ell([296, 789], 272, 12, 0, 22), '#120c08', { op: 0.55 });

  // ---- the broken shelf stone the head end still rests on
  const sl = f.part([[34, 716], [70, 700], [150, 698], [226, 716], [236, 742], [222, 762], [230, 788], [40, 790], [28, 756]], stone());
  clip(f, sl, () => { f.flat([[30, 718], [70, 700], [150, 698], [228, 718], [200, 726], [110, 716], [56, 726]], '#a89d88', { op: 0.6 }); f.flat([[24, 762], [240, 752], [240, 800], [24, 800]], '#17130f', { op: 0.5 }); f.stroke([[96, 700], [88, 724], [100, 746], [90, 772], [96, 790]], 3, INK); f.line([[100, 716], [94, 730], [104, 748]], 1.4, '#a89d88', { op: 0.6 }); for (let i = 0; i < 40; i++) { const q = [30 + f.r() * 205, 704 + f.r() * 84]; f.line([q, add(q, [4 + f.r() * 7, (f.r() - 0.5) * 6])], 1.3, i % 2 ? '#15110d' : '#a89d88', { op: 0.45 }); } });

  // the coffin: head end up on the stone, foot on the floor. T near rim, F far rim, B near bottom. The shoulder is the kink
  const T = [[86, 556], [204, 604], [474, 652]], F = [[136, 516], [268, 532], [512, 612]], B = [[94, 682], [208, 738], [456, 786]], BF = [494, 748];

  // ---- the lid, pushed off the far side and leaning there: a plank hexagon seen from its underside edge
  { const L = [[176, 520], [226, 452], [330, 446], [540, 530], [566, 574], [520, 616]], P = quad([200, 470], [560, 540], [540, 640], [180, 540]), d = f.part(hard(L), elm({ fill: mix(EL.c, '#000', 0.24) }));
    clip(f, d, () => { boards(P, 16, [0.3, 0.64]); f.flat([[170, 530], [300, 520], [530, 610], [520, 640], [180, 560]], EL.dd, { op: 0.5 }); knot([420, 516]); });
    f.part(hard([[226, 452], [330, 446], [540, 530], [566, 574], [574, 566], [546, 520], [332, 435], [222, 442]]), elm({ fill: mix(EL.c, EL.l, 0.22), maxShade: 4, inkHeavy: 2.6 }));
    // a tin plate with its cross, rubbed gilt, nailed on crooked; the name scratched under it is gone
    { const c = [322, 492], R = p => p.map(q => add(c, rot(mul(q, 0.86), 0.2))), d = f.part(R([[-27, -29], [26, -29], [28, 20], [0, 34], [-28, 20]]), { fill: '#4d4740', shadow: '#1c1815', light: '#978c7b', shade: 0.32, maxShade: 6, inkW: 1.5, inkHeavy: 2.6, hatch: false, castOp: 0.5 });
      clip(f, d, () => { for (let i = 0; i < 14; i++) f.flat(ell(add(c, [-24 + f.r() * 48, -24 + f.r() * 50]), 2 + f.r() * 5, 2 + f.r() * 3, f.r(), 7), i % 2 ? '#7a4826' : '#26201b', { op: 0.5 }); });
      f.flat(R([[-4, -22], [5, -22], [4, -9], [17, -9], [17, 0], [4, -1], [5, 22], [-4, 23], [-4, 0], [-16, 0], [-16, -9], [-4, -8]]), '#a3854a', { stroke: INK, sw: 1.6 }); f.line(R([[-2, -20], [-2, -7], [-14, -7]]), 1.5, '#e0c47c', { op: 0.8 }); f.flat(R([[-4, 8], [5, 6], [5, 15], [-4, 14]]), '#5b513f', { op: 0.8 });
      for (const q of [[-22, -24], [21, -24], [0, 28]]) f.rivet(R([q])[0], 2.6, '#6d665c'); }
    for (const [x, y, h] of [[372, 456, 15], [390, 463, 26], [410, 471, 11]]) { f.part([[x - 7, y + 3], [x - 7, y - h], [x, y - h - 3], [x + 7, y - h + 1], [x + 8, y + 6]], { fill: WAX, shadow: '#7f6c46', light: '#fff4d2', shade: 0.4, maxShade: 5, inkW: 1.4, inkHeavy: 2.4, cast: false, hatch: false }); f.line([[x, y - h - 2], [x + 2, y - h - 9]], 2, '#140c08'); }
    f.part([[362, 455], [420, 474], [424, 484], [414, 494], [408, 482], [398, 480], [396, 500], [389, 498], [386, 474], [374, 470], [370, 482], [364, 478]], { fill: WAX, shadow: '#7f6c46', light: '#fff4d2', shade: 0.34, maxShade: 5, inkW: 1.4, inkHeavy: 2.6, cast: false, hatch: false, k: 0.8 }); }
  // the inside, seen over the near rim: dark, a tide of old straw and shroud
  f.part(hard([T[0], F[0], F[1], F[2], T[2], T[1]]), { fill: '#1c130c', shadow: '#0a0604', light: '#3a2818', shade: 0.2, inkW: 1.8, inkHeavy: 3, hatch: false });
  { const rim = (a, b, o) => { const n = [2, -11]; f.part(hard([a, b, add(b, n), add(a, n)]), elm(Object.assign({ maxShade: 4, inkHeavy: 2.6 }, o))); }; rim(T[0], F[0]); rim(F[0], F[1], { fill: mix(EL.c, '#000', 0.12) }); rim(F[1], F[2], { fill: mix(EL.c, '#000', 0.12) }); }
  for (let i = 0; i < 34; i++) { const q = [300 + f.r() * 170, 606 + f.r() * 30]; f.line([q, add(q, rot([14 + f.r() * 16, 0], -0.7 + f.r() * 1.5))], 1.8, i % 3 ? '#8a7142' : '#3a2a16', { op: 0.85 }); }

  // ---- the old one at the high end
  { const h = rat(f, 1, { c: COATS.grey, sp: [[96, 534], [96, 482], [130, 446], [174, 446], [198, 460]], w: [90, 100, 84, 64, 56], head: { at: [220, 474], a: 0.34, s: 90, ear: -0.35 }, tail: [[84, 556], [52, 572], [30, 610], [40, 650], [22, 690], [30, 726]], hind: [[98, 516], [146, 530], [112, 554], [158, 566]], hw: 84, fore: [[182, 480], [196, 528], [206, 566], [224, 584]], foreF: [[192, 476], [218, 516], [232, 540], [250, 548]], mange: [[1.7, 0.2, 12]] });
    f.bone('rat_1_head'); f.flat(h(ell([0.2, -0.13], 0.045, 0.036, 0.3, 10)), '#9a9a90', { stroke: '#2a211a', sw: 1.4 }); f.line(h([[0.17, -0.15], [0.21, -0.15]]), 1.4, '#d8d6c8', { op: 0.8 }); f.line(h([[0.12, -0.24], [0.2, -0.13], [0.25, 0.0]]), 1.8, '#3a1a16');          // blind: milk over the eye, the old cut through it
    for (let i = 0; i < 16; i++) { const q = h([[0.36 + f.r() * 0.22, -0.08 + f.r() * 0.12]])[0]; f.line([q, add(q, [-6, 3])], 1.5, '#cfc7b4', { op: 0.7 }); } }

  // ---- the one looking out at the foot, over the boards
  rat(f, 3, { c: COATS.brown, sp: [[430, 676], [428, 640], [440, 606], [464, 584], [482, 580]], w: [60, 70, 68, 60, 54], piv: [444, 632], head: { at: [502, 576], a: -0.3, s: 86, ear: -0.55, open: 0.18 }, tail: null, fore: [[462, 612], [470, 634], [480, 640], [484, 654]], foreF: [[476, 604], [496, 616], [504, 616], [512, 624]] });

  // ---- the near side: two boards' run meeting at the shoulder, and the foot board
  f.bone('box');
  const P1 = quad(T[0], T[1], B[1], B[0]), P2 = quad(T[1], T[2], B[2], B[1]), P3 = quad(T[2], F[2], BF, B[2]);
  { const d = f.part(hard([T[0], T[1], B[1], B[0]]), elm({ fill: mix(EL.c, '#000', 0.2), inkHeavy: 4 })); clip(f, d, () => { boards(P1, 14, [0.36, 0.7], 0.6); f.flat([P1(0, 0.6), P1(1, 0.72), P1(1, 1), P1(0, 1)], EL.dd, { op: 0.45 }); f.flat([P1(0, 0), P1(0.3, 0), P1(0.18, 1), P1(0, 1)], EL.dd, { op: 0.35 }); }); }
  { const d = f.part(hard([T[1], T[2], B[2], B[1]]), elm({ inkHeavy: 4.2 })); clip(f, d, () => { boards(P2, 20, [0.36, 0.7], 1.3); f.flat([P2(0, 0.8), P2(1, 0.84), P2(1, 1), P2(0, 1)], EL.dd, { op: 0.5 }); f.flat([P2(0, 0), P2(1, 0), P2(1, 0.1), P2(0, 0.07)], EL.l, { op: 0.4 }); knot(P2(0.86, 0.5)); knot(P2(0.42, 0.86));
      for (let i = 0; i < 46; i++) { const q = P2(f.r(), 0.05 + f.r() * 0.9); f.line([q, add(q, [6 + f.r() * 12, 1 + f.r() * 4])], 1.2, i % 2 ? '#1a100a' : '#c5a271', { op: 0.5 }); } }); }
  { const d = f.part(hard([T[2], F[2], BF, B[2]]), elm({ fill: mix(EL.c, EL.l, 0.2), inkHeavy: 3.6 })); clip(f, d, () => { boards(P3, 10, [0.52], 0.4); f.flat([P3(0, 0.72), P3(1, 0.72), P3(1, 1), P3(0, 1)], EL.dd, { op: 0.5 }); }); }
  // rim thickness catches the light; square nails; the split where it hit the floor
  f.part(hard([T[0], T[1], T[2], add(T[2], [-1, 9]), add(T[1], [0, 10]), add(T[0], [0, 9])]), elm({ fill: mix(EL.c, EL.l, 0.35), maxShade: 3, inkW: 1.4, inkHeavy: 2.2, cast: false }));
  for (const q of [P1(0.08, 0.2), P1(0.08, 0.55), P1(0.92, 0.2), P1(0.92, 0.86), P2(0.03, 0.2), P2(0.03, 0.54), P2(0.97, 0.2), P2(0.97, 0.52), P2(0.97, 0.86)]) { f.flat(hard([add(q, [-3, -3]), add(q, [3, -2.4]), add(q, [2.6, 3]), add(q, [-3, 2.6])]), '#3a342e', { stroke: INK, sw: 1.2 }); f.stroke([add(q, [0, 4]), add(q, [1, 14]), add(q, [0, 24])], 2.6, '#5e3418', { op: 0.6 }); }
  { const s0 = P2(1, 0.62), c = [s0, P2(0.93, 0.66), P2(0.88, 0.63), P2(0.8, 0.68), P2(0.87, 0.7), P2(0.94, 0.75), P2(1, 0.74)]; f.flat(c, '#0c0705', { stroke: INK, sw: 1.8 }); f.line([c[4], c[5], c[6]], 2, '#c5a271', { op: 0.8 }); }
  // shroud dragged out over the near rim, its hem bitten to lace
  { const w = [[352, 626], [380, 622], [424, 636], [440, 646], [438, 668], [430, 690], [424, 676], [417, 700], [408, 684], [401, 708], [392, 690], [384, 714], [376, 688], [368, 694], [362, 668], [356, 650]].map(q => add(q, [-6, 2])), d = f.part(w, { fill: LIN.c, shadow: '#4e4534', light: '#d8ccab', shade: 0.34, maxShade: 9, inkW: 1.4, inkHeavy: 2.6, hatch: false, k: 0.8 }); clip(f, d, () => { for (const [x, l, t] of [[368, 60, 9], [388, 74, 10], [408, 62, 9], [424, 44, 7]]) fold(f, [[x, 630], [x + 3, 630 + l * 0.5], [x - 3, 630 + l]], t, LIN, {}); f.flat([[340, 622], [440, 640], [440, 652], [340, 636]], '#d8ccab', { op: 0.35 }); f.flat([[366, 668], [380, 660], [392, 672], [384, 690], [370, 688]], '#6b4a30', { op: 0.4 }); }); }
  // their fingers over the foot board
  f.bone('rat_3'); for (const [x, y] of [[476, 646], [499, 622]]) for (const u of [-5, 0, 5]) { const q = [x + u, y - u * 0.9]; f.line([add(q, [0, -4]), add(q, [1, 9])], 5, INK); f.line([add(q, [0, -4]), add(q, [1, 8])], 3, '#b98778'); }

  // ---- coming down the boards, head first
  rat(f, 2, { c: COATS.black, sp: [[196, 544], [222, 547], [258, 572], [286, 606], [296, 628]], w: [80, 98, 90, 68, 58], head: { at: [306, 652], a: 0.96, s: 92, ear: -0.5 }, tail: [[184, 536], [158, 554], [144, 594], [152, 636], [136, 664], [146, 690]], hind: [[218, 564], [252, 598], [208, 602], [168, 590]], hw: 82, fore: [[272, 638], [252, 676], [264, 702], [276, 722]], foreF: [[292, 628], [330, 640], [352, 658], [370, 674]] });

  // ---- what has been spilled
  f.bone('box');
  const bone = (a, b, w) => { const n = norm(sub(b, a)), k = [-n[1], n[0]]; for (const [e, g] of [[a, -1], [b, 1]]) for (const s of [-1, 1]) f.flat(ell(add(e, add(mul(k, s * w * 0.48), mul(n, g * w * 0.16))), w * 0.6, w * 0.5, 0, 9), '#c0b390', { stroke: INK, sw: 1.7 }); const t = tube([a, lerp(a, b, 0.5), b], [w * 1.1, w * 0.72, w * 1.1]), d = f.part(t.poly, { fill: '#c9bc98', shadow: '#5e5138', light: '#efe4c4', shade: 0.36, maxShade: 4, inkW: 1.4, inkHeavy: 2.4, cast: false, hatch: false }); clip(f, d, () => { for (let i = 0; i < 5; i++) { const q = t.at(0.2 + f.r() * 1.6, f.r() - 0.5); f.line([q, add(q, mul(n, 8))], 1, '#5e5138', { op: 0.6 }); } }); };
  bone([232, 782], [312, 772], 12); bone([500, 772], [560, 784], 9);
  // ---- on its belly along the floor
  rat(f, 4, { c: COATS.sable, sp: [[322, 764], [354, 744], [404, 738], [448, 745], [470, 752]], w: [62, 74, 68, 60, 54], head: { at: [494, 757], a: 0.02, s: 92, open: 0.34, ear: -1.0 }, tail: [[304, 772], [280, 780], [250, 764], [222, 774], [196, 764]], hind: [[340, 758], [390, 758], [354, 779], [404, 786]], hw: 72, fore: [[444, 758], [454, 775], [472, 782], [496, 786]], foreF: [[458, 752], [492, 770], [516, 779], [538, 783]] });
  // ---- sitting up to its bread
  { rat(f, 5, { c: { c: '#4b4037', d: '#211a15', l: '#968775', dd: '#0f0b09' }, sp: [[96, 748], [88, 702], [102, 660], [128, 634], [144, 630]], w: [96, 108, 88, 66, 56], head: { at: [162, 640], a: 0.66, s: 88, ear: -0.45 }, tail: [[80, 776], [54, 786], [26, 776], [6, 784], [-8, 762]], hind: [[100, 740], [152, 742], [116, 776], [166, 786]], hw: 88, foreF: [[144, 666], [172, 690], [192, 690], [204, 688]], fore: [[126, 676], [146, 710], [176, 704], [188, 698]] });
    const at = [204, 692]; f.bone('rat_5'); const cr = [[-20, 12], [-17, -4], [-6, -15], [10, -17], [15, -7], [23, -4], [24, 9], [14, 18], [-8, 20]].map(v => add(at, v)), d = f.part(cr, { fill: '#a47c48', shadow: '#4a3018', light: '#dcb880', shade: 0.35, maxShade: 7, inkW: 1.5, inkHeavy: 2.8, hatch: false });
    clip(f, d, () => { f.flat([add(at, [-10, -14]), add(at, [10, -18]), add(at, [14, -6]), add(at, [2, 0]), add(at, [-9, -4])], '#d9c08c', { op: 0.9 }); for (let i = 0; i < 16; i++) f.flat(ell(add(at, [-18 + f.r() * 40, -12 + f.r() * 28]), 1.4 + f.r() * 1.6, 1.2, 0, 6), i % 2 ? '#5e4022' : '#ecd6a4', { op: 0.8 }); });
    for (const [x, y, a] of [[-13, 3, 0.1], [-12, 8, 0.2], [-12, 13, 0.35]]) { const q = add(at, [x - 6, y]); f.line([q, add(q, rot([14, 0], a))], 5, INK); f.line([q, add(q, rot([13, 0], a))], 3.1, '#b98778'); } }
  f.bone('root'); for (let i = 0; i < 16; i++) f.flat(ell([40 + i * 34 + f.r() * 12, 787 + (i % 3) * 2], 2.2 + f.r() * 1.6, 1.5, f.r(), 6), i % 3 ? '#140d08' : '#a47c48', { op: 0.9 });
  return f;
}
module.exports = { build, heroes: [{ key: 'crypt_rats__alt', name: 'Crypt Rats, second', tier: 'small', w: 600, h: 820, flip: true, build }] };
