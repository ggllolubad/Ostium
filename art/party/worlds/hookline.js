// World I, the Hookline Fisher, redrawn (2026-12-22, art/process/GRADING.md).
// "Still fishing. The catch has changed." A line fisherman of the harbour steps, drowned on his feet and still at it: braced
// against a pull that never comes, the rod bent, watching where the line goes down. The water has let go of his face: the skin
// has slid a hand's breadth down the skull like a wet cloth, so his eyes look out over the top of it and the slack of it hangs
// off the jaw. In the creel, somebody has got a hand out from under the lid.
// Sides (he faces right, breast turned to us): near arm is his right, holding the butt low at the hip, back of the hand to us;
// the far, left hand is beyond the rod, its fingers coming over it toward us. Weight on the back (near) leg, the far foot out.
// Behind to front: far leg, far arm, near leg, the coat's skirt, body, creel on its strap, head, rod between the two hands.
// Gear: a tarred linen coat to the shins, belted, with sea boots under it; a boiled-leather hat with a long tail to its brim;
// ash rod with cord whippings; hand-forged hook a foot long; a gaff through the belt.
'use strict';
const H5 = require('./kit_hand5');
const D = require('./kit_flesh_dA');
const { K, KI, E, INK, pal, clip, plane, seeded, hatch, open, flesh, cloth, leather, tube, hand, fist, sleeve, limb2, torn, tornTube, face, marbling, crab, runlet, threads, split, side } = D;
const { foeBase, chain } = K;
const { add, sub, mul, lerp, rot, mix, lp, ell, norm, Fig } = E;
const { fx, humanJoints } = KI;
const V = require('./kit_vessel2'), T2 = require('./kit_touch2');

function hooklineFisher() {
  const f = new Fig(foeBase(125, { shadowTint: '#28283a', mud: '#1e241e', grimeY: 660 }));
  const X = fx(f);
  const skin = pal('#a5aca0', { d: '#646c80', dd: '#34384e', l: '#dbdfd0' }), oil = pal('#6e5a28', { d: '#3c2f16', dd: '#1c160c', l: '#ab9350' }), oilF = pal('#4c3e1e', { d: '#281f10', dd: '#120e08', l: '#7a683a' }), lining = pal('#2c271c', { d: '#17140e', dd: '#0a0906', l: '#4c4532' });
  const boot = pal('#3a3028', { d: '#1e1815', dd: '#0e0b0a', l: '#74624e' }), hide = pal('#4e3722', { d: '#291b12', dd: '#130c08', l: '#8f6b44' }), wick = pal('#86724a', { d: '#4a3c28', dd: '#241c12', l: '#bca877' }), lin = pal('#8f8b78', { d: '#55565a', dd: '#2e3038', l: '#c6c1a8' });
  const P = [258, 474], N = [292, 300], T = [268, 428];
  const R0 = [226, 536], RC = [506, 60], R1 = [566, 176];
  const rodAt = t => add(add(mul(R0, (1 - t) ** 2), mul(RC, 2 * t * (1 - t))), mul(R1, t * t)), rodDir = t => norm(add(mul(sub(RC, R0), 2 * (1 - t)), mul(sub(R1, RC), 2 * t))), rodA = t => { const d = rodDir(t); return Math.atan2(d[1], d[0]); };
  const tN = 0.1, tF = 0.33, gN = rodAt(tN), gF = rodAt(tF);
  const SN = [250, 330], EN = [196, 414], WN = add(gN, [-31, -14]), SF = [334, 326], EF = [424, 402], WF = add(gF, [24, 27]);
  const HN = [232, 470], KN = [206, 614], AN = [176, 742], HF = [292, 482], KF = [346, 606], AF = [378, 742];
  humanJoints(f, { P, T, N, SN, EN, WN, SF, EF, WF, HN, KN, AN, HF, KF, AF });
  f.joint('rod', gN, 'hand_n').joint('line', R1, 'rod').joint('creel', [186, 452], 'pelvis').joint('coat_tail', [236, 466], 'pelvis');

  // ================================================================ sea boots, one skin from thigh to sole, slumped and creased
  const seaBoot = (b, Hp, Kn, An, ws, p) => {
    const u = norm(sub(Hp, Kn)), v = norm(sub(An, Kn));
    split(f, () => { const o = chain([Hp, lerp(Hp, Kn, 0.88), Kn, lerp(Kn, An, 0.14), An], [ws[0], ws[1] * 1.03, ws[1], ws[1] * 0.98, ws[2]], { bq: [[3, 0.26, 0.2, 0.2]], bp: [[1, 1, 0.1, 0.4]] });
      f.part(o, leather(f, p, { maxShade: 13, cast: false }));
      clip(f, o, () => { plane(f, [lp(Kn, An, -0.02, -ws[1] * 0.12), lp(Kn, An, 0.08, -ws[1] * 0.36), lp(Kn, An, 0.4, -ws[1] * 0.34), lp(Kn, An, 0.72, -ws[2] * 0.3), lp(Kn, An, 0.4, -ws[1] * 0.1)], p.l, 0.5);
        for (const [t, w] of [[0.64, 5], [0.76, 6], [0.88, 6]]) V.fold(f, [lp(Kn, An, t - 0.05, -ws[2] * 0.62), lp(Kn, An, t + 0.02, -2), lp(Kn, An, t - 0.02, ws[2] * 0.62)], w, p);
        for (const t of [0.02, 0.13]) V.fold(f, [lp(Kn, An, t, ws[1] * 0.6), lp(Kn, An, t + 0.03, ws[1] * 0.1), lp(Kn, An, t - 0.02, -ws[1] * 0.25)], 5, p);
        f.line([lp(Kn, An, 0.0, ws[1] * 0.22), lp(Kn, An, 0.5, ws[1] * 0.2), lp(Kn, An, 0.98, ws[2] * 0.2)], 1.3, p.dd, { op: 0.8 }); f.stitches([lp(Kn, An, 0.0, ws[1] * 0.28), lp(Kn, An, 0.5, ws[1] * 0.26), lp(Kn, An, 0.98, ws[2] * 0.28)], p.l, 0.9); });
    }, [[b[0], side(Kn, u, 24)], [b[1], side(Kn, v, 24)]]);
    f.bone(b[2]); const [x, y] = An, sh = [[x - 20, y - 14], [x - 23, y + 12], [x - 26, 776], [x - 22, 790, 1], [x + 12, 789], [x + 36, 790], [x + 68, 790, 1], [x + 74, 781], [x + 66, 768], [x + 44, 759], [x + 28, 750], [x + 20, y - 4], [x + 18, y - 16], [x, y - 8]];
    f.part(sh, leather(f, p, { maxShade: 11 })); clip(f, sh, () => { plane(f, [[x + 14, y], [x + 32, 756], [x + 60, 768], [x + 50, 773], [x + 22, 764]], p.l, 0.55); f.line([[x - 28, 779], [x + 10, 777], [x + 40, 780], [x + 76, 781]], 1.7, INK, { op: 0.85 }); for (const q of [30, 38]) f.stroke([[x + q, 752], [x + q - 5, 764], [x + q - 1, 776]], 2, INK, { op: 0.7 }); plane(f, [[x - 30, 764], [x, 772], [x + 80, 774], [x + 80, 795], [x - 30, 795]], '#2c3a2c', 0.4); V.fold(f, [[x - 24, y + 2], [x, y + 9], [x + 20, y]], 5, p); });
  };
  seaBoot(['thigh_f', 'shin_f', 'foot_f'], HF, KF, AF, [66, 50, 38], pal('#2c2520', { d: '#171311', dd: '#0a0807', l: '#574a3c' }));

  // ================================================================ far arm, up to the rod, elbow hung under it
  sleeve(f, SF, EF, WF, [58, 54, 48, 48, 38], oilF, ['upperarm_f', 'forearm_f'], { full: 0.4 });
  f.bone('forearm_f'); { const c = lerp(EF, WF, 0.94), d = norm(sub(WF, EF)), n = [-d[1], d[0]], q = [add(c, add(mul(n, 24), mul(d, -13))), add(c, add(mul(n, 26), mul(d, 5))), add(c, mul(d, 10)), add(c, add(mul(n, -26), mul(d, 4))), add(c, add(mul(n, -24), mul(d, -13))), add(c, mul(d, -7))]; f.part(q, cloth(f, oilF, { inkW: 1.5, inkHeavy: 2.6 })); f.stitches([add(c, add(mul(n, 24), mul(d, 1))), add(c, mul(d, 6)), add(c, add(mul(n, -24), mul(d, 0)))], oilF.l, 1); }
  f.bone('hand_f'); H5.re(f, () => fist(f, gF, rodA(tF), WF, 47, skin, { view: 'tips', part: 'behind', r: 7, ww: 0.3 }), () => 0);

  // ================================================================ near leg
  seaBoot(['thigh_n', 'shin_n', 'foot_n'], HN, KN, AN, [70, 54, 40], boot);
  f.bone('shin_n'); X.barnacles([[...lp(KN, AN, 0.5, 20), 5.4], [...lp(KN, AN, 0.58, 22), 4], [...lp(KN, AN, 0.54, 14), 3.4]]);

  // ================================================================ the coat's skirt: from the belt over two braced legs, open down the front
  f.bone('coat_tail');
  { const hem = torn(f, [[154, 664], [180, 674], [220, 672], [262, 680], [300, 676], [318, 668]], 15, [0, 1], { step: 26 }), back = [[320, 452], [352, 520], [382, 600], [398, 664], [384, 672], [340, 664], [306, 664], [290, 560], [280, 470]];
    f.part(back, cloth(f, lining, { cast: false })); clip(f, back, () => { plane(f, [[336, 480], [356, 520], [388, 610], [400, 670], [380, 676], [362, 600], [338, 520]], oil.c, 1); V.fold(f, [[338, 474], [360, 560], [382, 668]], 7, oil); f.stroke([[330, 480], [346, 540], [372, 672]], 3, INK, { op: 0.9 }); }); f.line([[320, 452], [352, 520], [382, 600], [398, 664]], 2, INK);
    const sk = [[222, 450], [206, 500], [188, 560], [168, 620], ...hem, [322, 600], [324, 540], [330, 490], [336, 452], [280, 462]];
    f.part(sk, cloth(f, oil, { maxShade: 26, castOp: 0.5 }));
    clip(f, sk, () => {
      // it breaks where he breaks it: gathered at the belt, over the braced thigh, off the near knee
      plane(f, [[262, 462], [296, 462], [316, 480], [314, 560], [318, 660], [290, 676], [276, 600], [268, 520]], oil.l, 0.4);
      plane(f, [[204, 560], [222, 572], [230, 606], [222, 640], [206, 620], [196, 590]], oil.l, 0.42);
      for (const [q, w] of [[[[238, 462], [226, 520], [196, 590], [176, 668]], 12], [[[256, 464], [252, 540], [240, 610], [238, 676]], 13], [[[282, 466], [284, 540], [274, 610], [272, 680]], 11], [[[308, 464], [310, 530], [300, 600], [302, 676]], 9]]) V.fold(f, q, w, oil, { grow: 0.7, open: true });
      for (const [a, b, c] of [[[226, 456], [232, 476], [228, 494]], [[270, 462], [272, 480], [266, 498]], [[296, 462], [298, 478], [296, 492]], [[320, 458], [320, 474], [322, 490]]]) f.stroke([a, b, c], 3, INK, { op: 0.8 });
      plane(f, [[140, 640], [190, 628], [240, 642], [290, 632], [330, 640], [330, 700], [140, 700]], '#2b3626', 0.5); f.line([[160, 634], [192, 626], [240, 640], [290, 630], [322, 638]], 1.3, '#a2a27c', { op: 0.45 });   // tide line
      f.line([[329, 470], [320, 530], [314, 600], [312, 672]], 1.4, oil.l, { op: 0.6, dash: '5 4' });
    });
    T2.patch(f, [262, 590], -0.06, 38, 34, '#54492e'); for (const p of [[196, 676], [262, 690]]) X.drip(p); }
  // ================================================================ body: a lean man's ribs and shoulders under stiff cloth
  f.bone('torso');
  const bd = [[268, 288], [246, 298], [228, 316], [218, 350], [214, 392], [217, 430], [222, 452], [250, 464], [290, 468], [324, 462], [342, 450], [350, 420], [360, 380], [364, 346], [354, 316], [334, 300], [306, 290]];
  f.part(bd, cloth(f, oil, { maxShade: 20 }));
  clip(f, bd, () => {
    plane(f, [[318, 296], [346, 312], [358, 346], [354, 384], [338, 402], [322, 380], [316, 340]], oil.l, 0.42); plane(f, [[334, 318], [350, 336], [350, 362], [338, 370], [330, 344]], oil.l, 0.35);
    for (const [q, w] of [[[[300, 306], [282, 350], [250, 380], [222, 388]], 10], [[[352, 372], [320, 408], [286, 430], [250, 436]], 11], [[[346, 420], [316, 440], [286, 452]], 8], [[[234, 330], [230, 380], [238, 440]], 9], [[[306, 420], [300, 442], [302, 462]], 6], [[[266, 424], [262, 444], [266, 464]], 6]]) V.fold(f, q, w, oil);
    // its two fronts lapped and toggled
    f.stroke([[330, 298], [336, 350], [332, 410], [326, 464]], 3, INK, { op: 0.9 }); f.line([[322, 300], [328, 350], [324, 410], [318, 464]], 1.2, oil.l, { op: 0.6, dash: '5 4' });
  });
  for (const [x, y] of [[334, 330], [336, 366], [333, 402]]) { f.line([[x - 14, y - 2], [x, y], [x + 10, y + 1]], 3.6, INK); f.line([[x - 14, y - 2], [x, y], [x + 10, y + 1]], 1.7, '#a08c5c'); f.part(tube([[x - 7, y - 6], [x, y], [x + 7, y + 5]], [6, 7, 5]), { fill: '#cfc6a6', shadow: '#6e6650', light: '#f0ead0', shade: 0.4, inkW: 1.1, inkHeavy: 1.9, cast: false, hatch: false }); }
  // belt, gaff thrust through it
  { const gf = [[322, 398], [306, 440], [286, 494], [272, 534]]; f.line(gf, 9.5, INK); f.line(gf, 6.4, '#6a5030'); f.line(gf.map(q => add(q, [1.6, 0])), 1.4, '#a88a5a', { op: 0.8 }); const h = gf[3]; const hk = [add(h, [-4, -8]), add(h, [-8, 14]), add(h, [2, 30]), add(h, [18, 26]), add(h, [23, 8]), add(h, [20, -3])]; f.line(hk, 7.5, INK); f.line(hk, 4.4, '#5a5852'); f.line(hk.slice(1, 5).map(q => add(q, [1, -1])), 1.2, '#b6b4a6', { op: 0.8 }); f.part([add(h, [18, 0]), add(h, [20, -12, 1]), add(h, [27, 2])], { fill: '#8a887c', inkW: 1, inkHeavy: 1.4, cast: false, hatch: false }); for (const t of [0.0, 0.3, 0.6]) f.line([add(h, [-7 + t * 3, -12 - t * 14]), add(h, [6 + t * 3, -8 - t * 14])], 2.4, '#2a2014'); }
  { const b = [[218, 440], [252, 452], [290, 456], [326, 450], [346, 439], [346, 453], [328, 465], [290, 471], [250, 467], [217, 455]]; f.part(b, leather(f, hide, { inkW: 1.6, inkHeavy: 2.8, k: 0.8 })); f.line([[220, 445], [252, 457], [290, 461], [326, 455]], 1.2, hide.l, { op: 0.7 }); f.part([[300, 450], [318, 447], [320, 468], [302, 472]], { fill: '#77705c', shadow: '#36322a', light: '#b8b196', sharp: true, inkW: 1.4, inkHeavy: 2, cast: false, hatch: false }); f.flat([[305, 455], [314, 453], [315, 464], [306, 466]], '#1c1510'); f.line([[302, 461], [317, 458]], 2, '#a8a088'); }
  // the creel's strap, over the far shoulder and back under the arm
  T2.hideBand(f, [[340, 304], [318, 344], [278, 396], [228, 440]], 13, { col: hide.c });
  // collar stood up round the neck
  { const c = [[256, 300], [262, 276], [284, 268], [318, 272], [338, 288], [342, 306], [326, 312], [304, 306], [280, 306], [262, 312]]; f.part(c, cloth(f, oilF, { maxShade: 9 })); clip(f, c, () => { V.fold(f, [[266, 306], [276, 290], [290, 280]], 6, oilF); V.fold(f, [[306, 306], [318, 292], [330, 288]], 6, oilF); }); f.stitches([[262, 304], [282, 299], [306, 299], [336, 303]], oilF.l, 1); }

  // ================================================================ creel: split willow, wet, somebody in it
  f.bone('creel');
  { const c = [170, 500], B = q => q.map(z => add(c, z)), ck = B([[-30, -36], [0, -32], [38, -38], [44, -4], [42, 30], [30, 44], [0, 49], [-28, 43], [-40, 26], [-40, -6]]);
    f.stroke([[214, 444], [196, 462], [190, 470]], 12, INK); f.stroke([[214, 444], [197, 461], [191, 469]], 8, hide.c);
    f.flat(B([[-34, -36], [0, -52], [40, -40], [36, -24], [-30, -22]]), '#0a0808');
    // the hand: four bloodless fingers over the rim, pushing the lid up
    const hp = pal('#b9bfb8', { d: '#6c7690', l: '#e6e9de' });
    f.part(ck, cloth(f, wick, { maxShade: 18, tex: null, inkW: 1.6, inkHeavy: 3 }));
    clip(f, ck, () => { f.flat(B([[-46, -44], [48, -44], [48, 54], [-46, 54]]), wick.dd); const o = q => add(c, [q[0], q[1] + 7 * (1 - (q[0] / 42) ** 2)]);
      for (let i = 0; i < 8; i++) { const x = -37 + i * 10.8; f.line([o([x, -44]), o([x, 0]), o([x * 0.9, 50])], 4, wick.d); }   // the uprights
      for (let j = 0; j < 15; j++) { const y = -40 + j * 6.1; for (let i = -1; i < 5; i++) { const x = -40 + i * 21.6 + (j % 2 ? 10.8 : 0), w = 3.4 + f.r() * 0.8, cc = mix(wick.c, f.r() < 0.4 ? '#5e4c2e' : '#a8956a', f.r() * 0.45); f.part([o([x - 2, y + 1]), o([x + 5, y - w * 0.8]), o([x + 11, y - w]), o([x + 17, y - w * 0.8]), o([x + 24, y + 1]), o([x + 17, y + w * 0.8]), o([x + 11, y + w]), o([x + 5, y + w * 0.8])], { fill: cc, shadow: wick.d, light: wick.l, shade: 0.4, hi: 0.2, inkW: 0.9, inkHeavy: 1.3, cast: false, hatch: false }); } }   // the withies, over and under
      plane(f, B([[-44, -40], [-14, -40], [-16, 50], [-44, 50]]), wick.dd, 0.5); plane(f, B([[-44, 20], [46, 24], [46, 54], [-44, 54]]), '#22301f', 0.45); });
    f.line(B([[-31, -36], [0, -31], [38, -38]]), 6.5, INK); f.line(B([[-31, -36], [0, -31], [38, -38]]), 3.6, wick.l);
    hatch(f, B([[-40, -4], [-38, 30]]), B([[-20, -4], [-20, 34]]), 7, { op: 0.4 });
    const lid = B([[-40, -52], [-6, -64], [34, -76], [44, -66], [42, -56], [6, -46], [-34, -36], [-42, -42]]); f.part(lid, cloth(f, wick, { maxShade: 8, inkW: 1.6, inkHeavy: 2.8 })); clip(f, lid, () => { for (let i = 0; i < 11; i++) f.line(B([[-40 + i * 8, -40 - i * 2.4], [-44 + i * 8, -56 - i * 2.4]]), 1.6, wick.dd, { op: 0.7 }); f.line(B([[-40, -46], [40, -68]]), 1.4, wick.l, { op: 0.8 }); });
    for (const [x, l, a] of [[-10, 24, 0.12], [0, 29, 0.04], [10, 28, -0.05], [20, 23, -0.14]]) { const q = [[x, -50 - x * 0.1], [x + 1, -39], [x + 1 + a * 10, -38 + l * 0.55], [x + a * 16, -38 + l]]; f.part(B(tube(q, [9.4, 9.8, 9, 7])), flesh(f, hp, { inkW: 1.2, inkHeavy: 2, cast: true, hatch: false, shade: 0.35, maxShade: 4 })); f.flat(B(ell([x + a * 15, -37 + l * 0.94], 2.7, 3.8, 0, 8)), '#4c5478'); f.line(B([[x - 3, -37 + l * 0.42], [x + 4, -37 + l * 0.42]]), 1, INK, { op: 0.55 }); }
    for (const p of [[-18, 60], [14, 58]]) X.drip(add(c, p)); f.stroke(B([[-30, 40], [-34, 62], [-28, 84]]), 5, '#262a16'); f.stroke(B([[-29, 44], [-32, 62], [-28, 76]]), 1.4, '#6a7040'); }

  // ================================================================ head
  f.bone('head');
  const HC = [318, 232], hA = 0.3, H = 96;
  { const nk = E.limb([288, 312], [306, 262], 46, 44), hw = nk; f.part(nk, flesh(f, skin, { shade: 0.4, maxShade: 14 })); f.stroke([[300, 306], [312, 288], [316, 268]], 2.4, INK, { op: 0.6 }); }
  const F = face(f, HC, hA, H), { hf, P: FP, FL, LN, ST, clip: FC, wrap } = F;
  // what the skin has left bare: the brow and the sockets, dark and wet, the bone showing where the light gets under the brim
  const bare = [[-0.34, -0.3], [0.0, -0.44], [0.26, -0.4], [0.33, -0.24], [0.31, -0.12], [0.34, 0.0], [0.2, 0.14], [-0.2, 0.1], [-0.36, -0.1]];
  FP(bare, { fill: '#6e6660', shadow: '#241c24', light: '#a8a090', shade: 0.4, maxShade: 14, inkW: 1.6, inkHeavy: 2.6 });
  FC(bare, () => { FL([[0.1, -0.24], [0.24, -0.27], [0.34, -0.22], [0.34, -0.15], [0.2, -0.17], [0.08, -0.16]], '#b9b09a', 0.75); FL([[-0.4, -0.5], [0.4, -0.5], [0.4, -0.27], [0.1, -0.27], [-0.1, -0.2], [-0.4, -0.12]], '#120e14', 0.75); FL([[0.02, -0.12], [0.14, -0.15], [0.27, -0.12], [0.3, -0.02], [0.16, 0.04], [0.02, 0.0]], '#1a1018', 0.95); ST([[-0.2, -0.08], [-0.06, 0.0], [0.04, 0.02]], 3, '#5a2c30', 0.7); });
  // the eye itself, still where eyes are: clouded, turned down along the line, no lid left to shut on it
  FL([[0.09, -0.085], [0.135, -0.118], [0.2, -0.122], [0.25, -0.09], [0.24, -0.03], [0.18, 0.0], [0.11, -0.02]], '#cfd2be'); FL([[0.09, -0.085], [0.135, -0.118], [0.2, -0.122], [0.25, -0.09], [0.2, -0.092], [0.13, -0.088]], '#5c5a60', 0.7);
  FL(E.ell([0.198, -0.05], 0.03, 0.034, 0, 10), '#8f9c94'); FL(E.ell([0.203, -0.046], 0.013, 0.016, 0, 8), '#1c2024'); LN([[0.1, -0.03], [0.14, -0.05]], 0.9, '#8a3a34', 0.7); FL([[0.31, -0.1], [0.34, -0.09], [0.335, -0.03], [0.312, -0.03]], '#cfd2be');
  // the face, slid: its own eye-holes empty and drooping a finger below the eyes, everything under them hung lower and longer
  const fc = [[-0.3, 0.02], [-0.16, 0.06], [-0.02, 0.04], [0.06, 0.075], [0.16, 0.085], [0.25, 0.045], [0.31, 0.01], [0.36, 0.04], [0.4, 0.14], [0.44, 0.24], [0.45, 0.31], [0.41, 0.35], [0.39, 0.38], [0.41, 0.44], [0.39, 0.52], [0.4, 0.6], [0.36, 0.71], [0.27, 0.8], [0.16, 0.8], [0.08, 0.7], [-0.02, 0.6], [-0.14, 0.52], [-0.26, 0.38], [-0.34, 0.2]];
  FP(fc, { fill: skin.c, shade: 0, hi: 0, inkW: 0, inkHeavy: 0, tex: 'mottle125', texOp: 0.14 });
  FC(fc, () => { const ed = [[0.02, 0.0], [0.07, 0.14], [0.06, 0.25], [0.0, 0.36], [0.03, 0.46], [0.12, 0.54], [0.15, 0.66], [0.24, 0.76]];
    FL([...ed, [0.3, 0.95], [-0.5, 0.9], [-0.5, -0.1]], skin.d, 0.9); FL([[-0.12, 0.0], [-0.1, 0.24], [-0.14, 0.38], [0.0, 0.56], [0.1, 0.8], [-0.5, 0.8], [-0.5, 0.0]], skin.dd, 0.35); wrap(ed, [[-0.34, 0.06], [-0.34, 0.28], [-0.14, 0.54], [0.06, 0.74], [0.2, 0.84]], 14, 0.38);
    FL([[0.1, 0.14], [0.2, 0.13], [0.27, 0.1], [0.3, 0.2], [0.27, 0.32], [0.17, 0.33], [0.1, 0.25]], skin.l, 0.5);
    // the long folds the weight has pulled into it
    for (const [q, w] of [[[[-0.02, 0.08], [0.0, 0.24], [-0.08, 0.42]], 4], [[[0.09, 0.12], [0.11, 0.3], [0.05, 0.46], [0.1, 0.62]], 4.4], [[[0.24, 0.28], [0.18, 0.4], [0.17, 0.54], [0.22, 0.7]], 4.6], [[[-0.14, 0.1], [-0.16, 0.28], [-0.12, 0.42]], 3.2]]) { ST(q, w, skin.dd, 0.6); LN(q.map(z => [z[0] - 0.006, z[1]]), 1.4, INK, 0.75); ST(q.map(z => [z[0] + 0.035, z[1]]), w * 0.9, skin.l, 0.4); }
    FL([[0.26, 0.6], [0.36, 0.58], [0.37, 0.68], [0.29, 0.74]], skin.l, 0.45); marbling(f, hf([[-0.18, 0.2]])[0], 0.9, 13, '#50527e', 1.4); });
  // the upper hem of it, thick and wet, and the empty lids
  LN([[-0.3, 0.02], [-0.16, 0.06], [-0.02, 0.04], [0.06, 0.075], [0.16, 0.085], [0.25, 0.045], [0.31, 0.01], [0.36, 0.04]], 3, INK); LN([[-0.28, 0.045], [-0.15, 0.084], [-0.02, 0.066], [0.06, 0.1], [0.16, 0.11], [0.25, 0.072], [0.31, 0.036]], 2, skin.l, 0.8);
  LN([[0.06, 0.14], [0.14, 0.165], [0.24, 0.125]], 1.5, INK, 0.65); for (const x of [0.1, 0.15, 0.2]) LN([[x, 0.1], [x + 0.004, 0.128]], 1, INK, 0.7);
  // nose: the skin of it an empty thumb-stall hung over the lip
  FP([[0.33, 0.06], [0.39, 0.13], [0.45, 0.25], [0.465, 0.34], [0.43, 0.385], [0.37, 0.38], [0.32, 0.35], [0.3, 0.29], [0.34, 0.2]], { fill: mix(skin.c, '#7a6a80', 0.2), shadow: skin.d, light: skin.l, shade: 0.34, maxShade: 6, inkW: 0, inkHeavy: 0 });
  LN([[0.36, 0.05], [0.4, 0.14], [0.45, 0.25], [0.465, 0.34], [0.43, 0.385], [0.375, 0.382]], 2.5); LN([[0.335, 0.2], [0.302, 0.28], [0.316, 0.345], [0.35, 0.36]], 1.7, INK, 0.85); FL([[0.36, 0.365], [0.39, 0.35], [0.43, 0.36], [0.4, 0.383]], '#160f16'); LN([[0.375, 0.16], [0.41, 0.25], [0.42, 0.32]], 2.2, skin.l, 0.7);
  // the mouth dragged down at the corner, the lower teeth bare in it
  FL([[0.19, 0.6], [0.2, 0.53], [0.26, 0.475], [0.34, 0.455], [0.405, 0.465], [0.4, 0.52], [0.33, 0.55], [0.26, 0.6], [0.21, 0.65]], '#170d14');
  for (const [x, y, w] of [[0.365, 0.515, 0.026], [0.335, 0.525, 0.026], [0.305, 0.54, 0.026], [0.277, 0.56, 0.024]]) { FL([[x - w / 2, y - 0.035], [x + w / 2, y - 0.04], [x + w / 2, y + 0.02], [x - w / 2, y + 0.026]], '#b5ab86'); LN([[x - w / 2, y - 0.035], [x - w / 2, y + 0.022]], 0.9); }
  LN([[0.19, 0.62], [0.2, 0.53], [0.26, 0.47], [0.34, 0.448], [0.41, 0.458]], 2.6, '#5a6080'); LN([[0.2, 0.655], [0.262, 0.61], [0.33, 0.565], [0.4, 0.545]], 3, '#5a6080'); LN([[0.18, 0.63], [0.19, 0.525], [0.255, 0.46], [0.34, 0.437], [0.41, 0.447]], 1.3, INK, 0.75);
  LN([[0.39, 0.55], [0.4, 0.6], [0.36, 0.71], [0.27, 0.8], [0.16, 0.8], [0.08, 0.7], [-0.02, 0.6], [-0.14, 0.52], [-0.26, 0.38]], 3); LN([[0.41, 0.4], [0.415, 0.44], [0.405, 0.465]], 2);
  runlet(f, hf([[0.3, 0.78], [0.3, 0.86]]), 2.2, 0.7); runlet(f, hf([[0.43, 0.39], [0.435, 0.43]]), 1.8, 0.7);
  // hair, what there is, stuck behind the slack
  for (const [q, w] of [[[[-0.24, -0.1], [-0.3, 0.12], [-0.27, 0.34]], 6], [[[-0.17, -0.1], [-0.2, 0.06], [-0.23, 0.2]], 4], [[[-0.32, -0.1], [-0.37, 0.14], [-0.36, 0.3]], 5]]) { ST(q, w + 1.6, INK); ST(q, w, '#57574a'); }
  // the hat: gored crown, brim short over the eyes and long down the neck, its underside black against the face
  { const hat = pal('#5f4d24', { d: '#33280f', dd: '#181208', l: '#a08a4c' });
    FP([[-0.6, -0.02], [-0.3, -0.2], [0.1, -0.33], [0.44, -0.34], [0.6, -0.28], [0.52, -0.22], [0.3, -0.24], [0.05, -0.2], [-0.24, -0.06], [-0.52, 0.16]], { fill: '#1a150c', shadow: '#0a0806', shade: 0.3, inkW: 1.4, inkHeavy: 2 });
    const br = [[-1.02, 0.34], [-0.96, 0.08], [-0.76, -0.16], [-0.48, -0.32], [-0.1, -0.42], [0.34, -0.46], [0.6, -0.4], [0.7, -0.29], [0.62, -0.25], [0.4, -0.31], [0.08, -0.29], [-0.26, -0.18], [-0.52, 0.0], [-0.74, 0.2], [-0.9, 0.38]];
    const cr = [[-0.56, -0.2], [-0.6, -0.42], [-0.5, -0.64], [-0.28, -0.78], [-0.08, -0.74], [0.08, -0.78], [0.28, -0.7], [0.42, -0.54], [0.46, -0.4], [0.2, -0.36], [-0.16, -0.33]];
    FP(cr, Object.assign(leather(f, hat), { inkW: 1.8, inkHeavy: 3.4, maxShade: 15 }));
    FC(cr, () => { FL([[0.06, -0.74], [0.24, -0.68], [0.38, -0.54], [0.4, -0.44], [0.24, -0.44], [0.14, -0.58]], hat.l, 0.5); FL([[-0.42, -0.66], [-0.28, -0.74], [-0.14, -0.7], [-0.24, -0.6]], hat.l, 0.35); for (const q of [[[-0.09, -0.75], [0.0, -0.56], [0.03, -0.34]], [[-0.1, -0.75], [-0.32, -0.58], [-0.4, -0.28]]]) { LN(q, 1.8, hat.dd, 0.9); f.stitches(hf(q.map(z => [z[0] + 0.03, z[1]])), hat.l, 1); } ST([[-0.5, -0.36], [-0.2, -0.46], [0.1, -0.5]], 5, hat.dd, 0.5); ST([[-0.2, -0.76], [-0.09, -0.68], [0.04, -0.7], [0.1, -0.77]], 5, hat.dd, 0.75); ST([[0.12, -0.5], [0.26, -0.56], [0.4, -0.5]], 4, hat.dd, 0.6); });
    FP(br, Object.assign(leather(f, hat), { inkW: 1.8, inkHeavy: 3, maxShade: 9 })); FC(br, () => { FL([[-0.5, -0.26], [-0.1, -0.36], [0.34, -0.4], [0.56, -0.35], [0.36, -0.36], [0.0, -0.32], [-0.4, -0.18]], hat.l, 0.5); f.stitches(hf([[-0.92, 0.28], [-0.82, 0.06], [-0.6, -0.12], [-0.28, -0.24], [0.08, -0.33], [0.4, -0.35], [0.62, -0.3]]), hat.l, 1); for (const q of [[[-0.7, -0.14], [-0.66, 0.0], [-0.72, 0.12]], [[-0.36, -0.3], [-0.3, -0.24], [-0.32, -0.16]]]) ST(q, 3.6, hat.dd, 0.6); });
    for (const x of [[-0.95, 0.42], [0.68, -0.2]]) X.drip(add(hf([x])[0], [0, 6])); }

  // ================================================================ rod, line, hook
  f.bone('rod');
  { const rp = []; for (let i = 0; i <= 32; i++) rp.push(rodAt(i / 32)); f.part(chain(rp, rp.map((_, i) => 14.5 - i * 0.3)), { fill: '#6b5032', shadow: '#2c1e12', light: '#b08e5e', shade: 0.42, hi: 0.2, maxShade: 6, inkW: 1.5, inkHeavy: 2.6, hatch: false });
    const nq = t => { const d = rodDir(t); return [-d[1], d[0]]; };
    for (let i = 0; i < 26; i++) { const t = 0.02 + i * 0.037, l = 0.03 + f.r() * 0.03, k = (f.r() - 0.5) * 7 * (1 - t * 0.6); f.line([add(rodAt(t), mul(nq(t), k)), add(rodAt(t + l), mul(nq(t + l), k * 0.9))], 0.9, '#2c1e12', { op: 0.6 }); }
    for (const [a, b] of [[0.0, 0.035], [0.19, 0.225], [0.46, 0.485], [0.66, 0.682], [0.83, 0.85], [0.965, 0.995]]) for (let t = a; t <= b; t += 0.0058) { const w = 8.6 - t * 5; f.line([add(rodAt(t), mul(nq(t), -w)), add(rodAt(t + 0.003), mul(nq(t), w))], 2.4, INK); f.line([add(rodAt(t), mul(nq(t), -w * 0.8)), add(rodAt(t + 0.003), mul(nq(t), w * 0.7))], 1.4, '#a89a70'); }
    // the line runs down the rod through its whippings and is made fast above the near hand
    f.line([0.24, 0.35, 0.47, 0.58, 0.67, 0.76, 0.84, 0.92, 0.985].map((t, i) => add(rodAt(t), mul(nq(t), (i % 2 ? 11 : 8) - t * 3))), 1.2, '#d6d0b4', { op: 0.85 }); }
  f.bone('line');
  { const e = [R1[0] + 1, 448]; f.line([R1, lerp(R1, e, 0.5), e], 2.6, INK, { op: 0.7 }); f.line([R1, lerp(R1, e, 0.5), e], 1.3, '#d6d0b4');
    const q = z => add(e, z), sh = [[3, 0], [4, 22], [3, 48], [-3, 68], [-17, 76], [-31, 69], [-36, 53], [-34, 40]].map(q); f.line(sh, 11, INK); f.line(sh, 7.6, '#565049'); f.line(sh.map(z => add(z, [1.4, -1.2])), 2, '#aaa294', { op: 0.85 }); f.line(sh.slice(0, 5).map(z => add(z, [-2, 1])), 1.6, '#7a4326', { op: 0.8 });
    f.part([q([-39, 46]), [...q([-35, 24]), 1], q([-28, 40]), [...q([-21, 47]), 1], q([-30, 48])], { fill: '#8d8779', shadow: '#2e2a26', light: '#d0cabb', shade: 0.4, inkW: 1.4, inkHeavy: 2, cast: false, hatch: false });
    f.line([q([3, 6]), q([-6, 0]), q([0, -9]), q([10, -3]), q([5, 5])], 4.4, INK); f.line([q([3, 6]), q([-6, 0]), q([0, -9]), q([10, -3]), q([5, 5])], 2.4, '#565049');
    // what the last one left on it: a strip of somebody's sleeve with the button still on
    const rg = [q([-24, 66]), q([-10, 72]), q([-4, 84]), q([-9, 102]), [...q([-5, 116]), 1], q([-15, 108]), [...q([-20, 124]), 1], q([-24, 104]), [...q([-31, 110]), 1], q([-27, 88])]; f.part(rg, cloth(f, pal('#7c3a30', { d: '#40201e', dd: '#200e10', l: '#b06a56' }), { inkW: 1.4, inkHeavy: 2.4 })); f.stroke([q([-16, 76]), q([-15, 90]), q([-20, 108])], 3, INK, { op: 0.6 }); f.rivet(q([-10, 96]), 3, '#a89a6a'); X.drip(q([-20, 131])); }

  // ================================================================ far fingers over the rod; near arm and its fist
  f.bone('hand_f'); H5.re(f, () => fist(f, gF, rodA(tF), WF, 47, skin, { view: 'tips', part: 'over', r: 7, thumbSide: -1 }), () => { const c = lerp(EF, WF, 0.94), d = norm(sub(WF, EF)), n = [-d[1], d[0]], at = (x, y) => add(c, add(mul(n, x), mul(d, y)));   // it comes out of the cuff
    clip(f, [at(90, 4), at(26, 4), at(0, 9), at(-26, 3), at(-90, 3), at(-90, 160), at(90, 160)].map(q => [...q, 1]), () => H5.close(f, gF, rodA(tF), WF, 45, skin, { side: 'f', view: 'back', E: EF, root: 0.4, fade: 0.05, reach: 0.72 })); });
  sleeve(f, SN, EN, WN, [66, 60, 52, 52, 40], oil, ['upperarm_n', 'forearm_n'], { full: 0.45 });
  f.bone('hand_n'); H5.re(f, () => fist(f, gN, rodA(tN), WN, 49, skin, { view: 'back', r: 7, ww: 0.3, thumbSide: 1 }), () => H5.close(f, gN, rodA(tN), WN, 45, skin, { side: 'n', E: EN }));
  f.bone('forearm_n'); { const c = lerp(EN, WN, 0.95), d = norm(sub(WN, EN)), n = [-d[1], d[0]], q = [add(c, add(mul(n, 26), mul(d, -15))), add(c, add(mul(n, 28), mul(d, 4))), add(c, mul(d, 9)), add(c, add(mul(n, -28), mul(d, 4))), add(c, add(mul(n, -26), mul(d, -15))), add(c, mul(d, -9))]; f.part(q, cloth(f, oil, { inkW: 1.6, inkHeavy: 2.8 })); f.stitches([add(c, add(mul(n, 26), mul(d, 0))), add(c, mul(d, 5)), add(c, add(mul(n, -26), mul(d, 0)))], oil.l, 1); X.drip(add(c, add(mul(n, 30), [0, 8]))); }
  f.bone('root'); X.puddle([276, 789], 180, 0.36);
  return f;
}
module.exports = { hooklineFisher, heroes: [{ key: 'hookline_fisher', name: 'Hookline Fisher', tier: 'human', w: 600, h: 820, flip: true, build: hooklineFisher }] };
