// SISTER WENNA, THE INFIRMARER (abbey keeper), drawn again 2026-12-22 to art/process/GRADING.md. One body for the yard (at the
// trestle where she sorts the day's herbs by her door) and the ward (at the treatment table).
// Bible: forties, broad and square, strong forearms, sleeves rolled and pinned above the elbow; linen apron stained rust brown;
// a vinegar-soaked cloth knotted at the throat; herbs, bone saw and bandage at the belt; the Barrow's waxed plague mask at her
// hip; wimple tied back hard; grey-green frost-scarred fingertips; a tired, kind, sunken-eyed face. Silhouette: a bent buttress,
// all her weight going down two straight arms into the table.
// 3D: faces screen-right, breast to us, hips back, trunk leaning some 25 degrees over the table's near end. Near (right) hand
// flat, thumb on its far side; far (left) hand flat beyond it, thumb toward us. The table top is seen a little from above.
// Bones and parents as in the first drawing (worlds/keepers.js wenna).
'use strict';
const Q = require('./kit_keep2');
const { pressHand, behindTable } = require('./kit_keep3');
const { KK, V2, T2, K, E, B, INK, split, side, T, folds, on, plane, face, flatHand, rope, belt, ropeEnd, hide, wool, breath, stain, shoe, hoseLeg } = Q;
const { add, sub, mul, lerp, rot, mix, limb, lp, ell, frame, norm, Fig } = E;
const { clipTo } = T2;
const HAB = V2.dye('#75695a'), HABD = V2.dye('#5e5446'), LIN = V2.dye('#cfc4a8', { d: '#7e745e', l: '#f4ecd6', dd: '#4e4636' }), SCAP = V2.dye('#2a2725', { l: '#5a544e' }), VIN = V2.dye('#a08a48', { d: '#5a4a20', l: '#d8c484' });
const RUST = '#6a3224', FROST = '#aebcae';
const SK = { skin: '#c8957a', shade: '#7c4e42', light: '#f0cdb0', warm: '#b2564a', cool: '#54465a', lip: '#96544a' };

// a sprig: a stem and its leaves, grey-green sage or the blue-green of rue
function sprig(f, p, a, L, col, k = 0) { const n = 7, S = i => add(p, rot([L * i / n, Math.sin(i * 0.5 + k) * 2.2], a)); f.line([0, 1, 2, 3, 4, 5, 6, 7].map(S), 2.4, INK); f.line([0, 1, 2, 3, 4, 5, 6, 7].map(S), 1.1, mix(col, '#c8b078', 0.4)); for (let i = 2; i <= n; i++) for (const s of [-1, 1]) { const q = S(i), l = 5 + (n - i) * 1.1, b = a + s * (0.75 + 0.1 * (i % 2)), F = frame(q, b, l); f.part(F([[0, 0, 1], [0.35, -0.24], [0.8, -0.2], [1.15, 0, 1], [0.8, 0.22], [0.35, 0.26]]), { fill: (i + (s > 0)) % 3 ? col : mix(col, '#d8e0b8', 0.28), shade: 0.35, maxShade: 2, inkW: 1, inkHeavy: 1.4, cast: false, hatch: false }); f.line(F([[0.1, 0], [1, 0]]), 0.7, mix(col, '#20281a', 0.5), { op: 0.8 }); } }
function bunch(f, p, L, col, k) { for (const [a, l, j] of [[-0.24, 0.86, 1], [0.22, 0.9, 2], [-0.1, 1, 3], [0.1, 0.96, 4]]) sprig(f, p, Math.PI / 2 + a, L * l, j % 2 ? col : mix(col, '#2a3420', 0.22), j + k); for (let i = -2; i <= 2; i++) f.line([add(p, [i * 1.6, 1]), add(p, [i * 2.4, -9])], 2, '#5a5636'); f.line([add(p, [-5, 3]), add(p, [5, 4])], 4.4, INK); f.line([add(p, [-5, 3]), add(p, [5, 4])], 2.4, '#b09a62'); }

function table(f, room) {
  f.bone('table');
  const wd = { tex: T(f, 'wood'), texOp: 0.42 }, oak = '#8a6a48', oc = V2.dye(oak);
  // far trestle leg pair first, then the near one: splayed legs let into a rail, a stretcher pegged between
  const beam = (p, c, x) => f.part(p.map(q => [...q, 1]), hide(f, c, Object.assign({ maxShade: 5, inkHeavy: 3 }, wd, x)));
  beam([[560, 500], [572, 499], [588, 784], [574, 785]], '#47331f'); beam([[540, 502], [552, 501], [540, 772], [528, 772]], '#3e2c1c'); beam([[524, 640], [584, 636], [585, 648], [525, 652]], '#47331f');
  beam([[404, 668], [576, 660], [576, 678], [404, 687]], '#5c4229'); f.flat([[404, 668], [576, 660], [576, 665], [404, 674]].map(q => [...q, 1]), oc.l, { op: 0.25 });
  beam([[430, 512], [442, 512], [426, 772], [413, 772]], '#47331f'); beam([[402, 516], [417, 515], [430, 788], [413, 789]], '#5e442b'); beam([[398, 640], [436, 638], [436, 652], [400, 654]], '#6a4e32'); for (const q of [[411, 647], [425, 646]]) f.rivet(q, 2, '#3a2a1a');
  // the top: two thick planks, scrubbed pale, their end grain toward us at the near corner
  const A = [376, 506], Bq = [598, 494], C = [592, 466], D = [404, 476];
  on(f, [D, C, Bq, A].map(q => [...q, 1]), hide(f, '#b3946c', Object.assign({ maxShade: 4, inkHeavy: 2.6, light: '#dcc49c' }, wd, { texOp: 0.28 })), () => {
    f.line([[392, 491], [596, 480]], 2.2, '#3a2818', { op: 0.85, straight: true }); f.line([[392, 493], [596, 482]], 1, '#e8d4b0', { op: 0.6, straight: true });
    for (const [x, y, l] of [[430, 486, 40], [500, 476, 52], [470, 498, 60], [540, 490, 44], [410, 482, 20]]) f.line([[x, y], [x + l, y - l * 0.05]], 1, '#6a4c30', { op: 0.6, straight: true });
    for (let i = 0; i < 14; i++) { const x = 440 + f.r() * 140, y = 474 + f.r() * 24; f.line([[x, y], [x + 5 + f.r() * 12, y + (f.r() - 0.5) * 5]], 1, '#5a3e26', { op: 0.65, straight: true }); }   // knife marks
    if (room) { stain(f, [506, 484], 17, RUST, 0.5); stain(f, [556, 478], 9, RUST, 0.45); f.stroke([[480, 494], [512, 496], [536, 491]], 5, RUST, { op: 0.4 }); } else { stain(f, [520, 488], 12, '#4e5a34', 0.4); }
  });
  on(f, [A, Bq, [599, 510], [377, 523]].map(q => [...q, 1]), hide(f, oak, Object.assign({ maxShade: 6, inkHeavy: 4 }, wd)), () => { f.line([[378, 509], [598, 497]], 2, '#e0c8a0', { op: 0.6, straight: true }); if (room) for (const [x, l] of [[492, 15], [500, 24], [541, 11]]) f.stroke([[x, 500], [x + 1, 500 + l * 0.6], [x, 500 + l]], 4, RUST, { op: 0.85, taper: 'start' }); f.stroke([[430, 508], [446, 514], [470, 512]], 2, '#4a3420', { op: 0.7 }); });
  // what lies on it
  if (room) {
    // a pewter basin, its water gone pink, a cloth over the rim; a roll of lint; a needle with its thread run through the edge
    f.flat(ell([558, 480], 34, 6, -0.04, 16), '#1a120c', { op: 0.4 });
    on(f, [[528, 456, 1], [588, 453, 1], [580, 470], [570, 479], [546, 480], [536, 472]], { fill: '#8c9094', shadow: '#3e4248', light: '#d4d8da', shade: 0.36, maxShade: 9, inkW: 1.5, inkHeavy: 3, tex: T(f, 'mottle'), texOp: 0.35, hatch: false }, () => { f.stroke([[540, 462], [546, 472], [556, 477]], 3, '#e8ecec', { op: 0.6 }); f.flat([[560, 464], [570, 462], [566, 472], [558, 472]], '#5a5e64', { op: 0.5 }); });
    f.part([[525, 455], [536, 450], [558, 448.6], [580, 449], [591, 452.6], [580, 456.6], [558, 458.6], [536, 458.4]], { fill: '#a4a8aa', shadow: '#54585e', shade: 0.3, maxShade: 2, inkW: 1.4, inkHeavy: 2, cast: false, hatch: false }); f.flat([[532, 455], [542, 452.2], [560, 451], [578, 451.4], [584, 453], [576, 455.2], [558, 456.6], [540, 456.4]], '#7a4a44'); f.stroke([[540, 454], [552, 452.6], [566, 452.8]], 1.6, '#d0a8a0', { op: 0.8 });
    on(f, [[566, 450], [580, 447], [592, 450], [597, 462], [596, 480], [588, 488], [580, 482], [582, 466], [576, 458]], wool(f, LIN, { maxShade: 6, inkHeavy: 2.6 }), () => { folds(f, LIN, [[[[576, 450], [588, 460], [588, 484]], 6, {}]]); stain(f, [591, 472], 6, '#7a2a20', 0.7); });
    on(f, [[492, 466], [508, 462], [522, 463], [526, 471], [524, 479], [510, 482], [494, 481], [489, 473]], wool(f, LIN, { maxShade: 5, inkHeavy: 2.6 }), () => { for (const y of [467, 472, 477]) f.line([[490, y + 1], [508, y - 1], [526, y]], 1.2, LIN.d, { op: 0.8 }); });
  } else {
    // the morning's gathering: comfrey and rue in heaps, a stone mortar with the pestle standing in it, her little hooked knife
    for (const [x, y, a, L, c, k] of [[516, 474, -0.12, 58, '#5e7048', 1], [512, 480, 0.02, 62, '#72805a', 2], [522, 470, -0.3, 44, '#4e6248', 3], [500, 486, 0.1, 52, '#66784e', 4], [530, 484, -0.02, 48, '#7e8a62', 5]]) sprig(f, [x, y], a, L, c, k);
    f.flat(ell([572, 482], 26, 5, -0.04, 14), '#1a120c', { op: 0.4 });
    f.part(limb([570, 452], [586, 418], 9, 13, { steps: 5 }), { fill: '#a8a296', shade: 0.4, maxShade: 4, inkW: 1.5, inkHeavy: 2.6, tex: T(f, 'mottle'), hatch: false });
    on(f, [[546, 446, 1], [598, 443, 1], [596, 458], [588, 474], [580, 484, 1], [560, 485, 1], [553, 474], [547, 460]], { fill: '#8e887c', shadow: '#4a463e', light: '#c8c2b2', shade: 0.36, maxShade: 10, inkW: 1.6, inkHeavy: 3.4, tex: T(f, 'mottle'), texOp: 0.6 }, () => { f.scratches([572, 464], 16, 10, '#cfc8b8', 1, 0.2); f.flat([[546, 446], [598, 443], [596, 449], [548, 452]], '#4e5a34', { op: 0.7 }); });
    f.line([[545, 446], [560, 443.4], [580, 442], [599, 443]], 3, '#5a6a40'); f.line([[546, 447.6], [572, 445.4], [598, 444.6]], 1.2, INK);
    f.part([[462, 500, 1], [484, 494, 1], [485, 499, 1], [463, 505, 1]], hide(f, '#5a3a26', { inkW: 1.3, inkHeavy: 1.9, maxShade: 2 })); f.part([[484, 494, 1], [502, 487], [510, 480, 1], [506, 491], [486, 499, 1]], { fill: '#aab0b4', shade: 0.3, maxShade: 2, inkW: 1.3, inkHeavy: 1.8, hatch: false });
  }
}
function mask(f, x, y) {   // the Barrow's mask, hung by its strap on her hip, side on, beak down: boiled leather, waxed, stitched up the beak
  f.bone('mask'); const c = V2.dye('#463626', { l: '#94794f', d: '#1e150d' }), P = (u, v, k) => k ? [x + u, y + v, 1] : [x + u, y + v];
  for (const l of [[P(4, -38), P(-15, -22), P(-19, 0), P(-15, 16)], [P(7, -38), P(12, -22), P(8, -6)]]) { f.line(l, 5.4, INK); f.line(l, 3, '#5a4028'); f.line(l.map(q => add(q, [0.8, -0.4])), 0.9, '#a8865a', { op: 0.7 }); }
  on(f, [P(-17, 2), P(-9, -8), P(4, -11), P(15, -5), P(20, 6), P(20, 18), P(24, 30), P(25, 48), P(20, 68), P(10, 88), P(3, 96, 1), P(4, 82), P(6, 62), P(3, 46), P(-6, 38), P(-15, 30), P(-20, 16)], hide(f, '#463626', { shadow: c.d, maxShade: 11, inkHeavy: 3.4, light: c.l }), () => {
    folds(f, c, [[[P(-12, 34), P(2, 30), P(22, 22)], 9, { grow: 0 }], [[P(4, 48), P(14, 46), P(25, 42)], 6, { grow: 0 }], [[P(6, 64), P(14, 63), P(22, 60)], 5, { grow: 0 }]]); f.stroke([P(21, 34), P(21, 52), P(14, 76)], 4.4, c.l, { op: 0.65 });
    f.stitches([P(8, 40), P(12, 58), P(9, 78), P(4, 92)], '#c8b088', 1.2); f.stitches([P(-15, 8), P(-8, -2), P(4, -6), P(14, 0)], '#a08a60', 1); for (const l of [[P(-10, 24), P(-3, 27)], [P(12, 66), P(17, 63)], [P(-14, 14), P(-11, 20)]]) f.line(l, 1.3, '#d8ccb0', { op: 0.6 }); });
  f.part(ell(P(5, 9), 8.6, 8.2, 0.2, 14), { fill: '#6a5c40', shade: 0.4, maxShade: 2, inkW: 1.4, inkHeavy: 2, cast: false, hatch: false }); f.part(ell(P(5.6, 9), 5.6, 5.4, 0.2, 12), { fill: '#1e2624', shadow: '#0c1010', shade: 0.4, maxShade: 3, inkW: 1, inkHeavy: 0, cast: false, hatch: false }); f.flat([P(1.6, 5, 1), P(6, 4, 1), P(3.6, 12, 1), P(0.6, 11, 1)], '#8fa8a0', { op: 0.65 });   // one smoked pane toward us, the dusk slid across it
  for (const q of [[-14, 16], [16, 20], [-8, 30]]) f.rivet(P(...q), 1.7, '#8a7a5a');
}
function saw(f) {   // a bone saw hung by its grip from the back of the belt: iron bow, a straight toothed blade pinned across it
  f.bone('saw'); f.line([[238, 470], [231, 484]], 3, '#2a1c12');
  const S = frame([228, 486], Math.PI / 2 + 0.16, 1);
  const bow = [[34, 6], [36, 26], [46, 38], [110, 34], [122, 26], [124, 6]]; f.line(S(bow), 8, INK); f.line(S(bow), 5, '#5c5f63'); f.line(S(bow).map(q => add(q, [-1.2, -0.6])), 1.3, '#b8bcc0', { op: 0.8 });
  f.part(S([[30, 1, 1], [126, 0, 1], [126, 9, 1], [30, 10, 1]]), { fill: '#a4a8aa', shadow: '#4c5054', shade: 0.3, maxShade: 3, inkW: 1.4, inkHeavy: 2, hatch: false }); for (let i = 0; i < 24; i++) f.flat(S([[32 + i * 3.9, 0.4, 1], [35.9 + i * 3.9, 0.4, 1], [32.6 + i * 3.9, -3, 1]]), INK); f.stroke(S([[60, 5], [80, 6], [104, 4]]), 5, '#7a2a1c', { op: 0.55 });
  on(f, S([[-6, -2], [4, -7], [14, -5], [24, -8], [32, -3], [33, 10], [26, 15], [14, 11], [4, 14], [-6, 9]]), { fill: '#d6c8a4', shadow: '#83754f', light: '#fbf2da', shade: 0.36, maxShade: 6, inkW: 1.5, inkHeavy: 2.8, hatch: false }, () => { for (const u of [6, 16, 25]) f.line(S([[u, -8], [u + 1, 3], [u, 14]]), 1, '#6a5c3a', { op: 0.7 }); });   // a grip of bone, shaped to the palm
}

function draw(room) {
  const tbl = room === 'table';
  const f = new Fig(KK.KB(1604, room ? { light: [0.55, -0.8], keyTint: '#ffc888', shadowTint: '#221618', rim: '#8fa4d0', rimDir: [-1, -0.3], grimeY: 690 }
    : { light: [0.6, -0.8], keyTint: '#ffc078', shadowTint: '#1a1e30', rim: '#9fb0d8', rimDir: [-1, -0.25], grimeY: 690 }));
  const H = 96, HC = [390, 246], hA = 0.06;
  // in the ward she stands behind her own treatment table: its far edge at y 524 of this canvas, the patient's sheet from 543 on (art/abbey_mock/ink3/table_infirmarium.py). Both arms
  // go down straight, elbows locked, and the hands lie on the sheet: HN, HF are where the wrists stand on the board. In the yard she leans on her trestle, whose top is at 466..506
  const HN = [243, 540], HF = [452, 533];
  const SN = tbl ? [296, 338] : [300, 336], EN = tbl ? [254, 434] : [334, 426], WN = tbl ? [249, 519] : [396, 492], SF = tbl ? [392, 332] : [392, 330], EF = tbl ? [431, 424] : [416, 414], WF = tbl ? [456, 512] : [462, 478];
  const WB = [300, 474], AF = [350, 756], AN = [250, 760];
  f.joint('pelvis', [286, 494]).joint('torso', WB, 'pelvis').joint('head', [348, 300], 'torso').joint('skirt', WB, 'pelvis').joint('robe_back', [280, 316], 'torso').joint('apron', [334, 472], 'torso');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n').joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  if (tbl) f.joint('hand_n', WN, null).joint('forearm_n', WN, null).joint('hand_f', WF, null).joint('forearm_f', WF, null);   // her weight is on them: they stay where they are while she breathes
  f.joint('thigh_f', [326, 504], 'pelvis').joint('shin_f', [342, 632], 'thigh_f').joint('foot_f', AF, 'shin_f').joint('thigh_n', [262, 504], 'pelvis').joint('shin_n', [254, 634], 'thigh_n').joint('foot_n', AN, 'shin_n');
  f.joint('mask', [268, 486], 'pelvis').joint('saw', [238, 474], 'pelvis').joint('table', [490, 790], null);

  f.bone('robe_back'); on(f, [[296, 306], [262, 326], [240, 366], [226, 430], [216, 510], [206, 600], [198, 690], [206, 716], [222, 706], [234, 610], [246, 480], [276, 360]], wool(f, SCAP, { maxShade: 9 }), () => folds(f, SCAP, [[[[250, 372], [228, 500], [210, 708]], 11, { open: 1 }]]));
  hoseLeg(f, '_f', [326, 504], [342, 632], AF, '#4e463c', 50); shoe(f, AF, '_f', 50, '#2c2018', { top: 2.2, toe: 1.16, lace: true });
  hoseLeg(f, '_n', [262, 504], [254, 634], AN, '#5c5246', 52); shoe(f, AN, '_n', 50, '#382a1e', { top: 2.2, toe: 1.16, lace: true });

  // ---- skirt: hung from a broad hip, the front of it tipped back under her by the lean
  f.bone('skirt');
  const sk = [[236, 462], [224, 510], [216, 570], [212, 640], [206, 700, 1], [224, 708], [244, 699], [266, 709], [290, 700], [314, 710], [338, 701], [362, 708], [384, 700], [404, 704, 1], [404, 640], [396, 570], [386, 510], [376, 466]];
  on(f, sk, wool(f, HAB, { maxShade: 24, inkHeavy: 4 }), () => { plane(f, [[238, 500], [262, 504], [262, 590], [240, 640], [224, 620], [226, 560]], HAB.l, 0.26); folds(f, HAB, [[[[244, 486], [230, 580], [218, 706]], 16, { open: 1 }], [[[262, 500], [254, 600], [244, 706]], 17, { open: 1 }], [[[284, 510], [280, 610], [272, 706]], 14, { open: 1 }], [[[392, 560], [396, 630], [398, 704]], 12, { open: 1 }]]); f.flat([[200, 686], [410, 680], [410, 716], [200, 716]], '#2a1e14', { op: 0.32 }); });
  f.line([[208, 694], [224, 701], [244, 692], [266, 702], [290, 693], [314, 703], [338, 694], [362, 701], [384, 693], [402, 697]], 1, HAB.dd, { op: 0.7, dash: '4 3' });

  // ---- far arm behind the breast: rolled sleeve, bare forearm, hand flat
  T2.bareArm(f, SF, EF, WF, tbl ? [56, 52, 44, 48, 31] : [58, 56, 46, 52, 34], mix(SK.skin, SK.shade, 0.16), ['upperarm_f', 'forearm_f'], split, side, { swell: true });
  f.bone('upperarm_f'); T2.rolledSleeve(f, add(SF, [1, 2]), EF, 66, 62, 0.56, HABD.c);

  // ---- trunk: broad back, bust hanging forward with the lean, girdled hard
  f.bone('torso');
  on(f, [[346, 296], [312, 302], [278, 318], [256, 350], [244, 400], [238, 446], [238, 478], [300, 488], [376, 484], [384, 458], [398, 430], [410, 396], [410, 358], [400, 326], [378, 304]], wool(f, HAB, { maxShade: 24, inkHeavy: 4 }), () => { plane(f, [[268, 356], [292, 372], [286, 440], [262, 462], [250, 430]], HAB.l, 0.24); folds(f, HAB, [[[[262, 360], [256, 420], [264, 484]], 13, {}], [[[284, 420], [286, 456], [292, 486]], 11, {}]]); });

  // ---- the apron: a length of old linen, bib pinned at the breast, wrapped well round the hip and tied behind
  f.bone('apron');
  const ap = [[338, 336, 1], [366, 340], [394, 330, 1], [410, 366], [410, 398], [396, 434], [382, 474], [392, 520], [402, 580], [408, 660, 1], [390, 668], [368, 660], [344, 670], [320, 662], [296, 671], [274, 664, 1], [270, 600], [268, 540], [274, 484], [300, 474], [316, 430], [326, 384]];
  on(f, ap, wool(f, LIN, { maxShade: 20, inkHeavy: 3.8, tex: T(f, 'weave'), texOp: 0.22 }), () => {
    plane(f, [[340, 366, 1], [372, 362], [394, 384, 1], [384, 414], [350, 424, 1], [334, 398]], LIN.l, 0.4); plane(f, [[330, 510, 1], [364, 506], [380, 560, 1], [376, 620], [350, 616, 1], [334, 560]], LIN.l, 0.36); plane(f, [[326, 422], [400, 420], [388, 470], [306, 472]], '#3a3024', 0.3);
    folds(f, LIN, [[[[348, 344], [362, 372], [392, 384]], 9, { grow: 0 }], [[[330, 392], [350, 424], [390, 428]], 10, { grow: 0 }], [[[292, 490], [286, 580], [284, 668]], 16, { open: 1 }], [[[322, 492], [314, 580], [316, 664]], 15, { open: 1 }], [[[376, 490], [384, 580], [388, 664]], 14, { open: 1 }], [[[350, 600], [346, 630], [346, 668]], 10, { open: 1 }], [[[304, 490], [310, 510], [308, 536]], 7, { grow: -0.4 }], [[[348, 488], [350, 512], [346, 540]], 7, { grow: -0.4 }], [[[364, 488], [368, 506], [366, 526]], 6, { grow: -0.4 }]]);
    // years of other people: old brown washed in, newer rust over it, and where she wipes each hand, every time in the same place
    for (const [x, y, r, o] of [[332, 640, 22, 0.24], [378, 548, 16, 0.26], [300, 610, 15, 0.22]]) stain(f, [x, y], r, '#8a6240', o); for (const [x, y, r] of [[352, 520, 9], [340, 588, 12], [372, 612, 7], [318, 566, 6], [388, 640, 6]]) stain(f, [x, y], r, RUST, 0.6);
    for (const [x, y, w, l] of [[300, 520, 5, 44], [307, 516, 6, 56], [314, 519, 5, 48], [321, 526, 4, 36]]) f.stroke([[x, y], [x - 3, y + l * 0.5], [x - 5, y + l]], w * 1.5, RUST, { op: 0.42 }); for (const [x, y, l] of [[372, 506, 40], [379, 510, 34], [366, 512, 28]]) f.stroke([[x, y], [x + 3, y + l * 0.5], [x + 5, y + l]], 6.5, RUST, { op: 0.4 });
    for (let i = 0; i < 16; i++) f.flat(ell([300 + f.r() * 96, 480 + f.r() * 160], 0.9 + f.r() * 1.7, 0.9 + f.r() * 1.4, 0, 6), RUST, { op: 0.6 });
  });
  f.stitches([[340, 342], [366, 346], [392, 337]], LIN.d, 1); f.line([[275, 656], [296, 663], [320, 654], [344, 662], [368, 652], [390, 660], [406, 653]], 1, LIN.d, { op: 0.8, dash: '4 3' });
  for (const q of [[342, 341], [391, 335]]) { f.line([add(q, [-6, 3]), add(q, [7, -2])], 3, INK, { straight: true }); f.line([add(q, [-6, 3]), add(q, [7, -2])], 1.4, '#c8ccd0', { straight: true }); f.flat(ell(add(q, [7, -2]), 2.2, 2.2, 0, 8), '#e4e8ea', { stroke: INK, sw: 1 }); }   // pins, bent iron

  // ---- the belt and what hangs from it
  f.bone('torso'); for (const [p] of [[[[242, 474], [230, 500], [234, 536]]], [[[246, 474], [244, 498], [252, 524]]]]) { f.stroke(p, 9, INK); f.stroke(p, 6.4, LIN.c); f.stroke(p.map(q => add(q, [1, 0])), 2, LIN.l, { op: 0.7 }); }   // the apron's tapes
  belt(f, [[236, 466], [262, 478], [304, 484], [344, 484], [380, 476]], 6.2, 237, 380); belt(f, [[236, 474], [263, 486], [304, 492], [344, 492], [380, 484]], 6.2, 236, 380);
  saw(f); f.bone('pelvis');
  f.flat(ell([330, 509], 13, 13, 0, 14), mix(LIN.c, LIN.d, 0.5));   // no spot inside the ring: a round with a dark middle is an eye
  KK.keyRing(f, [330, 490], 10, [[-0.26, 32, 4.4], [0.02, 38, 5], [0.28, 30, 4.2]], { drop: 18 });
  { const x = 300, y = 488; f.line([[x + 8, y + 14], [x + 12, y + 34], [x + 7, y + 52]], 6.4, INK); f.line([[x + 8, y + 14], [x + 12, y + 34], [x + 7, y + 52]], 4, LIN.c); on(f, [[x - 13, y], [x + 11, y - 2], [x + 14, y + 10], [x + 11, y + 22], [x - 12, y + 24], [x - 16, y + 12]], wool(f, LIN, { maxShade: 5, inkHeavy: 2.6 }), () => { for (const k of [5, 11, 17]) f.line([[x - 15, y + k], [x, y + k + 1.6], [x + 14, y + k - 1]], 1.2, LIN.d, { op: 0.85 }); }); }   // the bandage roll, an end loose
  bunch(f, [356, 496], 42, '#6e7e58', 1); bunch(f, [373, 490], 34, '#56684a', 6); KK.badgeOn(f, [318, 490], [317, 514], 9);
  mask(f, 268, 524);

  if (!tbl) table(f, room);
  if (tbl) { f.bone('hand_f'); pressHand(f, HF, 0.36, 70, mix(SK.skin, SK.shade, 0.08), SK.shade, 1, { tips: FROST, el: 0.36, spread: 1.6, press: 0.5, stand: 0.215 }); }
  else f.bone('hand_f'), flatHand(f, [462, 484], -0.05, 68, mix(SK.skin, SK.shade, 0.08), SK.shade, { thumb: 'near', tips: FROST, spread: 1.3, dep: 0.36 });

  // ---- head. The vinegar cloth and the wimple's throat are the torso's; the face looks out from them
  f.bone('head');
  const h0 = frame(HC, hA, H);
  on(f, [h0([[-0.36, 0.2]])[0], h0([[-0.1, 0.5]])[0], h0([[0.16, 0.56]])[0], [394, 306], [372, 318], [340, 316], [326, 300], h0([[-0.46, 0.38]])[0]], wool(f, LIN, { maxShade: 12, inkHeavy: 3, texOp: 0.2 }), () => { folds(f, LIN, [[[h0([[-0.3, 0.26]])[0], [350, 292], [380, 312]], 9, { grow: 0 }], [[h0([[-0.4, 0.36]])[0], [338, 300], [362, 318]], 8, { grow: 0 }]]); });
  const hf = face(f, HC, H, hA, Object.assign({}, SK, { bare: false, ear: false, iris: '#5c6a58', brow: '#6a5040', browGrey: '#a89680', browW: 0.9, browUp: 0.026, tilt: 0.16, chin: [-0.006, 0.0], jaw: 0.04, jowl: 0.026, lash: true, nose: 'short', noseRed: 0.24, lid: 0.03, sock: 0.62, bags: 1, mouth: 0.012, lips: 1.9, lipOut: 0.006, age: 1.6, blush: 0.55, look: [0.008, -0.002], hollow: 0.05 }));
  hf.SF([[0.04, -0.02], [0.12, 0.0], [0.2, -0.01], [0.17, 0.05], [0.07, 0.045]], '#5a3a50', 0.42);   // she has not slept
  // ---- the wimple: a band across the brow, the cloth drawn back hard over the skull to a knot, its edge framing the cheek
  { const cap = [[0.285, -0.31], [0.24, -0.45], [0.08, -0.565], [-0.14, -0.6], [-0.36, -0.54], [-0.52, -0.38], [-0.575, -0.16], [-0.55, 0.08], [-0.47, 0.28], [-0.34, 0.46], [-0.16, 0.57], [0.06, 0.6], [0.24, 0.58], [0.27, 0.51], [0.12, 0.5], [-0.02, 0.41], [-0.12, 0.26], [-0.17, 0.08], [-0.16, -0.12], [-0.06, -0.25], [0.1, -0.3]];
    on(f, h0(cap), wool(f, LIN, { maxShade: 16, inkHeavy: 3.6, texOp: 0.2 }), () => {
      const kn = [-0.56, -0.02]; plane(f, h0([[0.16, -0.46], [-0.06, -0.55], [-0.28, -0.5], [-0.2, -0.38], [0.04, -0.4]]), LIN.l, 0.5);
      folds(f, LIN, [[[h0([[0.2, -0.42]])[0], h0([[-0.14, -0.4]])[0], h0([kn])[0]], 9, { grow: -0.3 }], [[h0([[0.02, -0.54]])[0], h0([[-0.32, -0.42]])[0], h0([kn])[0]], 9, { grow: -0.3 }], [[h0([[-0.1, -0.2]])[0], h0([[-0.32, -0.16]])[0], h0([kn])[0]], 9, { grow: -0.3 }], [[h0([[-0.14, 0.1]])[0], h0([[-0.32, 0.06]])[0], h0([kn])[0]], 8, { grow: -0.3 }], [[h0([[-0.04, 0.42]])[0], h0([[-0.28, 0.26]])[0], h0([kn])[0]], 9, { grow: -0.3 }], [[h0([[0.18, 0.56]])[0], h0([[-0.12, 0.5]])[0], h0([[-0.44, 0.24]])[0]], 8, { grow: 0 }]]); });
    on(f, h0([[0.31, -0.355], [0.2, -0.36], [0.04, -0.345], [-0.12, -0.28], [-0.2, -0.17], [-0.17, -0.1], [-0.06, -0.2], [0.08, -0.262], [0.2, -0.27], [0.312, -0.262]]), wool(f, V2.dye('#ddd3b8', { d: '#8e846c', l: '#fbf5e4' }), { maxShade: 5, inkHeavy: 2.6, texOp: 0.2 }), () => {}); f.stitches(h0([[0.3, -0.34], [0.2, -0.344], [0.05, -0.33], [-0.1, -0.27]]), LIN.d, 0.9);
    hf.ST([[-0.055, -0.215], [-0.045, -0.13], [-0.07, -0.04], [-0.05, 0.05]], 3.6, '#6e5544'); hf.ST([[-0.02, -0.225], [-0.02, -0.16], [-0.035, -0.1]], 2.4, '#a08c78');   // a strand that got out
    const k = h0([[-0.56, -0.03]])[0]; for (const [p, w] of [[[k, add(k, [-16, 12]), add(k, [-20, 34]), add(k, [-14, 58])], 12], [[k, add(k, [-7, 16]), add(k, [-6, 40]), add(k, [2, 66])], 11]]) { f.stroke(p, w + 4, INK, { taper: 'no' }); f.stroke(p, w, LIN.c); f.stroke(p.map(q => add(q, [1.4, 0])), w * 0.34, LIN.l, { op: 0.8 }); f.stroke(p.map(q => add(q, [-2.4, 0])), w * 0.3, LIN.d, { op: 0.8 }); }
    on(f, [add(k, [-9, -5]), add(k, [0, -10]), add(k, [8, -5]), add(k, [9, 5]), add(k, [1, 9]), add(k, [-8, 6])], wool(f, LIN, { maxShade: 4, inkHeavy: 2.8 }), () => { f.stroke([add(k, [7, -6]), add(k, [0, -1]), add(k, [-2, 8])], 2.6, LIN.dd); f.stroke([add(k, [0, -9]), add(k, [-4, -2]), add(k, [-9, 1])], 2.2, LIN.dd); }); }
  // ---- the vinegar cloth, wrung and knotted, the wet showing darker
  f.bone('torso');
  { const U = [[322, 306], [340, 322], [366, 328], [392, 318], [404, 302]], ws = [13, 20, 22, 20, 12]; f.flat(V2.band(U.map(q => add(q, [2, 7])), ws), '#0c0808', { op: 0.45 }); on(f, V2.band(U, ws), wool(f, VIN, { maxShade: 7, inkHeavy: 3 }), () => { for (let i = 0; i < 9; i++) { const t = i / 8, k = t * 4, j = Math.min(3, k | 0), p = lerp(U[j], U[j + 1], k - j); V2.fold(f, [add(p, [-9, -8]), p, add(p, [9, 9])], 4.6, VIN, { grow: 0, op: 0.85 }); } });
    const k = [386, 324]; for (const p of [[[k[0], k[1]], [380, 340], [370, 352], [366, 366]], [[k[0], k[1]], [396, 338], [398, 354], [392, 370]]]) { const b = V2.band(p, [9, 13, 16, 15]); on(f, b, wool(f, VIN, { maxShade: 5, inkHeavy: 2.8 }), () => { V2.fold(f, p, 5, VIN, { open: 1 }); }); } on(f, [[-9, -4], [0, -9], [9, -5], [10, 4], [2, 9], [-8, 7]].map(q => add(k, q)), wool(f, VIN, { maxShade: 4, inkHeavy: 2.8 }), () => { f.stroke([[-8, -5], [-1, 0], [1, 9]].map(q => add(k, q)), 2.6, VIN.dd); f.stroke([[0, -9], [4, -2], [10, 3]].map(q => add(k, q)), 2.2, VIN.dd); }); }

  // ---- near arm: sleeve rolled and pinned, a forearm that has held men down, the hand flat with her weight on it
  T2.bareArm(f, SN, EN, WN, tbl ? [64, 58, 50, 56, 35] : [68, 64, 54, 62, 38], SK.skin, ['upperarm_n', 'forearm_n'], split, side, { swell: true });
  f.bone('upperarm_n'); T2.rolledSleeve(f, SN, EN, 74, 70, 0.6, HAB.c);
  { const p = lp(SN, EN, 0.72, -20), q = lp(SN, EN, 0.84, -12); f.line([p, q], 3.4, INK, { straight: true }); f.line([p, q], 1.7, '#c8ccd0', { straight: true }); f.flat(ell(p, 2.6, 2.6, 0, 8), '#e4e8ea', { stroke: INK, sw: 1.1 }); }
  if (tbl) { f.bone('hand_n'); pressHand(f, HN, 0.44, 74, SK.skin, SK.shade, -1, { tips: FROST, el: 0.36, spread: 1.6, press: 0.5, fw: 1.05, stand: 0.245 }); }
  if (!tbl) f.bone('hand_n'), flatHand(f, [WN[0] - 2, 498], -0.05, 74, SK.skin, SK.shade, { thumb: 'far', tips: FROST, spread: 1.6, fw: 1.05, dep: 0.36 });
  if (!room) { f.bone('head'); breath(f, hf([[0.4, 0.27]])[0], [1, 0.0]); }
  return tbl ? behindTable(f, 526, ['hand_n', 'forearm_n', 'hand_f', 'forearm_f'], ['thigh_n', 'thigh_f', 'shin_n', 'shin_f', 'foot_n', 'foot_f']) : f;
}
module.exports = { draw, heroes: [{ key: 'wenna', w: 600, h: 820, build: () => draw(false) }, { key: 'wenna_room', w: 600, h: 820, build: () => draw(true) }, { key: 'wenna_table', w: 600, h: 820, build: () => draw('table') }] };
