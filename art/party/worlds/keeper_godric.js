// GODRIC, THE CELLARER (abbey keeper), drawn again 2026-12-22 to art/process/GRADING.md. One body for the yard (by the store's
// open doors) and the cellar (mirrored, facing his barrels).
// Bible: sixties, heavy, stooped, big-bellied, a lay brother; layer on layer of wool because he has never been warm since the
// Icebound Fleet; hugs a bundle of candles; counts with a fingertip on the tally post; two fingers gone from the left hand, the
// glove's empty fingers sewn shut; knitted cap to the brows, red nose, white stubble, worried eyes; a tally stick behind the
// ear; a huge ring of store keys. Silhouette: a haystack leaning at a post.
// 3D: faces screen-right, breast to us. Near (right) arm crosses the belly under the candles and holds them to him, hand
// seen from its back. Far (left) arm reaches past his front to the post: palm toward us, so we see the first finger out on a
// notch, the second folded, the two sewn stumps and the thumb. The post is a squared timber on a cross foot: its narrow notched
// side toward him, its chalked side toward us. Bones and parents as in the first drawing (worlds/keepers.js godric).
'use strict';
const Q = require('./kit_keep2');
const { nape } = require('./kit_keep3');
const { KK, V2, T2, K, E, B, INK, split, side, T, folds, on, plane, face, skinLook, rope, belt, ropeEnd, ropeKnot, hide, wool, breath, stain, shoe, knitBand, garters, tallow, hoseLeg, densePath } = Q;
const { add, sub, mul, lerp, rot, mix, limb, lp, ell, frame, norm, Fig } = E;
const { clipTo, inkedFinger } = T2;
const HAB = V2.dye('#6f6150'), HABD = V2.dye('#564b3e'), TUN = V2.dye('#5a574e', { l: '#8e8a7c' }), APR = '#4e3524', SHAWL = '#8a7a5c', CAP = '#6e4a38', KNIT = '#5f564a';
const SK = { skin: '#cf9478', shade: '#83503f', light: '#f0ceb0', warm: '#b8483c', cool: '#5a4650', lip: '#8e5046' };

function post(f) {
  f.bone('tally_board');
  const oak = '#7d5d3c', oc = V2.dye(oak), wd = { tex: T(f, 'wood'), texOp: 0.4 };
  f.flat(ell([468, 790], 66, 6, 0, 16), '#0c0a08', { op: 0.4 });
  // the cross foot: one timber toward us, one across, wedged through
  f.part([[446, 762, 1], [496, 760, 1], [534, 780, 1], [534, 790, 1], [452, 790, 1]], hide(f, '#4e3824', Object.assign({ maxShade: 6 }, wd))); f.part([[398, 790, 1], [400, 779, 1], [434, 762, 1], [476, 762, 1], [480, 776, 1], [480, 790, 1]], hide(f, '#5e442c', Object.assign({ maxShade: 6, inkHeavy: 3.4 }, wd)));
  // braces
  f.part([[436, 724, 1], [446, 718, 1], [446, 764, 1], [412, 776, 1], [408, 768, 1]], hide(f, '#54402a', Object.assign({ maxShade: 4 }, wd)));
  // the notched side, toward him: each notch a cut through the arris, dark, its lip pale where the knife went in
  const nx = [], ys = []; { let y = 262; const r = E.rng(4); while (y < 700) { ys.push(y); y += 11 + r() * 5 + (ys.length % 5 === 0 ? 10 : 0); } }
  on(f, [[431, 244, 1], [447, 236, 1], [448, 768, 1], [434, 772, 1]], hide(f, mix(oak, '#d8bc90', 0.22), Object.assign({ maxShade: 5 }, wd)), () => { for (let i = 0; i < 5; i++) f.line([[434 + i * 3, 240], [435 + i * 3, 500], [435 + i * 3, 770]], 1, '#4a3420', { op: 0.5 }); });
  on(f, [[447, 236, 1], [476, 243, 1], [476, 766, 1], [448, 768, 1]], hide(f, oak, Object.assign({ maxShade: 8, inkHeavy: 4 }, wd)), () => {
    plane(f, [[449, 240, 1], [457, 241, 1], [457, 768, 1], [449, 768, 1]], oc.l, 0.3); f.stroke([[466, 250], [463, 380], [468, 520]], 2.6, '#2e1e12', { op: 0.75 }); f.stroke([[470, 560], [466, 640], [471, 764]], 2.4, '#2e1e12', { op: 0.75 }); f.stroke([[460, 430], [458, 470], [461, 510]], 2, '#2e1e12', { op: 0.6 });
    for (const [x, y] of [[464, 418], [460, 604]]) { f.flat([[x - 4, y - 7], [x + 1, y - 10], [x + 5, y - 2], [x + 3, y + 8], [x - 3, y + 7]], '#3a2616', { op: 0.85 }); f.stroke([[x - 7, y - 10], [x - 8, y], [x - 5, y + 11]], 1.6, '#4a3220', { op: 0.7 }); }
    // his chalk: fives, crossed through; some rubbed out with a sleeve and counted again
    const ch = '#e8e2d2'; let k = 0; for (const [y, n] of [[272, 5], [298, 5], [324, 5], [350, 3], [540, 5], [566, 5], [592, 2], [650, 4]]) { for (let i = 0; i < Math.min(4, n); i++) f.stroke([[451 + i * 5.4, y + (i % 2)], [451.6 + i * 5.4, y + 8], [450.6 + i * 5.4, y + 17]], 2.4, ch, { op: 0.88 }); if (n > 4) f.stroke([[448, y + 15], [460, y + 8], [473, y + 1]], 2.4, ch, { op: 0.88 }); k++; }
    for (let i = 0; i < 15; i++) { const y = 444 + i * 3.4 + f.r() * 2, x = 449 + f.r() * 7; f.stroke([[x, y], [x + 7, y - 1.4], [x + 12 + f.r() * 8, y + f.r() * 2]], 2.6 + f.r() * 2, ch, { op: 0.16 + f.r() * 0.14 }); }
  });
  { const r = E.rng(8); for (const y of ys) { const h = 2.2 + r() * 1.4, w = 5 + r() * 4, k = 1.5 + r() * 2; f.flat([[446.4, y - h, 1], [447 + w, y + k * 0.6, 1], [446.6, y + h, 1]], '#1c120a'); f.line([[446, y], [440 - r() * 3, y - 1.6]], 2.2, '#1c120a', { straight: true }); f.line([[440, y + 1], [446.6, y + h + 1.2], [447 + w * 0.8, y + k + 1]], 0.9, '#c8a878', { op: 0.6, straight: true }); } }
  // iron strap at the head, worn top
  f.part([[430, 243, 1], [447, 235, 1], [477, 242, 1], [477, 252, 1], [447, 246, 1], [430, 254, 1]], { fill: '#55575a', shade: 0.35, maxShade: 3, inkW: 1.4, inkHeavy: 2.2, tex: T(f, 'mottle'), hatch: false }); for (const q of [[455, 243.6], [470, 247]]) f.rivet(q, 1.9, '#9a9a96');
  f.part([[432, 243], [440, 230], [458, 228], [474, 233], [476, 242], [447, 236]], hide(f, mix(oak, '#e0c8a0', 0.3), Object.assign({ maxShade: 3 }, wd))); for (const r of [4, 8, 12]) f.line([[446 - r, 236], [454, 231 - r * 0.1], [462 + r, 238]], 0.9, '#5a4028', { op: 0.6 });
  // two split tallies and a full stick on a peg, hanging plumb
  f.part([[474, 474, 1], [486, 470, 1], [488, 476, 1], [475, 482, 1]], hide(f, '#6a4c30', { inkW: 1.3, inkHeavy: 2, cast: false }));
  for (const [x, l, c] of [[482, 118, '#c0a274'], [489, 92, '#a88a60']]) { f.line([[483, 477], [x, 490], [x, 498]], 1.6, '#4a3a22'); f.part([[x - 4, 497, 1], [x + 4, 497, 1], [x + 4.6, 497 + l, 1], [x - 3.4, 497 + l + 3, 1]], hide(f, c, { tex: T(f, 'wood'), maxShade: 2, inkW: 1.3, inkHeavy: 2 })); for (let y = 510; y < 490 + l; y += 7 + (y % 3) * 2) f.line([[x - 4, y], [x + 1.4, y + 1.6]], 1.6, '#2a1c10'); }
}

function draw(room) {
  const f = new Fig(KK.KB(1607, room ? { light: [0.5, -0.85], keyTint: '#ffcf8a', shadowTint: '#22161a', rim: null, grimeY: 690 }
    : { light: [0.6, -0.8], keyTint: '#ffc078', shadowTint: '#1a1e30', rim: '#9fb0d8', rimDir: [-1, -0.25], grimeY: 690 }));
  const H = 98, HC = [348, 280], hA = 0.2;
  const SN = [254, 372], EN = [232, 470], WN = [316, 464], SF = [364, 362], EF = [390, 444], WF = [408, 398], GF = [414, 386];
  const WB = [304, 540], dW = [0, 1], AF = [338, 754], AN = [250, 758], bB = [318, 512], bT = [382, 344];
  f.joint('pelvis', [298, 552]).joint('torso', WB, 'pelvis').joint('head', [310, 324], 'torso').joint('skirt', WB, 'pelvis').joint('robe_back', [248, 344], 'torso').joint('apron', [334, 538], 'torso');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('candles', [348, 440], 'hand_n');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('thigh_f', [328, 560], 'pelvis').joint('shin_f', [334, 652], 'thigh_f').joint('foot_f', AF, 'shin_f').joint('thigh_n', [260, 560], 'pelvis').joint('shin_n', [254, 654], 'thigh_n').joint('foot_n', AN, 'shin_n');
  f.joint('keys', [232, 538], 'pelvis').joint('tally_board', [462, 790], null);

  post(f);
  // ---- back of the scapular, over the hump
  f.bone('robe_back'); on(f, [[262, 334], [230, 350], [206, 384], [192, 440], [184, 520], [178, 600], [172, 650], [184, 664], [202, 652], [214, 560], [226, 450], [246, 370]], wool(f, V2.dye('#2a2725', { l: '#5a544e' }), { maxShade: 9 }), () => folds(f, V2.dye('#2a2725'), [[[[214, 392], [198, 500], [186, 656]], 11, { open: 1 }]]));
  // ---- legs: wool wrapped and cross-gartered, thick boots
  for (const [sfx, Hp, Kn, A, c, bc] of [['_f', [328, 560], [334, 652], AF, '#4e4a40', '#33271c'], ['_n', [260, 560], [254, 654], AN, '#625c4e', '#40301f']]) {
    f.bone('thigh' + sfx); f.part(limb(Hp, Kn, 58, 48, { steps: 8 }), wool(f, V2.dye(c), { maxShade: 10 }));
    f.bone('shin' + sfx); const w = V2.dye(c), q = (t, u) => lp(Kn, A, t, u), d = f.part([q(0, 25), q(0.25, 28), q(0.55, 25), q(0.86, 20), q(1.0, 20), q(1.0, -20), q(0.86, -20), q(0.55, -23), q(0.25, -24), q(0, -24)], wool(f, w, { maxShade: 11 })); clipTo(f, d, () => { folds(f, w, [[[q(0.3, 27), q(0.38, 2), q(0.3, -23)], 7, { grow: 0 }], [[q(0.6, -23), q(0.68, 0), q(0.6, 25)], 7, { grow: 0 }]]); garters(f, Kn, A, 54, 40, '#6a4a2e', 4); });
    shoe(f, A, sfx, 54, bc, { top: 1.75, toe: 1.12, strap: true });
  }
  // ---- far arm: habit sleeve over tunic sleeve, bent up to the post
  T2.setSleeve(f, SF, EF, lerp(EF, WF, 0.62), [56, 60, 60, 58, 54], HABD.c, ['upperarm_f', 'forearm_f'], split, side, { full: 0.7 });
  // ---- tunic, longer than the habit
  f.bone('skirt');
  const tn = [[206, 610], [202, 660], [196, 700, 1], [214, 707], [234, 699], [256, 708], [278, 700], [300, 709], [324, 700], [346, 707], [366, 699], [388, 702, 1], [388, 660], [388, 610]];
  on(f, tn, wool(f, TUN, { maxShade: 16, inkHeavy: 3.6 }), () => { folds(f, TUN, [[[[228, 630], [222, 706]], 12, { open: 1 }], [[[258, 630], [262, 706]], 12, { open: 1 }], [[[296, 630], [292, 708]], 13, { open: 1 }], [[[336, 630], [340, 706]], 12, { open: 1 }], [[[372, 630], [372, 702]], 11, { open: 1 }]].map(([p, w, o]) => [[p[0], lerp(p[0], p[1], 0.5), p[1]], w, o])); f.flat([[190, 690], [400, 686], [400, 716], [190, 716]], '#2a2014', { op: 0.35 }); });
  f.line([[199, 693], [214, 700], [234, 692], [256, 701], [278, 693], [300, 702], [324, 693], [346, 700], [366, 692], [386, 695]], 1.2, '#9a9484', { op: 0.6, dash: '5 3' });
  // ---- the short habit's skirt
  const hs = [[206, 520], [200, 560], [196, 610], [192, 650, 1], [210, 658], [232, 650], [254, 660], [278, 651], [304, 661], [330, 652], [356, 659], [378, 650], [398, 653, 1], [400, 600], [404, 550], [406, 520]];
  on(f, hs, wool(f, HAB, { maxShade: 22, inkHeavy: 4 }), () => {
    plane(f, [[212, 566], [240, 572], [242, 630], [214, 640], [206, 610]], HAB.l, 0.24); plane(f, [[386, 530], [412, 530], [410, 660], [384, 660]], '#0e090c', 0.4);
    folds(f, HAB, [[[[218, 552], [212, 600], [204, 656]], 14, { open: 1 }], [[[244, 556], [246, 610], [240, 656]], 15, { open: 1 }], [[[272, 560], [280, 610], [276, 656]], 13, { open: 1 }], [[[390, 556], [388, 610], [382, 656]], 12, { open: 1 }]]);
    f.flat([[190, 632], [404, 628], [404, 666], [190, 666]], '#2a2014', { op: 0.3 });
    T2.patch(f, [226, 622], 0.05, 26, 28, '#5a4a3a', { tex: 'weave', thread: '#c8b894' });
  });
  // ---- trunk: hump, narrow chest, great belly
  f.bone('torso');
  const tr = [[308, 322], [272, 324], [240, 340], [216, 370], [202, 416], [196, 470], [198, 518], [206, 548], [260, 560], [330, 564], [384, 556], [406, 538], [420, 506], [424, 470], [416, 428], [402, 390], [384, 358], [356, 334]];
  on(f, tr, wool(f, HAB, { maxShade: 26, inkHeavy: 4 }), () => { plane(f, [[196, 520], [300, 546], [424, 510], [424, 570], [196, 570]], '#0e090c', 0.36); folds(f, HAB, [[[[222, 430], [222, 490], [238, 550]], 13, {}], [[[256, 500], [266, 530], [280, 558]], 11, {}], [[[414, 480], [398, 520], [376, 552]], 12, { grow: 0 }]]); });
  // ---- the apron: a hide tied under the belly's widest, its big pocket stuffed with stubs
  f.bone('apron');
  const ac = V2.dye(APR, { d: '#24160e', l: '#96704a' }), ap = [[300, 530, 1], [350, 536], [398, 528, 1], [404, 570], [402, 620], [406, 672, 1], [386, 680], [362, 674], [338, 682], [314, 674], [292, 678, 1], [292, 630], [296, 580]];
  on(f, ap, hide(f, APR, { maxShade: 14, inkHeavy: 3.8 }), () => {
    folds(f, ac, [[[[316, 540], [308, 600], [304, 676]], 11, { open: 1 }], [[[388, 540], [392, 600], [390, 676]], 11, { open: 1 }], [[[350, 640], [348, 660], [350, 680]], 9, { open: 1 }]]);
    stain(f, [382, 556], 10, '#1a0f08', 0.6); stain(f, [308, 650], 9, '#1a0f08', 0.6); for (const [x, y, l] of [[376, 600, 26]]) { f.stroke([[x, y], [x + 0.8, y + l * 0.6], [x, y + l]], 3.4, '#d8caa0', { op: 0.9 }); f.stroke([[x - 5, y + 2], [x - 4.6, y + 9], [x - 5, y + 14]], 2.6, '#d8caa0', { op: 0.85 }); f.flat(ell([x, y + l], 1.8, 2.8, 0, 8), '#e6dab4');  }   // tallow run down the leather
  });
  f.stitches([[303, 536], [299, 590], [296, 670]], '#a8845c', 1);
  for (const [x, l, a] of [[326, 30, -0.12], [336, 38, 0.04], [346, 26, 0.16], [354, 34, -0.02]]) tallow(f, [x, 606], add([x, 606], rot([0, -l], a)), 8, x % 4 ? '#dccfa8' : '#cbb98c', x);
  on(f, [[316, 588, 1], [340, 592], [366, 587, 1], [365, 624], [360, 640, 1], [322, 641, 1], [317, 622]], hide(f, '#5c402c', { maxShade: 6, inkHeavy: 2.8 }), () => folds(f, ac, [[[[322, 592], [338, 606], [360, 594]], 7, { grow: 0 }]])); f.stitches([[319, 592], [320, 622], [324, 637], [358, 636], [362, 622], [363, 592]], '#b89468', 1);
  // ---- the shawl: far band down from the far shoulder first, the near band crossing over it, ends tucked in the belt
  f.bone('torso');
  const kf = (l) => (Qq, n, c) => { for (const [i, w] of l) V2.fold(f, [Qq(n * i, 0.95), Qq(n * (i + 0.03), 0), Qq(n * (i + 0.02), -0.95)], w, c, { grow: 0, op: 0.7 }); };
  knitBand(f, [[380, 342], [398, 384], [376, 432], [322, 478], [270, 522], [236, 556]], [30, 58, 62, 58, 50, 44], mix(SHAWL, '#3a2e20', 0.2), { stitch: 6.4, folds: kf([[0.2, 9], [0.45, 9], [0.7, 8]]) });
  const arm = b => T2.setSleeve(f, add(SN, [-2, 4]), EN, lerp(EN, WN, 0.6), [68, 76, 72, 68, 62], HAB.c, b, split, side, { full: 0.72, calm: true });
  arm(['upperarm_n', 'forearm_n']);
  f.bone('torso'); knitBand(f, [[244, 340], [252, 370], [284, 418], [336, 462], [378, 506], [404, 548]], [26, 62, 72, 66, 58, 48], SHAWL, { stitch: 6.4, folds: kf([[0.22, 10], [0.4, 10], [0.62, 9]]) });
  // ---- belt, keys, badge
  f.bone('torso'); belt(f, [[202, 536], [230, 548], [280, 555], [334, 556], [380, 548], [408, 534]], 7, 202, 411); ropeKnot(f, [286, 556], 7.6); ropeEnd(f, [283, 562], -4, 54, 5.4); ropeEnd(f, [292, 562], 5, 74, 5.4);
  f.bone('pelvis'); KK.badgeOn(f, [264, 556], [264, 582], 10);
  f.bone('keys'); KK.keyRing(f, [232, 548], 24, [[-0.5, 52, 6], [-0.32, 62, 6.8], [-0.14, 50, 5.6], [0.0, 70, 7.4], [0.16, 56, 6.2], [0.32, 48, 5.6], [0.46, 60, 6.6]], { drop: 34 });

  // near arm once more from the elbow on: it lies over the shawl it holds shut
  { const i0 = f.out.length; f.bone('forearm_n'); clipTo(f, [[180, 446, 1], [262, 442, 1], [300, 430, 1], [340, 430, 1], [340, 520, 1], [180, 520, 1]], () => T2.setSleeve(f, add(SN, [-2, 4]), EN, lerp(EN, WN, 0.6), [68, 76, 72, 68, 62], HAB.c, ['forearm_n'], (g, dr) => dr(), side, { full: 0.72, calm: true })); }
  f.bone('candles');
  const cd = norm(sub(bT, bB)), cn = [-cd[1], cd[0]], at = (i, t, k) => add(lerp(bB, bT, t), mul(cn, (i - (k - 1) / 2) * 8.6));
  f.flat([at(-0.6, 0, 6), at(-0.6, 0.96, 6), at(5.8, 0.98, 6), at(5.8, 0.02, 6)].map(q => add(q, [4, 7])), '#0c0808', { op: 0.42 });
  for (let i = 0; i < 6; i++) tallow(f, add(at(i, 0, 6), mul(cd, [6, 2, 8, 0, 5, 9][i])), add(at(i, 1, 6), mul(cd, [-8, 3, -2, 6, -5, -14][i])), 11, ['#cbbb90', '#d8caa2', '#c4b286', '#d4c69c', '#cdbd92', '#bfae84'][i], i);
  for (let i = 0; i < 5; i++) tallow(f, add(at(i, 0, 5), mul(cd, [-2, -7, -3, -9, 1][i])), add(at(i, 1, 5), mul(cd, [-20, -10, -26, -14, -24][i])), 11.4, ['#e2d6b2', '#d6c89e', '#e8dcba', '#dacca4', '#e0d4ae'][i], i + 9);
  for (const t of [0.13, 0.17, 0.7, 0.735]) { const l = [at(-0.8, t, 6), add(at(2.5, t, 6), mul(cd, -4)), at(5.8, t, 6)]; f.line(l, 4.2, INK); f.line(l, 2.3, '#9a7e4e'); f.line(l.map(q => add(q, [0, -0.7])), 0.8, '#d8c08c', { op: 0.8 }); } { const k = at(1.4, 0.72, 6); f.line([k, add(k, [-9, 9]), add(k, [-7, 20])], 3.6, INK); f.line([k, add(k, [-9, 9]), add(k, [-7, 20])], 1.9, '#9a7e4e'); f.part(ell(k, 5, 4, 0.4, 8), { fill: '#9a7e4e', shade: 0.4, inkW: 1.2, inkHeavy: 1.6, cast: false, hatch: false }); }
  f.bone('forearm_n'); { const d = norm(sub(WN, EN)), n = [-d[1], d[0]], c = lerp(EN, WN, 0.56), P = (u, v) => add(add(c, mul(d, u)), mul(n, v)); on(f, [P(-2, 27), P(16, 25), P(34, 22), P(37, 0), P(34, -22), P(16, -26), P(-2, -28), P(2, 0)], wool(f, TUN, { maxShade: 7, inkHeavy: 3 }), () => folds(f, TUN, [[[P(4, 24), P(12, 0), P(6, -24)], 8, { grow: 0 }], [[P(20, -24), P(24, 0), P(20, 22)], 8, { grow: 0 }]])); f.line([P(33, 21), P(36, 0), P(33, -21)], 2, TUN.l, { op: 0.6 }); }   // the tunic's sleeve, pushed out past the habit's
  f.bone('hand_n');
  { const M0 = frame([352, 454], -0.24, 27), M = p => p.length > 2 ? [...M0([p])[0], 1] : M0([p])[0], kc = V2.dye(KNIT); M.s = 27;   // knuckles to us, fingers laid round the bundle, bare from the middle joint
    inkedFinger(f, [[-0.5, -0.5], [-0.1, -0.95], [0.32, -1.12], [0.66, -1.02]].map(M), 14, 10, SK.skin, null, { nail: true });
    for (const [y, x, l] of [[0.62, 0.42, 0.62], [0.24, 0.5, 0.78], [-0.16, 0.52, 0.82], [-0.54, 0.46, 0.74]]) { const J = [[x - 0.2, y], [x + l * 0.5, y - 0.04], [x + l * 0.86, y + 0.06], [x + l * 0.96, y + 0.24]].map(M); inkedFinger(f, J, 13.4, 10, mix(SK.skin, SK.warm, 0.22), null, { nail: true }); const g = limb(J[0], lerp(J[0], J[1], 1.12), 16, 15, { steps: 5, capB: false }); on(f, g, { fill: KNIT, shadow: kc.d, shade: 0.4, maxShade: 4, inkW: 1.3, inkHeavy: 2.2, cast: false, hatch: false }, () => { for (let k = 0; k < 5; k++) f.line([lp(J[0], J[1], k * 0.25, -8), lp(J[0], J[1], k * 0.25 + 0.08, 0), lp(J[0], J[1], k * 0.25, 8)], 1.2, kc.dd, { op: 0.6 }); }); f.line([lp(J[0], J[1], 1.1, -7), lp(J[0], J[1], 1.16, 0), lp(J[0], J[1], 1.1, 7)], 2.4, mix(KNIT, '#fff0d0', 0.3)); }
    const bk = [[-1.35, -0.62], [-0.8, -0.74], [-0.2, -0.86], [0.24, -0.82], [0.44, -0.6], [0.5, -0.2], [0.5, 0.22], [0.42, 0.66], [0.2, 0.88], [-0.3, 0.86], [-0.85, 0.74], [-1.35, 0.6]].map(M);
    on(f, bk, { fill: KNIT, shadow: kc.d, light: kc.l, shade: 0.34, maxShade: 9, inkW: 1.6, inkHeavy: 3, cast: false, hatch: false, tex: T(f, 'mottle'), texOp: 0.3 }, () => { for (let r = 0; r < 9; r++) for (let k = 0; k < 9; k++) { const x = -1.35 + r * 0.22, y = -0.9 + k * 0.22; f.line([[x, y], [x + 0.16, y + 0.1]].map(M), 1.4, kc.dd, { op: 0.6 }); f.line([[x, y + 0.2], [x + 0.16, y + 0.1]].map(M), 1.4, kc.dd, { op: 0.6 }); } for (const y of [-0.38, 0.03, 0.44]) f.stroke([[0.05, y], [0.3, y], [0.54, y]].map(M), 4, kc.dd, { op: 0.8 }); plane(f, [[-1.1, -0.5], [-0.2, -0.66], [0.2, -0.5], [-0.2, -0.1], [-1.1, -0.1]].map(M), kc.l, 0.28); }); }
  // ---- far forearm's cuff and the hand on the notch
  f.bone('forearm_f'); { const d = norm(sub(WF, EF)), n = [-d[1], d[0]], c = lerp(EF, WF, 0.44), P = (u, v) => add(add(c, mul(d, u)), mul(n, v)); on(f, [P(-2, 25), P(14, 23), P(27, 19), P(30, 0), P(27, -19), P(14, -24), P(-2, -26), P(2, 0)], wool(f, V2.dye('#4e4b43'), { maxShade: 7, inkHeavy: 3 }), () => folds(f, TUN, [[[P(4, 22), P(12, 0), P(6, -22)], 8, { grow: 0 }]])); }
  f.bone('hand_f');
  { const M0 = frame(GF, -0.62, 23), M = p => M0([p])[0], kc = V2.dye(KNIT), NT = [441, 357];   // the notch he has got to
    const knit = (J, w0, w1, t) => on(f, limb(J[0], lerp(J[0], J[1], t), w0, w1, { steps: 5 }), { fill: KNIT, shadow: kc.d, shade: 0.4, maxShade: 4, inkW: 1.3, inkHeavy: 2.2, cast: false, hatch: false }, () => { for (let k = 0; k < 5; k++) f.line([lp(J[0], J[1], k * 0.24, -w0 / 2), lp(J[0], J[1], k * 0.24 + 0.08, 0), lp(J[0], J[1], k * 0.24, w0 / 2)], 1.2, kc.dd, { op: 0.6 }); });
    for (const [y, l] of [[0.62, 0.34], [0.3, 0.42]]) { const J = [M([0.3, y]), M([0.3 + l, y + 0.04])]; knit(J, 13, 11, 1); const e = M([0.3 + l + 0.16, y + 0.03]), a = -0.62; for (let k = -1; k <= 1; k++) f.line([add(e, rot([-4, k * 3.6 - 1], a)), add(e, rot([3, k * 3.6 + 1], a))], 1.6, '#e8dcb8', { straight: true }); f.line([add(e, rot([-1, -6], a)), add(e, rot([-1, 6], a))], 1.3, INK); }   // the two that the ice had: sewn shut
    { const J = [[0.2, 0.0], [0.86, -0.06], [0.84, 0.28], [0.4, 0.26]].map(M); inkedFinger(f, J, 12.6, 9.6, mix(SK.skin, SK.warm, 0.22), null, { nail: true }); knit(J, 15, 14, 0.62); }
    { const J = [M([0.1, -0.4]), M([0.6, -0.62]), lerp(M([0.6, -0.62]), NT, 0.55), NT]; inkedFinger(f, J, 12.6, 8.4, mix(SK.skin, SK.warm, 0.25), null, { nail: true }); knit(J, 15.4, 14, 0.8); }
    on(f, [[-1.2, -0.56], [-0.6, -0.72], [0.0, -0.74], [0.36, -0.52], [0.42, 0.0], [0.4, 0.5], [0.2, 0.86], [-0.4, 0.78], [-1.2, 0.56]].map(M), { fill: KNIT, shadow: kc.d, light: kc.l, shade: 0.34, maxShade: 8, inkW: 1.6, inkHeavy: 2.8, cast: false, hatch: false }, () => { for (let r = 0; r < 8; r++) for (let k = 0; k < 8; k++) { const x = -1.25 + r * 0.22, y = -0.8 + k * 0.22; f.line([[x, y], [x + 0.16, y + 0.1]].map(M), 1.3, kc.dd, { op: 0.6 }); f.line([[x, y + 0.2], [x + 0.16, y + 0.1]].map(M), 1.3, kc.dd, { op: 0.6 }); } });
    { const J = [[-0.6, -0.1], [-0.24, -0.26], [0.14, -0.16], [0.42, -0.08]].map(M); inkedFinger(f, J, 13.4, 9.6, mix(SK.skin, SK.warm, 0.2), null, { nail: true }); knit(J, 15, 14, 1.1); } }

  // ---- head. The neck comes forward out of the hump and carries it; the shawl's last turn goes round behind the neck, and in front of it up to the jaw
  f.bone('torso'); knitBand(f, [[256, 326], [262, 308], [280, 297], [304, 297], [330, 306], [360, 318]], [24, 26, 24, 22, 20, 16], mix(SHAWL, '#1e1610', 0.42), { stitch: 6, under: false });
  f.flat([[262, 312], [290, 300], [350, 312], [364, 340], [300, 350], [262, 334]], '#1c130e');   // the dark inside the wrap
  f.bone('head'); nape(f, frame(HC, hA, H), [278, 336], [352, 344], SK, { top: [-0.43, -0.02], under: [0.2, 0.47], fat: 0.35, hair: '#cfc9bd' });
  const hf = face(f, HC, H, hA, Object.assign({}, SK, { bare: false, iris: '#5e7078', brow: '#cfc9bd', browGrey: '#f4f0e6', browW: 1.7, browUp: 0.05, tilt: 0.3, chin: [-0.006, 0.004], jaw: 0.14, jowl: 0.036, nose: 'bulb', noseRed: 0.62, lid: 0.012, sock: 0.44, bags: 0.85, mouth: -0.024, lips: 0.6, age: 3, blush: 0.72, beard: true, look: [0.018, 0.01] }));
  { const r = E.rng(31); clipTo(f, hf(hf.O), () => { for (let i = 0; i < 230; i++) { const u = -0.17 + r() * 0.49, v = 0.1 + r() * 0.37; if (v < 0.2 - u * 0.2 || (u > 0.17 && v < 0.33 && v > 0.235) || (u > 0.24 && v < 0.2)) continue; const a = 1.2 + (0.2 - u) * 1.4 + (r() - 0.5) * 0.5, p = hf([[u, v]])[0]; f.line([p, add(p, rot([3.4 + r() * 2.6, 0], a + hA))], 0.9 + r() * 0.5, i % 4 ? '#eee9dd' : '#a09a90', { op: 0.85 }); } }); }   // a week's white stubble, each hair laid with the jaw
  f.line(hf([[0.31, 0.155], [0.312, 0.176], [0.309, 0.19]]), 2.2, '#dfeaf0', { op: 0.85 });   // his nose runs in the cold
  { const a = hf([[-0.08, -0.05]])[0], b = hf([[-0.53, 0.17]])[0]; f.part([lp(a, b, 0, 3.6), lp(a, b, 1, 4), lp(a, b, 1, -4), lp(a, b, 0, -3.6)].map(q => [...q, 1]), hide(f, '#c0a274', { tex: T(f, 'wood'), maxShade: 2, inkW: 1.5, inkHeavy: 2.4 })); for (let k = 1; k < 9; k++) f.line([lp(a, b, k / 9.5, -4), lp(a, b, k / 9.5 + 0.03, 1)], 1.5, '#2a1c10'); hf.LN([[-0.142, -0.075], [-0.175, -0.108], [-0.225, -0.095], [-0.252, -0.03]], 2.4); }
  // the cap: knitted in the round, crown sagging back, a deep turned-up rib pulled down to the brows and over the ear's top
  { const cc = V2.dye(CAP, { l: '#b08a6a' }), h0 = hf, crown = [[0.3, -0.28], [0.26, -0.43], [0.12, -0.545], [-0.08, -0.6], [-0.3, -0.61], [-0.5, -0.55], [-0.66, -0.4], [-0.72, -0.2], [-0.67, -0.02], [-0.56, 0.08], [-0.46, 0.04], [-0.2, -0.14], [0.1, -0.25]];
    on(f, h0(crown), { fill: cc.c, shadow: cc.d, light: cc.l, shade: 0.34, maxShade: 13, inkW: 1.8, inkHeavy: 3.6, hatch: false, tex: T(f, 'mottle'), texOp: 0.3 }, () => {
      const top = [-0.58, -0.36], P = (a, k) => { const e = [[0.32, -0.28], [0.2, -0.22], [0.06, -0.2], [-0.1, -0.15], [-0.26, -0.09], [-0.42, -0.03], [-0.58, -0.02]], j = Math.min(5, a * 6 | 0), b = lerp(e[j], e[j + 1], a * 6 - j), m = add(lerp(b, top, 0.5), [(0.5 - a) * 0.2, -0.2 + a * 0.3]); return [0, 1].map(i => b[i] * (1 - k) ** 2 + 2 * m[i] * k * (1 - k) + top[i] * k * k); };
      for (let w = 0; w < 13; w++) { const a = w / 12.5; f.line(h0([0, 0.2, 0.4, 0.6, 0.8, 1].map(k => P(a, k))), 2, cc.dd, { op: 0.7 }); for (let k = 0.03; k < 0.92; k += 0.062) { const p = P(a + 0.02, k), q = P(a + 0.045, k + 0.035), z = P(a + 0.07, k); f.line(h0([p, q]), 1.3, cc.dd, { op: 0.6 }); f.line(h0([q, z]), 1.3, cc.l, { op: 0.42 }); } }
      plane(f, h0([[0.22, -0.4], [0.06, -0.56], [-0.14, -0.6], [-0.06, -0.46], [0.08, -0.36]]), cc.l, 0.22); V2.fold(f, h0([[-0.56, -0.3], [-0.42, -0.36], [-0.24, -0.34]]), 9, cc, { grow: 0 }); V2.fold(f, h0([[-0.54, -0.44], [-0.4, -0.48], [-0.3, -0.44]]), 7, cc, { grow: 0 }); });
    f.part(h0([[-0.66, -0.4], [-0.62, -0.46], [-0.55, -0.44], [-0.53, -0.37], [-0.58, -0.32], [-0.65, -0.34]]), { fill: mix(CAP, '#fff0d8', 0.12), shadow: cc.d, shade: 0.4, inkW: 1.4, inkHeavy: 2.2, hatch: false }); f.line(h0([[-0.6, -0.4], [-0.68, -0.38], [-0.74, -0.28], [-0.73, -0.18]]), 4, INK); f.line(h0([[-0.6, -0.4], [-0.68, -0.38], [-0.74, -0.28], [-0.73, -0.18]]), 2, cc.c); { const o = h0([[-0.1, -0.44]])[0]; for (let i = -2; i <= 2; i++) { f.line([add(o, [i * 3 - 1, -7 + (i & 1)]), add(o, [i * 3, 7 - (i & 1)])], 1.5, '#8f8f7c', { op: 0.9 }); f.line([add(o, [-8, i * 2.8]), add(o, [8, i * 2.8 + 1])], 1.3, '#6f6f60', { op: 0.9 }); } }   // the button it was finished on, its tail of yarn; a darn of other wool
    const T0 = [[0.335, -0.325], [0.22, -0.335], [0.06, -0.305], [-0.12, -0.245], [-0.28, -0.165], [-0.42, -0.07], [-0.52, 0.0]], B0 = [[0.338, -0.255], [0.23, -0.268], [0.07, -0.23], [-0.1, -0.155], [-0.25, -0.06], [-0.37, 0.04], [-0.45, 0.12]], g = (A, t) => { const k = t * 6, j = Math.min(5, k | 0); return lerp(A[j], A[j + 1], k - j); };
    on(f, h0([...T0, ...B0.slice().reverse()]), { fill: mix(CAP, '#2a1a12', 0.12), shadow: cc.d, light: cc.l, shade: 0.34, maxShade: 8, inkW: 1.8, inkHeavy: 3.4, hatch: false, tex: T(f, 'mottle'), texOp: 0.3 }, () => { for (let i = 0; i <= 26; i++) { const t = i / 26, a = g(T0, t), b = g(B0, t), m = add(lerp(a, b, 0.5), [0.012, 0]); f.line(h0([a, m, b]), 2.4, cc.dd, { op: 0.8 }); const a2 = g(T0, Math.min(1, t + 0.018)), b2 = g(B0, Math.min(1, t + 0.018)); f.line(h0([lerp(a2, b2, 0.08), add(lerp(a2, b2, 0.5), [0.012, 0]), lerp(a2, b2, 0.92)]), 2, cc.l, { op: 0.5 }); } }); }
  f.bone('torso');
  knitBand(f, [[250, 330], [272, 354], [316, 370], [360, 360], [384, 334]], [18, 36, 44, 38, 14], mix(SHAWL, '#3a2e20', 0.12), { stitch: 6, folds: kf([[0.3, 9], [0.62, 9]]) });
  knitBand(f, [[256, 312], [268, 332], [298, 349], [340, 350], [370, 336], [382, 318]], [22, 27, 32, 32, 26, 14], SHAWL, { stitch: 6, folds: kf([[0.35, 8], [0.7, 8]]) });
  f.bone('head'); if (!room) breath(f, hf([[0.4, 0.28]])[0], [1, 0.05]);
  return f;
}
module.exports = { draw, heroes: [{ key: 'godric', w: 600, h: 820, build: () => draw(false) }, { key: 'godric_room', w: 600, h: 820, flip: true, build: () => draw(true) }] };
