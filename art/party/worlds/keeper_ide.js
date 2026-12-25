// SISTER IDE, THE SACRISTAN (abbey keeper), drawn again 2026-12-22 to art/process/GRADING.md. One body for the yard (at the case
// she sets out under the pentice for those who come to see the Teeth) and the sacristy.
// Bible: thirties, slight and very upright, serene; the only bleached habit in the abbey, black scapular over it; a linen band
// bound over milky eyes, a fine white veil; one bare hand, blue-cold at the tips, always on a relic; the other gloved white,
// holding the sanctus bell so that it cannot sound; the sacristy keys, a candle snuffer; frost on her breath.
// Silhouette: one tall pale stroke, the veil falling from the crown to the knee, and a hand laid out level from it.
// 3D: faces screen-right, breast to us. Near (right) arm goes out over the case, hand flat on its glass, thumb on the far
// side. Far (left) arm comes round in front of her below the girdle; we see the back of the gloved fist, the bell hung from it.
// Bones and parents as in the first drawing (worlds/keepers.js ide).
'use strict';
const Q = require('./kit_keep2');
const { KK, V2, T2, K, E, B, INK, split, side, T, folds, on, plane, face, neck, fistFrame, fistBack, flatHand, rope, belt, ropeEnd, ropeKnot, hide, wool, breath, shoe, hoseLeg } = Q;
const { add, sub, mul, lerp, rot, mix, limb, lp, ell, frame, norm, Fig } = E;
const { clipTo } = T2;
const HAB = V2.dye('#bdb6a8', { d: '#77737a', l: '#efe9dc', dd: '#45424a' }), HABD = V2.dye('#a19b90', { d: '#625f68', l: '#d8d2c4', dd: '#3c3942' }), VEIL = V2.dye('#dcd6ca', { d: '#8e8b92', l: '#fbf8f0', dd: '#595660' }), SCAP = V2.dye('#26242a', { l: '#5a5662' });
const GOLD = '#a8853a', GOLDL = '#ecd08a', COLD = '#93aac6';
const SK = { skin: '#d6c0b2', shade: '#8a6c70', light: '#f4e8dc', warm: '#c08078', cool: '#6a6a8a', lip: '#a07478' };

function tooth(f, c, s, a, k) {   // one of the Teeth, long as a finger, drawn from somebody roots and all, each in its gilt claw. No two alike
  const F = frame(c, a, s), sh = [
    [[-0.34, -0.5], [-0.2, -0.92], [0.0, -1.2, 1], [0.22, -0.86], [0.36, -0.46], [0.32, 0.0], [0.24, 0.5], [0.16, 1.0], [0.24, 1.36, 1], [0.0, 1.2], [-0.16, 0.8], [-0.28, 0.2]],                 // an eye tooth
    [[-0.44, -0.96, 1], [-0.1, -1.04], [0.34, -0.9, 1], [0.4, -0.5], [0.26, -0.02], [0.2, 0.5], [0.06, 1.2, 1], [-0.12, 0.7], [-0.22, 0.1], [-0.4, -0.4]],                                      // a cutting tooth, its edge worn slant
    [[-0.66, -0.56], [-0.56, -0.78], [-0.3, -0.72], [-0.08, -0.8], [0.2, -0.7], [0.5, -0.76], [0.66, -0.5], [0.62, -0.1], [0.5, 0.16], [0.58, 0.66], [0.72, 1.12, 1], [0.4, 0.84], [0.24, 0.4], [0.1, 0.74], [0.02, 1.24, 1], [-0.14, 0.72], [-0.22, 0.38], [-0.34, 0.8], [-0.62, 1.1, 1], [-0.58, 0.6], [-0.54, 0.14], [-0.66, -0.2]],   // a grinder, ground flat
    [[-0.5, -0.5], [-0.42, -0.84], [-0.16, -0.76], [-0.06, -0.4, 1], [0.12, -0.52], [0.2, -0.16, 1], [0.42, -0.1], [0.44, 0.2], [0.4, 0.7], [0.5, 1.16, 1], [0.2, 0.86], [0.04, 0.42], [-0.16, 0.8], [-0.36, 1.2, 1], [-0.44, 0.6], [-0.42, 0.1]]][k];   // one that broke in the drawing
  on(f, F(sh), { fill: '#cbb684', shadow: '#5e4a2a', light: '#f6ecc8', shade: 0.36, maxShade: 4, inkW: 1.4, inkHeavy: 2.3, cast: false, hatch: false, tex: T(f, 'mottle'), texOp: 0.4 }, () => { f.flat(F([[-0.8, 0.12], [0, 0.2], [0.8, 0.1], [0.8, 1.5], [-0.8, 1.5]]), '#6e4c26', { op: 0.5 }); f.stroke(F([[-0.28, -0.66], [-0.32, -0.3], [-0.24, 0.02]]), 2.4, '#fffaf0', { op: 0.85 }); f.line(F([[0.04, -0.6], [0.12, -0.2], [0.06, 0.06]]), 1, '#4e3a1c', { op: 0.75 }); f.line(F([[-0.1, 0.3], [-0.04, 0.7]]), 1, '#3e2c14', { op: 0.6 }); if (k === 2) f.line(F([[-0.54, -0.62], [-0.2, -0.56], [0.2, -0.56], [0.56, -0.6]]), 1.2, '#5e4622', { op: 0.8 }); });
  f.line(F([[-0.58, 0.16], [-0.1, 0.32], [0.56, 0.14]]), 4, INK); f.line(F([[-0.58, 0.16], [-0.1, 0.32], [0.56, 0.14]]), 2.1, GOLD); f.line(F([[-0.5, 0.13], [-0.1, 0.26]]), 0.9, GOLDL);
}
function relicCase(f, room) {
  f.bone('relic_case');
  const wd = { tex: T(f, 'wood'), texOp: 0.42 }, oak = '#6e4e34', oc = V2.dye(oak), bm = (p, c, x) => f.part(p.map(q => [...q, 1]), hide(f, c, Object.assign({ maxShade: 5, inkHeavy: 3 }, wd, x)));
  f.flat(ell([486, 790], 112, 5, 0, 16), '#0c0a08', { op: 0.35 });
  // the stand: far legs, a shelf of votive lights between them, near legs turned on a lathe
  for (const x of [414, 556]) bm([[x - 5, 512], [x + 6, 512], [x + 6, 776], [x - 5, 776]], '#38281a');
  bm([[396, 676], [574, 672], [582, 686], [388, 690]], '#7c5a3c', { inkHeavy: 2 }); bm([[388, 690], [582, 686], [582, 696], [388, 700]], '#5a402a');
  KK.glow(f, [486, 650], 92, 62, '#ffb060', room ? 0.26 : 0.34);
  for (const [x, h, w, k] of [[418, 20, 13, 0], [444, 33, 12, 1], [472, 15, 15, 2], [505, 27, 12, 3], [533, 19, 14, 4], [556, 30, 11, 5]]) {   // votive lights, each burnt to its own height, standing in their own wax
    const y = 685 - (x - 388) * 0.01, c = k % 2 ? '#d8cba8' : '#e2d8ba'; f.part([[x - w * 0.9, y + 1], [x - w * 0.5, y - 3], [x + w * 0.5, y - 3], [x + w * 0.95, y + 1], [x, y + 3]], { fill: c, shade: 0.3, inkW: 1.1, inkHeavy: 1.6, cast: false, hatch: false });
    on(f, [[x - w / 2, y], [x - w / 2, y - h + 2], [x - w * 0.2, y - h - 1], [x + w * 0.16, y - h + 2], [x + w / 2, y - h - 1.4], [x + w / 2, y]], { fill: c, shadow: '#907c50', light: '#fff8e0', shade: 0.36, maxShade: 4, inkW: 1.3, inkHeavy: 2.1, cast: false, hatch: false }, () => { f.stroke([[x + (k % 3 - 1) * 3, y - h], [x + (k % 3 - 1) * 3.4, y - h * 0.5], [x + (k % 3 - 1) * 3, y - 3]], 3.6, '#fffaea', { op: 0.8 }); });
    if (k === 4) { f.line([[x, y - h], [x + 1, y - h - 6]], 1.6, INK); f.stroke([[x + 1, y - h - 7], [x - 2, y - h - 16], [x + 3, y - h - 25], [x, y - h - 34]], 2.4, '#8a8a90', { op: 0.5 }); continue; }
    const t = [x, y - h]; f.line([t, add(t, [0.4, -5])], 1.6, INK); f.part([[-3.4, -6], [-3.8, -10], [-1.4, -16], [0.6, -23, 1], [2.6, -15], [3.6, -9], [2, -5], [-1, -4.4]].map(q => add(t, q)), { fill: '#ff9a34', shade: 0.02, inkW: 0.9, inkHeavy: 0, ink: '#7a3a12', cast: false, hatch: false, grime: false, gritOp: 0.1 }); f.flat([[-1.6, -6], [-1.8, -10], [0.2, -16, 1], [1.8, -10], [1.2, -6]].map(q => add(t, q)), '#fff2b8'); }
  for (const x of [396, 572]) { f.part([[x - 6, 510, 1], [x + 6, 510, 1], [x + 6, 530], [x + 9, 536], [x + 5, 542], [x + 6.4, 590], [x + 7.6, 640], [x + 4.6, 654], [x + 8, 662], [x + 8, 704], [x + 4, 712], [x + 6, 740], [x + 5, 764], [x + 11, 772], [x + 11, 790, 1], [x - 11, 790, 1], [x - 11, 772], [x - 5, 764], [x - 6, 740], [x - 4, 712], [x - 8, 704], [x - 8, 662], [x - 4.6, 654], [x - 7.6, 640], [x - 6.4, 590], [x - 5, 542], [x - 9, 536], [x - 6, 530]], hide(f, oak, Object.assign({ maxShade: 5, inkHeavy: 3.2 }, wd))); f.stroke([[x + 2.4, 546], [x + 3.4, 600], [x + 2.4, 650]], 2.4, oc.l, { op: 0.6 }); }
  // the plinth under the glass, carved with a run of little doors
  on(f, [[378, 486, 1], [588, 478, 1], [590, 507, 1], [380, 516, 1]], hide(f, oak, Object.assign({ maxShade: 7, inkHeavy: 4 }, wd)), () => { f.line([[380, 489.5], [588, 481.5]], 2, oc.l, { op: 0.6, straight: true }); for (let i = 0; i < 11; i++) { const x = 392 + i * 18, y = 509 - i * 0.7; f.part([[x - 5, y, 1], [x - 5, y - 9], [x, y - 15], [x + 5, y - 9], [x + 5, y, 1]], { fill: '#3e2a1a', shade: 0.4, maxShade: 3, inkW: 1.1, inkHeavy: 1.6, cast: false, hatch: false }); f.line([[x + 5.6, y - 1], [x + 5.6, y - 9], [x + 1, y - 15.5]], 1, oc.l, { op: 0.6 }); } });
  // inside: black velvet on a slope, a dent under each of the Teeth; the light they give is their own, and it is not much
  on(f, [[384, 484, 1], [398, 446, 1], [576, 438, 1], [584, 477, 1]], { fill: '#211b26', shadow: '#0c0a10', light: '#4a3e52', shade: 0.2, maxShade: 5, inkW: 1.4, inkHeavy: 2, hatch: false, tex: T(f, 'mottle'), texOp: 0.4 }, () => { for (const x of [426, 465, 508, 547]) { f.flat([[x - 17, 474], [x - 8, 482], [x + 8, 482], [x + 18, 473], [x + 8, 478], [x - 8, 478]], '#5c4e66', { op: 0.7 }); } KK.glow(f, [506, 462], 42, 22, '#ffae58', 0.42); });
  for (const [x, y, s, a, k] of [[427, 466, 14.5, -0.22, 0], [466, 464, 13, 0.18, 1], [507, 461, 16, -0.06, 2], [547, 460, 13.4, 0.26, 3]]) tooth(f, [x, y], s, a, k);
  // the glass: a front pane that shows by its streaks, a top pane by its shine; gilt edges, corner knops, a small lock
  f.flat([[384, 484, 1], [398, 446, 1], [576, 438, 1], [584, 477, 1]], '#c2d6e2', { op: 0.1 }); for (const [x, w, o] of [[404, 7, 0.34], [416, 3, 0.34], [486, 9, 0.2], [530, 4, 0.3], [562, 6, 0.26]]) f.flat([[x, 482 - (x - 400) * 0.04, 1], [x + w, 482 - (x - 400) * 0.04, 1], [x + w + 17, 446 - (x - 400) * 0.04, 1], [x + 17, 446 - (x - 400) * 0.04, 1]], '#eef6fa', { op: o });
  f.part([[384, 447, 1], [402, 433, 1], [572, 426, 1], [590, 438, 1]], { fill: '#93a8b4', shadow: '#5c7080', light: '#dce8ee', shade: 0.1, maxShade: 2, inkW: 1.3, inkHeavy: 1.8, hatch: false, cast: false }); f.flat([[420, 444, 1], [440, 433, 1], [474, 431, 1], [456, 443, 1]], '#f2f8fa', { op: 0.6 }); f.flat([[500, 441, 1], [514, 430, 1], [522, 430, 1], [508, 441, 1]], '#f2f8fa', { op: 0.5 });
  const gilt = (p, w) => { f.line(p, w + 2.6, INK, { straight: true }); f.line(p, w, GOLD, { straight: true }); f.line(p.map(q => add(q, [0, -w * 0.22])), w * 0.34, GOLDL, { straight: true, op: 0.9 }); };
  gilt([[402, 433], [572, 426]], 2.4); gilt([[384, 447], [402, 433]], 2.4); gilt([[572, 426], [590, 438]], 2.4); gilt([[384, 447], [590, 438]], 3.6); gilt([[384, 484], [584, 476]], 3.8); gilt([[384, 447], [381, 485]], 3.4); gilt([[590, 438], [588, 477]], 3.4);
  for (const q of [[384, 446], [590, 437], [382, 485], [588, 477]]) { f.part([[-6, 0], [-4, -5], [0, -7], [4, -5], [6, 0], [4, 5], [0, 6.4], [-4, 5]].map(z => add(q, z)), { fill: GOLD, light: GOLDL, shadow: '#5a4018', shade: 0.42, maxShade: 4, inkW: 1.3, inkHeavy: 2, cast: false, hatch: false }); f.flat([[-3, -3], [0, -5], [1, -2], [-2, 0]].map(z => add(q, z)), '#fff0c0', { op: 0.9 }); }
  f.part([[478, 470, 1], [496, 469, 1], [497, 482], [488, 491], [479, 483]], { fill: GOLD, light: GOLDL, shadow: '#5a4018', shade: 0.4, maxShade: 4, inkW: 1.3, inkHeavy: 2, hatch: false }); f.flat([[486, 475], [490, 475], [489.4, 479], [490.4, 485], [485.6, 485], [486.8, 479]], '#1a120a');
}
// a wide sleeve's hanging mouth: the lining, the near edge falling plumb from the forearm to a soft point, then the tight undersleeve
function mouth(f, E0, W0, t, drop, w, c, lin) {
  const q = (u, o) => lp(E0, W0, u, o), dn = (p, y) => add(p, [0, y]), up = (() => { const n = sub(q(0, 1), q(0, 0)); return n[1] < 0 ? 1 : -1; })(), h = w / 2;
  on(f, [q(t - 0.05, up * h * 0.8), q(t + 0.05, up * h * 0.2), dn(q(t + 0.02, -up * h * 0.7), drop * 0.5), dn(q(t - 0.02, -up * h), drop), dn(q(t - 0.24, -up * h), drop * 0.7), q(t - 0.2, 0)], wool(f, lin, { shade: 0.5, maxShade: 12, cast: false, inkW: 1.3, inkHeavy: 2 }), () => { f.flat([q(t - 0.05, up * h), q(t + 0.1, up * h * 0.4), dn(q(t, -up * h * 0.6), drop * 0.4), dn(q(t - 0.12, -up * h), drop * 0.6), q(t - 0.2, 0)], '#0e0a10', { op: 0.6 }); });
  return () => { const p = [q(-0.02, up * h * 0.98), q(t * 0.5, up * h * 1.02), [...q(t, up * h * 0.92), 1], q(t - 0.005, up * h * 0.1), dn(q(t - 0.02, -up * h * 0.7), drop * 0.42), [...dn(q(t - 0.05, -up * h), drop), 1], dn(q(t - 0.2, -up * h), drop * 1.02), dn(q(t - 0.42, -up * h), drop * 0.62), dn(q(0.04, -up * h), drop * 0.16), q(-0.12, -up * h * 0.7)];
    const d = V2.open(f, p, wool(f, c, { maxShade: 12 }), [[p.slice(0, 3), 1.8], [[...p.slice(2, 6)], 2.6], [p.slice(5, 9), 3.6]]);
    clipTo(f, d, () => { plane(f, [q(0.1, up * h * 0.7), q(t - 0.08, up * h * 0.66), q(t - 0.1, up * h * 0.1), q(0.14, up * h * 0.1)], c.l, 0.36); folds(f, c, [[[q(t - 0.1, up * h * 0.6), q(t - 0.14, -up * h * 0.3), dn(q(t - 0.16, -up * h), drop)], 9, { open: 1 }], [[q(t * 0.5, up * h * 0.5), q(t * 0.45, -up * h * 0.3), dn(q(t - 0.3, -up * h), drop * 0.8)], 9, { open: 1 }], [[q(0.06, up * h * 0.7), q(0.08, 0), q(0.16, -up * h * 1.1)], 8, { grow: 0 }]]); });
    f.line([q(t - 0.025, up * h * 0.84), q(t - 0.03, 0), dn(q(t - 0.045, -up * h * 0.7), drop * 0.42), dn(q(t - 0.075, -up * h), drop - 4)], 1, c.dd, { op: 0.6, dash: '4 3' }); };
}

function draw(room) {
  const f = new Fig(KK.KB(1606, room ? { light: [0.6, -0.7], keyTint: '#ffcf9a', shadowTint: '#241820', rim: '#c86a5a', rimDir: [-1, -0.2], grimeY: 742 }
    : { light: [0.6, -0.6], keyTint: '#ffc888', shadowTint: '#1a1e30', rim: '#9fb0d8', rimDir: [-1, -0.25], grimeY: 742 }));
  const H = 93, HC = [346, 234], hA = -0.02, NB = [318, 298];
  const SN = [288, 330], EN = [292, 416], WN = [374, 434], SF = [350, 324], EF = [380, 426], WF = [348, 488], GF = [342, 498];
  const WB = [308, 448], AF = [336, 758], AN = [276, 762];
  f.joint('pelvis', [306, 466]).joint('torso', WB, 'pelvis').joint('head', [320, 292], 'torso').joint('skirt', WB, 'pelvis').joint('robe_back', [286, 308], 'torso').joint('veil', [308, 246], 'head');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('bell', GF, 'hand_f');
  f.joint('thigh_f', [326, 476], 'pelvis').joint('shin_f', [332, 612], 'thigh_f').joint('foot_f', AF, 'shin_f').joint('thigh_n', [284, 476], 'pelvis').joint('shin_n', [280, 614], 'thigh_n').joint('foot_n', AN, 'shin_n');
  f.joint('keys', [280, 452], 'pelvis').joint('relic_case', [486, 790], null);

  relicCase(f, room);
  f.bone('robe_back'); on(f, [[296, 302], [274, 320], [264, 370], [258, 460], [246, 580], [234, 690], [228, 738], [240, 748], [256, 740], [266, 600], [274, 450], [288, 350]], wool(f, SCAP, { maxShade: 8 }), () => folds(f, SCAP, [[[[270, 350], [254, 520], [230, 752]], 9, { open: 1 }]]));
  hoseLeg(f, '_f', [326, 476], [332, 612], AF, '#8a857c', 36); shoe(f, AF, '_f', 38, '#4a4440', { toe: 1.2 });
  hoseLeg(f, '_n', [284, 476], [280, 614], AN, '#969086', 36); shoe(f, AN, '_n', 38, '#544c46', { toe: 1.2 });
  T2.setSleeve(f, SF, EF, lerp(EF, WF, 0.3), [40, 46, 48, 48, 46], HABD.c, ['upperarm_f', 'forearm_f'], split, side, { full: 0.5, calm: true });

  // ---- skirt: from a narrow girdle over a slight hip, then straight down in long quiet falls, a hand's breadth on the floor behind
  f.bone('skirt');
  const sk = [[270, 438], [264, 470], [258, 520], [254, 600], [246, 680], [234, 740], [222, 768, 1], [240, 774], [258, 766], [276, 775], [296, 765], [316, 772], [336, 763], [356, 770], [376, 761], [392, 764, 1], [388, 700], [380, 610], [374, 520], [366, 476], [354, 438]];
  on(f, sk, wool(f, HAB, { maxShade: 20, inkHeavy: 3.6, texOp: 0.2 }), () => {
    plane(f, [[272, 480], [290, 484], [292, 560], [284, 640], [268, 640], [264, 560]], HAB.l, 0.3); plane(f, [[368, 480], [390, 560], [398, 770], [378, 770], [370, 620]], '#38343e', 0.34);
    folds(f, HAB, [[[[274, 456], [268, 560], [250, 680], [236, 770]], 13, { open: 1 }], [[[286, 460], [284, 580], [272, 700], [262, 768]], 14, { open: 1 }], [[[298, 466], [300, 600], [292, 768]], 11, { open: 1 }], [[[362, 470], [372, 600], [372, 764]], 12, { open: 1 }], [[[242, 736], [256, 748], [274, 744]], 8, { grow: 0, op: 0.6 }], [[[262, 752], [280, 758], [298, 750]], 7, { grow: 0, op: 0.6 }]]);
    f.flat([[210, 756], [400, 748], [400, 784], [210, 784]], '#5a5048', { op: 0.24 }); });
  f.line([[226, 763], [240, 768], [258, 760], [276, 769], [296, 759], [316, 766], [336, 757], [356, 764], [376, 755], [390, 758]], 1, HAB.dd, { op: 0.7, dash: '4 3' });
  on(f, [[314, 446], [354, 446], [362, 520], [368, 610], [374, 690], [380, 748, 1], [362, 754], [342, 748], [324, 755, 1], [322, 690], [318, 610], [314, 520]], wool(f, SCAP, { maxShade: 9, inkHeavy: 2.8 }), () => folds(f, SCAP, [[[[328, 470], [334, 600], [340, 750]], 10, { open: 1 }], [[[348, 470], [356, 600], [362, 752]], 10, { open: 1 }]]));

  // ---- trunk: straight-backed, small-breasted, girdled high
  f.bone('torso');
  on(f, [[314, 292], [290, 300], [272, 318], [264, 350], [266, 392], [270, 426], [270, 450], [310, 456], [354, 450], [354, 424], [362, 392], [368, 356], [362, 324], [346, 304], [332, 294]], wool(f, HAB, { maxShade: 18, inkHeavy: 3.4, texOp: 0.2 }), () => { folds(f, HAB, [[[[284, 330], [280, 380], [282, 448]], 10, {}], [[[358, 340], [354, 370], [340, 384]], 9, { grow: 0 }], [[[356, 400], [350, 426], [346, 450]], 8, {}]]); });
  on(f, [[314, 296], [340, 298], [356, 322], [362, 354], [356, 392], [350, 424], [350, 452], [314, 455], [314, 420], [310, 372], [306, 326]], wool(f, SCAP, { maxShade: 9, inkHeavy: 2.8 }), () => { plane(f, [[322, 338, 1], [346, 340], [352, 362, 1], [340, 380], [322, 378, 1]], SCAP.l, 0.3); folds(f, SCAP, [[[[318, 310], [328, 340], [350, 356]], 8, { grow: 0 }], [[[322, 390], [324, 424], [326, 454]], 7, {}], [[[352, 390], [344, 424], [340, 454]], 7, {}]]); });
  belt(f, [[268, 442], [290, 450], [316, 453], [338, 451], [355, 443]], 5, 269, 355.5, '#b0a484'); ropeKnot(f, [304, 453], 5.6, '#b0a484'); ropeEnd(f, [301, 457], -4, 118, 4, '#b0a484'); ropeEnd(f, [307, 457], 3, 88, 4, '#b0a484');

  // ---- far arm round in front: the sleeve's fall, a grey undersleeve, the white glove shut on the bell's grip
  f.bone('bell');
  { const i0 = f.out.length;
  { const c = [338, 516]; f.line([[339, 484], [338.6, 500]], 9, INK); f.line([[339, 484], [338.6, 500]], 6, '#6a4c30'); f.line([[340, 485], [339.8, 499]], 1.4, '#b08c5a', { op: 0.8 });
    f.part([[-3, 26], [3, 26], [4.6, 33], [0, 37], [-4.6, 33]].map(q => add([338, 502], q)), { fill: '#5a4a2c', shade: 0.4, inkW: 1.2, inkHeavy: 1.8, hatch: false });   // the clapper, still
    on(f, [[331, 499], [338, 496], [345, 499], [349, 508], [351, 519], [358, 529], [363, 535, 1], [350, 539], [338, 540], [326, 539], [313, 535, 1], [318, 529], [325, 519], [327, 508]], { fill: '#94723c', shadow: '#40301a', light: '#e4c886', shade: 0.36, maxShade: 9, inkW: 1.6, inkHeavy: 3.4, hatch: false, tex: T(f, 'mottle'), texOp: 0.45 }, () => { f.stroke([[343, 503], [345, 515], [351, 529]], 4.6, '#f6dfa6', { op: 0.75 }); f.stroke([[330, 503], [329, 516], [323, 530]], 4, '#2e2212', { op: 0.55 }); for (const y of [511, 529]) { const h = y < 520 ? 12 : 21; f.line([[338 - h, y - 1], [338, y + 2.4], [338 + h, y - 1]], 1.4, '#40301a'); f.line([[338 - h, y + 0.8], [338, y + 4.2], [338 + h, y + 0.8]], 1, '#f0d69a', { op: 0.6 }); } }); }
    const g = f.out.splice(i0).join('\n'); f.raw(`<g transform="translate(2,20)">${g}</g>`); }
  f.bone('forearm_f');
  { const mo = mouth(f, EF, WF, 0.6, 16, 42, HABD, V2.dye('#6a6770')); const p = limb(lerp(EF, WF, 0.36), lerp(EF, WF, 0.98), 25, 20, { steps: 6 }); on(f, p, wool(f, V2.dye('#7c7880'), { maxShade: 6, inkHeavy: 2.4 }), () => folds(f, V2.dye('#7c7880'), [[[lp(EF, WF, 0.6, 12), lp(EF, WF, 0.66, 0), lp(EF, WF, 0.6, -12)], 5, { grow: 0 }], [[lp(EF, WF, 0.78, -12), lp(EF, WF, 0.84, 0), lp(EF, WF, 0.78, 12)], 5, { grow: 0 }]])); mo(); }
  f.bone('hand_f');
  { const M = fistFrame(GF, EF, -Math.PI / 2 + 0.03, 15.5, { maxBend: 60 }); fistBack(f, M, '#dcd7cb', '#7e7b86', { wrist: true }); f.line([M([-1.12, -0.52]), M([-1.04, 0]), M([-1.12, 0.5])], 3.4, INK); f.line([M([-1.12, -0.5]), M([-1.04, 0]), M([-1.12, 0.48])], 1.8, '#f4f0e6'); }

  // ---- the veil's long fall: from the crown behind her shoulder to the knee, fine enough to take every fold
  f.bone('veil');
  on(f, [[322, 184], [300, 194], [282, 220], [270, 262], [260, 312], [248, 384], [234, 470], [220, 560], [212, 640], [220, 649], [234, 641], [248, 651], [262, 640], [270, 560], [276, 470], [282, 392], [294, 330], [308, 280], [322, 226]], wool(f, VEIL, { maxShade: 13, inkHeavy: 3.4, texOp: 0.12 }), () => {
    folds(f, VEIL, [[[[298, 216], [280, 320], [252, 480], [228, 645]], 10, { open: 1 }], [[[306, 240], [288, 340], [268, 480], [246, 648]], 11, { open: 1 }], [[[284, 236], [266, 330], [244, 450], [222, 610]], 7, { open: 1, op: 0.8 }]]); plane(f, [[280, 300], [288, 304], [270, 420], [254, 530], [246, 526], [262, 400]], VEIL.l, 0.5); });
  f.line([[215, 640], [220, 643], [234, 635], [248, 645], [261, 634]], 1, VEIL.d, { op: 0.8, dash: '4 3' });

  // ---- at the girdle: the sacristy's keys, the badge, the long snuffer hung behind her hip
  f.bone('pelvis');
  { const a = [272, 452], b = [252, 588]; f.line([[274, 446], a], 2.2, '#2a2018'); f.line([a, b], 7, INK, { straight: true }); f.line([a, b], 4, '#8a7040', { straight: true }); f.line([add(a, [1, 0]), add(b, [1, 0])], 1.2, '#dcc388', { straight: true, op: 0.8 }); f.part(ell(add(a, [0, 1]), 5, 5, 0, 8), { fill: '#8a7040', shade: 0.4, inkW: 1.2, inkHeavy: 1.8, hatch: false }); const F = frame(b, 1.42, 1); f.part(F([[-3, -5, 1], [6, -6], [26, -11, 1], [27, 11, 1], [6, 6], [-3, 5, 1]]), { fill: '#8a7040', shadow: '#3e2f16', light: '#dcc388', shade: 0.4, maxShade: 5, inkW: 1.4, inkHeavy: 2.6, hatch: false }); f.line(F([[24, -10], [25, 0], [24, 10]]), 1.4, '#3e2f16'); f.part(F([[8, -7], [18, -16], [22, -12], [13, -5]]), { fill: '#8a7040', shade: 0.4, inkW: 1.2, inkHeavy: 1.8, hatch: false }); }
  f.bone('torso'); KK.G.badge(f, [333, 340], 8, '#8d9094', 0.06);   // the order's badge, pinned to the scapular
  f.bone('keys'); KK.keyRing(f, [286, 450], 12, [[-0.32, 38, 4.6], [-0.06, 46, 5.2], [0.18, 36, 4.4], [0.4, 42, 4.8]], { drop: 20 });

  // ---- near arm: a slender sleeve to the elbow, its wide mouth hanging from the level forearm, the bare hand on the glass
  T2.setSleeve(f, SN, EN, lerp(EN, WN, 0.34), [44, 52, 52, 50, 48], HAB.c, ['upperarm_n', 'forearm_n'], split, side, { full: 0.5, calm: true });
  f.bone('forearm_n');
  { const mo = mouth(f, EN, WN, 0.7, 20, 46, HAB, V2.dye('#6a6770')); const p = limb(lerp(EN, WN, 0.4), lerp(EN, WN, 1.0), 27, 21, { steps: 6 }); on(f, p, wool(f, V2.dye('#8a868c'), { maxShade: 6, inkHeavy: 2.4 }), () => folds(f, V2.dye('#8a868c'), [[[lp(EN, WN, 0.76, 13), lp(EN, WN, 0.8, 0), lp(EN, WN, 0.75, -13)], 5, { grow: 0 }], [[lp(EN, WN, 0.9, -12), lp(EN, WN, 0.93, 0), lp(EN, WN, 0.89, 12)], 5, { grow: 0 }]])); mo(); }
  const cuffN = () => { const q = (u, o) => lp(EN, WN, u, o); on(f, [q(0.88, 12.5), q(0.96, 12), q(1.03, 11), q(1.05, 0), q(1.03, -11), q(0.96, -12), q(0.88, -12.5), q(0.9, 0)], wool(f, V2.dye('#8a868c'), { maxShade: 4, inkHeavy: 2.2 }), () => { f.line([q(0.99, 11), q(1.01, 0), q(0.99, -11)], 1.2, '#4a4650', { op: 0.8 }); }); };
  f.bone('hand_n');
  { const i0 = f.out.length, P = flatHand(f, [WN[0] + 2, 443], -0.045, 66, SK.skin, SK.shade, { thumb: 'far', tips: COLD, spread: 1.1, fw: 0.86, dep: 0.26, arch: 1.12 }); if (room && f.out[i0].includes('#0c0806')) f.out.splice(i0, 1);   // in her room the case itself takes the hand's shadow
    for (const [u, v] of [[0.98, -0.3], [1.06, -0.09], [0.99, 0.12], [0.84, 0.34]]) { const c = P(u, v, 0); for (let i = 0; i < 7; i++) { const a = -0.5 + i * 0.5 + (f.r() - 0.5) * 0.4, l = 5 + f.r() * 7; if (!room) f.line([c, add(c, [Math.cos(a) * l, Math.sin(a) * l * 0.34])], 0.9, '#f4fafc', { op: 0.8, straight: true }); } } }   // rime creeping out on the glass from each fingertip (in her room she touches a case's rim: there it read as crumbs)
  f.bone('forearm_n'); cuffN();

  // ---- neck, coif, face, band
  f.bone('head');
  neck(f, NB, [334, 262], 32, 30, SK);
  f.bone('torso'); { const U = [[292, 298], [304, 308], [322, 312], [340, 306], [350, 294]], ws = [12, 16, 17, 16, 11]; f.flat(V2.band(U.map(q => add(q, [1, 6])), ws), '#0c0808', { op: 0.35 }); on(f, V2.band(U, ws), wool(f, HAB, { maxShade: 6, inkHeavy: 2.6, texOp: 0.2 }), () => folds(f, HAB, [[[[300, 298], [310, 308], [318, 318]], 5, { grow: 0 }], [[[328, 302], [334, 308], [338, 316]], 5, { grow: 0 }]])); }
  f.bone('head');
  const h0 = frame(HC, hA, H);
  const hf = face(f, HC, H, hA, Object.assign({}, SK, { bare: false, ear: false, blind: true, bags: 0, brow: '#a89c90', browGrey: '#d8d0c4', browW: 0.6, iris: '#dfe8ee', chin: [-0.004, -0.012], jaw: -0.05, nose: 'straight', noseRed: 0.08, sock: 0.2, mouth: 0.014, lips: 1.3, age: 0.3, blush: 0.26, shadeOp: 0.5, hollow: 0.05 }));
  hf.SF([[0.2, 0.25], [0.32, 0.24], [0.32, 0.31], [0.2, 0.32]], '#7a8ab0', 0.22);   // lips a little blue
  // (the milky eyes stay under the band: only the frost on it tells of them)
  on(f, h0([[0.326, -0.2], [0.2, -0.212], [0.02, -0.19], [-0.2, -0.15], [-0.36, -0.1], [-0.36, 0.05], [-0.18, 0.03], [0.02, 0.022], [0.2, 0.014], [0.332, -0.004], [0.34, -0.1]]), wool(f, V2.dye('#cdc3aa', { d: '#7e7664', l: '#f2ead4', dd: '#4c4638' }), { maxShade: 6, inkHeavy: 3, texOp: 0.2 }), () => {
    const c = V2.dye('#cdc3aa', { d: '#7e7664', l: '#f2ead4', dd: '#4c4638' }); folds(f, c, [[[h0([[0.32, -0.14]])[0], h0([[0.08, -0.12]])[0], h0([[-0.3, -0.05]])[0]], 5, { grow: 0 }], [[h0([[0.33, -0.05]])[0], h0([[0.12, -0.05]])[0], h0([[-0.3, 0.0]])[0]], 5, { grow: 0 }]]); f.flat(h0([[0.25, -0.13], [0.3, -0.12], [0.32, -0.04], [0.27, -0.03]]), c.d, { op: 0.5 }); f.flat(h0([[0.08, -0.14], [0.2, -0.13], [0.22, -0.06], [0.12, -0.03], [0.06, -0.07]]), c.l, { op: 0.55 }); });
  for (const u of [0.05, 0.085, 0.1, 0.16, 0.205, 0.215, 0.29]) { const p = h0([[u, 0.012 - u * 0.02]])[0], l = 1.6 + f.r() * 2; f.line([add(p, [-1.4, 0.4]), add(p, [1.6 + l * 0.4, 0])], 1.1, '#f4fafd', { op: 0.85 }); f.line([p, add(p, rot([l, 0], 1.3 + f.r() * 0.7))], 0.8, '#f4fafd', { op: 0.75 }); }   // rime along the band's lower edge, from her lashes
  // the veil's front: pinned to a coif across the brow, folded back from the cheek, falling behind the jaw
  on(f, h0([[0.29, -0.3], [0.25, -0.44], [0.1, -0.555], [-0.12, -0.585], [-0.34, -0.52], [-0.5, -0.36], [-0.57, -0.12], [-0.58, 0.16], [-0.56, 0.44], [-0.46, 0.64], [-0.34, 0.68], [-0.24, 0.5], [-0.18, 0.28], [-0.17, 0.06], [-0.18, -0.12], [-0.08, -0.23], [0.1, -0.285]]), wool(f, VEIL, { maxShade: 13, inkHeavy: 3.4, texOp: 0.12 }), () => {
    folds(f, VEIL, [[[h0([[0.12, -0.52]])[0], h0([[-0.24, -0.38]])[0], h0([[-0.44, 0.04]])[0], h0([[-0.42, 0.6]])[0]], 9, { grow: 0.4 }], [[h0([[-0.06, -0.36]])[0], h0([[-0.26, -0.2]])[0], h0([[-0.34, 0.14]])[0], h0([[-0.34, 0.62]])[0]], 9, { grow: 0.4 }], [[h0([[-0.2, -0.54]])[0], h0([[-0.42, -0.34]])[0], h0([[-0.52, 0.0]])[0]], 7, { grow: 0.2 }], [[h0([[-0.2, -0.06]])[0], h0([[-0.26, 0.12]])[0], h0([[-0.26, 0.42]])[0]], 7, {}]]); plane(f, h0([[0.18, -0.44], [0.02, -0.53], [-0.14, -0.52], [-0.06, -0.42], [0.08, -0.37]]), VEIL.l, 0.6); });
  on(f, h0([[0.308, -0.335], [0.2, -0.35], [0.04, -0.335], [-0.12, -0.265], [-0.2, -0.16], [-0.17, -0.1], [-0.06, -0.205], [0.08, -0.262], [0.2, -0.272], [0.31, -0.262]]), wool(f, V2.dye('#e6e0d2', { d: '#96929a', l: '#ffffff' }), { maxShade: 4, inkHeavy: 2.4, texOp: 0.12 }), () => {});
  for (const q of [[0.2, -0.31], [-0.03, -0.27]]) { const p = h0([q])[0]; f.line([add(p, [-4, 1.4]), add(p, [4, -1])], 2.6, INK, { straight: true }); f.line([add(p, [-4, 1.4]), add(p, [4, -1])], 1.2, '#e0e4e8', { straight: true }); }
  breath(f, h0([[0.41, 0.27]])[0], [1, -0.12]); breath(f, h0([[0.42, 0.27]])[0], [1, -0.02]);
  return f;
}
module.exports = { draw, heroes: [{ key: 'ide', w: 600, h: 820, build: () => draw(false) }, { key: 'ide_room', w: 600, h: 820, build: () => draw(true) }] };
