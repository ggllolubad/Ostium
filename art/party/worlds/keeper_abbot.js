// THE ABBOT at his vigil before the sealed door, church (redrawn 2026-12-23; the old one is worlds/keepers.js abbot).
// The oldest man in the abbey: a heap of worn wool with a bent back, sat back on his heels, bare cracked soles behind him, the
// hood slid down on the hump. Hands locked together on the rail his hands have hollowed; eyes shut; the ear he turns to the
// door bound in linen that has been changed too seldom. Candle stubs and years of spilled wax round his knees.
// Sides: facing screen-right, seen from his right and a little from behind, so the back and the black scapular down it show
// along the left; the near arm is his right. Back to front: rail and far candles, far arm, soles, habit and scapular, girdle,
// hood on the hump, near arm, hands, neck, head, near candles. Bones and parents are the old rig's.
'use strict';
const Q = require('./kit_brethren');
const { K, E, B, INK, P, T, KK, V2, cloth, face, neck, locks, digit, plate, cord, keysOn, legs, split, side, clipDraw } = Q;
const { add, sub, mul, lerp, rot, mix, ell, Fig, smooth, norm, limb } = E;
const [W, H_] = K.TIERS.human;

// a tallow candle or its stub: runs down its sides, a dished top; p its foot
function candle(f, p, h, w, o = {}) {
  const wx = '#d8caa2', d = '#94825a', l = '#f6ecce', top = add(p, [0, -h]), j = i => { const x = Math.sin((p[0] + i) * 91.7) * 9371.3; return x - Math.floor(x); };
  const pts = [add(p, [-w * 0.7, 0]), add(p, [-w * 0.56, -h * 0.2]), add(p, [-w * 0.52, -h * 0.6]), add(top, [-w * 0.5, 3]), add(top, [-w * 0.3, -1 + 3 * j(1)]), add(top, [0, 2]), add(top, [w * 0.34, -2]), add(top, [w * 0.52, 3]), add(p, [w * 0.52, -h * 0.5]), add(p, [w * 0.6, -h * 0.16]), add(p, [w * 0.8, 0])];
  const c = f.part(pts, { fill: wx, shadow: d, light: l, shade: 0.36, maxShade: 5, inkW: 1.3, inkHeavy: 2.4, castOp: 0.3, hatch: false });
  clipDraw(f, c, () => { for (let i = 0; i < 3; i++) { const x = (-0.34 + i * 0.36) * w, L = h * (0.3 + 0.5 * j(i + 4)); f.stroke([add(top, [x, 1]), add(top, [x + 1, L * 0.5]), add(top, [x, L])], w * 0.24, l, { op: 0.8 }); f.stroke([add(top, [x + w * 0.14, 2]), add(top, [x + w * 0.15, L * 0.6]), add(top, [x + w * 0.08, L + 2])], 1.5, d, { op: 0.9 }); } if (o.lit !== false) KK.glow(f, top, w * 0.9, h * 0.5, '#ffc070', 0.6); });
  f.line([add(top, [0, 2]), add(top, [1, -5])], 1.5, '#1a120c');
  if (o.lit !== false) { KK.glow(f, add(top, [0, -12]), 34, 34, '#ff9a3a', 0.42); f.flat([add(top, [1, -3]), add(top, [4.4, -9]), add(top, [2.4, -17]), [...add(top, [0.6, -24]), 1], add(top, [-2.6, -15]), add(top, [-3, -8])], '#f0902e'); f.flat([add(top, [1, -4]), add(top, [2.8, -9]), add(top, [0.8, -17]), add(top, [-1.6, -9])], '#ffe9b0'); }
}
// wax that has run and set on the flags
function spill(f, c, rx, ry, seed) {
  const pts = []; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, x = Math.sin(seed * 13.1 + i * 7.7) * 4375.5, r = 0.72 + 0.42 * (x - Math.floor(x)); pts.push(add(c, [Math.cos(a) * rx * r, Math.sin(a) * ry * r])); }
  f.part(pts, { fill: '#cbbb90', light: '#eee2c0', shadow: '#8a784e', shade: 0.4, maxShade: 3, inkW: 1.2, inkHeavy: 1.8, castOp: 0.35, hatch: false });
  f.stroke([add(c, [-rx * 0.5, -ry * 0.1]), add(c, [0, -ry * 0.35]), add(c, [rx * 0.5, -ry * 0.05])], 1.6, '#f8f0d6', { op: 0.7 });
}

function build() {
  const f = new Fig(K.base(1613, { grimeY: null, light: [0.7, -0.5], keyTint: '#ffcf9a', shadowTint: '#1a1e2a', rim: '#9ac8ff', rimDir: [1, -0.6] }));
  const H = 98, hA = 0.44, HC = [380, 456], NB = [340, 500];
  const SN = [322, 532], EN = [384, 624], WN = [428, 560], SF = [318, 512], EF = [420, 622], WF = [446, 552];
  const WB = [300, 638], KN = [384, 776], KF = [354, 768], AN = [246, 772], AF = [202, 766];
  const hab = V2.dye('#6f6454'), habD = V2.dye('#5d5346'), scp = V2.dye('#34302c', { d: '#1c181a', l: '#7e7468', dd: '#0f0c0d' });
  const s = { tone: 'old', lid: 1, gaunt: 0.95, age: 1, brow: 0.012, chin: 0.028, chinL: -0.012, nose: { l: 0.022, d: 0.03, h: 0.014, b: 0.01 }, mouth: 'slack', browCol: '#cfc8b8', browW: 1.15, ear: false };
  f.joint('pelvis', [262, 700]).joint('torso', WB, 'pelvis').joint('head', NB, 'torso').joint('skirt', WB, 'pelvis').joint('cowl', [320, 490], 'torso');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('thigh_n', [284, 704], 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');
  f.joint('thigh_f', [262, 698], 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('keys', [240, 636], 'pelvis').joint('altar_rail', [490, 790], null);

  // ================= the rail: turned oak, its top hollowed and polished where hands have lain
  f.bone('altar_rail');
  const oak = '#5a3e26', dk = '#33231a', lt = '#94704a', wood = (o = {}) => Object.assign({ fill: oak, tex: T(f, 'wood'), texOp: 0.5, shade: 0.34, maxShade: 8, grime: false }, o);
  f.part([[398, 772, 1], [586, 761, 1], [588, 779, 1], [400, 791, 1]], wood({ fill: mix(oak, dk, 0.45) })); f.line([[402, 775], [584, 764]], 1.3, lt, { op: 0.5 });
  for (const x of [424, 476, 527, 572]) {
    const t = 562 - (x - 400) * 0.066, b = 774 - (x - 400) * 0.057, L = b - t, prof = [[0, 9], [0.05, 9], [0.07, 5.5], [0.1, 8], [0.13, 5], [0.24, 5.4], [0.42, 9.6], [0.56, 11], [0.7, 8], [0.8, 5], [0.84, 8.4], [0.87, 5.6], [0.92, 9], [1, 9.4]];
    const pts = [...prof.map(([v, w]) => [x + w, t + L * v]), ...prof.slice().reverse().map(([v, w]) => [x - w, t + L * v])], d = f.part(pts, wood({ k: 0.8 }));
    clipDraw(f, d, () => { f.stroke([[x + 4, t + L * 0.16], [x + 5.5, t + L * 0.5], [x + 3, t + L * 0.8]], 3.4, lt, { op: 0.6 }); f.stroke([[x - 6, t + L * 0.2], [x - 8, t + L * 0.55], [x - 5, t + L * 0.8]], 4, dk, { op: 0.7 }); for (const v of [0.07, 0.13, 0.81, 0.87]) f.line([[x - 11, t + L * v], [x, t + L * v + 2], [x + 11, t + L * v]], 1.3, INK, { op: 0.75 }); });
  }
  const rl = f.part([[394, 556], [396, 546], [420, 545], [444, 549], [470, 545], [520, 540], [590, 533, 1], [592, 548, 1], [590, 558, 1], [398, 573, 1], [393, 566]], wood());
  clipDraw(f, rl, () => { f.flat([[392, 540], [420, 544], [444, 548.5], [470, 544], [600, 530], [600, 540], [470, 552], [444, 556], [420, 553], [392, 556]], lt, { op: 0.85 }); f.stroke([[410, 550], [444, 553], [480, 548]], 3.4, '#e0c090', { op: 0.65 }); f.line([[392, 562], [600, 547]], 1.4, dk, { op: 0.8 }); f.line([[500, 545], [540, 544], [566, 540]], 1.1, dk, { op: 0.6 }); });
  spill(f, [476, 785], 30, 5.5, 3); candle(f, [474, 784], 48, 12); candle(f, [492, 787], 18, 13, { lit: false });
  spill(f, [545, 779], 24, 5, 8); candle(f, [542, 778], 30, 11);

  // ================= the far sleeve, seen past his breast
  f.bone('upperarm_f'); f.part(limb(SF, EF, 30, 34, { steps: 6 }), { fill: '#453c34', shadow: '#241c1a', tex: T(f, 'weave') });
  f.bone('forearm_f'); cloth(f, [[392, 600], [420, 566], [440, 546], [452, 552], [456, 572], [448, 600], [440, 632], [424, 650], [398, 646]], habD, {}, h => { h.dark([[390, 600], [440, 560], [430, 650], [390, 650]], 0.5); h.F([[442, 560], [436, 600], [420, 646]], 9, { open: 1 }); });
  f.bone('hand_f'); f.part([[436, 562], [446, 546], [458, 552], [450, 570]], { fill: mix(Q.SK.old.skin, '#5a4034', 0.3), shade: 0.4, inkW: 1.2, cast: false });
  // ================= the soles of his feet, toes turned under on the flags: heel, ball, five toes, cracked and grey with the floor
  const sole = (sfx, c, k, dark) => {
    f.bone('foot' + sfx); const sk = mix(mix(Q.SK.old.skin, '#7a6250', 0.3), '#2a1c18', dark), X = (u, v) => add(c, [u * k, v * k]), dkS = mix(sk, '#2a1614', 0.6);
    for (let i = 4; i >= 0; i--) { const u = -13 + i * 6.4, r = i ? 3.6 : 5.2; f.part([X(u - r, 19), X(u - r * 0.8, 13), X(u + r * 0.6, 13), X(u + r, 19), X(u + r * 0.8, 24), X(u - r * 0.8, 24)], { fill: mix(sk, '#b87a64', 0.12), shade: 0.4, inkW: 1.2, inkHeavy: 1.8, cast: false, hatch: false }); }
    const pts = [X(-12, -32), X(1, -37), X(13, -32), X(17, -20), X(12, -6), X(12, 4), X(17, 12), X(12, 18), X(0, 19), X(-13, 18), X(-18, 11), X(-13, 0), X(-12, -8), X(-17, -20)];
    const d = f.part(pts, { fill: sk, shadow: mix(sk, '#4a2e28', 0.6), shade: 0.36, maxShade: 9, tex: T(f, 'mottle'), texOp: 0.5, inkHeavy: 3.2 });
    clipDraw(f, d, () => { V2.plane(f, [X(-7, -30), X(3, -34), X(9, -28), X(8, -19), X(-4, -17), X(-9, -22)], V2.dye(sk), 0.4); V2.plane(f, [X(-14, 9), X(-4, 5), X(8, 6), X(13, 12), X(4, 16), X(-10, 15)], V2.dye(sk), 0.36);
      f.flat([X(-6, -12), X(4, -13), X(7, -4), X(6, 4), X(-6, 4), X(-9, -2)], dkS, { op: 0.42 }); for (const l of [[[-11, -30], [-5, -27], [-8, -21]], [[-1, -37], [0, -30], [4, -27]], [[9, -30], [5, -25], [7, -20]], [[-12, 6], [-4, 9], [4, 7], [12, 9]], [[-7, -10], [-3, -2], [-6, 5]], [[-10, 13], [-2, 12], [8, 14]]]) f.stroke(l.map(q => X(...q)), 1.9, dkS, { op: 0.85 });
      f.flat([X(-16, 14), X(0, 12), X(16, 14), X(16, 22), X(-16, 22)], '#3a322c', { op: 0.4 }); f.flat([X(-8, -28), X(0, -33), X(8, -28), X(4, -22), X(-5, -22)], '#4a4038', { op: 0.26 }); });
  };
  sole('_f', [198, 767], 0.98, 0.28); sole('_n', [240, 768], 1.04, 0.06);
  // ================= the habit: hump, sunk loins, rump on the heels, the skirts pooled round his knees; the scapular down the spine
  split(f, () => {
    cloth(f, [[350, 500], [326, 486], [294, 482], [264, 494], [242, 520], [230, 556], [226, 596], [226, 632], [212, 662], [194, 700], [180, 722], [172, 736], [186, 744], [204, 734], [222, 730], [240, 738], [254, 744], [266, 752], [268, 774], [262, 792, 1], [300, 797], [340, 793], [384, 797], [424, 794], [456, 788, 1], [456, 762], [448, 732], [430, 708], [404, 692], [384, 674], [377, 648], [377, 612], [376, 572], [368, 530]], hab, { look: { inkHeavy: 4, maxShade: 24 } }, h => {
      h.lit([[300, 494], [334, 500], [352, 530], [340, 560], [310, 548], [292, 520]], 0.22);
      h.dark([[372, 630], [388, 672], [404, 692], [380, 700], [346, 690], [350, 656]], 0.4);   // the lap
      // hung off the hump, caught at the girdle
      h.F([[318, 512], [304, 560], [296, 628]], 13, { op: 0.8 }); h.F([[344, 520], [338, 570], [324, 632]], 12, { op: 0.8 }); h.F([[366, 560], [364, 600], [352, 640]], 10, { op: 0.8 });
      for (const [x, l, w] of [[290, 46, 8], [312, 38, 7], [334, 50, 8], [356, 36, 7]]) h.F([[x, 648], [x + 4, 648 + l * 0.5], [x + 10, 648 + l]], w, { op: 0.85, grow: -0.6 });
      // over the thigh to the knee, and down in heaps on the stone
      h.lit([[330, 704], [380, 704], [420, 716], [444, 746], [446, 772], [418, 748], [376, 728]], 0.32);
      h.F([[268, 676], [262, 716], [266, 756]], 15, { open: 1, op: 0.9 }); h.F([[290, 690], [316, 734], [322, 790]], 17, { open: 1 }); h.F([[330, 700], [366, 744], [378, 792]], 16, { open: 1, op: 0.9 }); h.F([[386, 712], [416, 750], [424, 790]], 13, { open: 1, op: 0.9 });
      h.F([[240, 664], [220, 708], [206, 750]], 14, { open: 1, op: 0.8 }); h.F([[276, 780], [310, 776], [346, 784], [380, 780]], 9, { grow: 0, op: 0.8 }); h.F([[340, 762], [376, 770], [420, 768]], 9, { grow: 0, op: 0.7 });
      h.mud(270, 456, 798, 40, 46); h.C([[290, 788], [312, 780], [336, 788]], 2.6); h.C([[380, 790], [402, 780], [424, 786]], 2.6);
      T2patch(f, [396, 762], 0.32);
    });
    cloth(f, [[300, 488], [274, 498], [254, 522], [243, 558], [239, 598], [238, 634], [224, 664], [206, 704], [189, 730], [184, 743, 1], [204, 734], [220, 730], [232, 734, 1], [242, 716], [256, 676], [266, 638], [268, 600], [274, 560], [286, 524], [306, 498]], scp, { look: { maxShade: 9 } }, h => { h.lit([[280, 504], [266, 530], [256, 570], [252, 620], [246, 620], [250, 560], [262, 520]], 0.24); h.F([[290, 500], [264, 546], [254, 620], [238, 680], [214, 748]], 12, { open: 1, op: 0.9 }); h.hem([[298, 500], [280, 528], [269, 562], [263, 604], [260, 640], [250, 676], [236, 716], [227, 748]], 0.9); h.F([[246, 640], [240, 660], [228, 690]], 8, { op: 0.7 }); });
  }, [['skirt', side([300, 612], [-0.06, 1])], ['torso', side(WB, [0.06, -1])]]);
  f.bone('torso'); cord(f, [[226, 628], [250, 640], [290, 647], [336, 646], [379, 634]], 6, '#8c7a50', { twice: true });
  f.bone('keys'); keysOn(f, [296, 652], 12, [[-0.3, 36, 5], [0.05, 44, 5.6, '#5a5048'], [0.36, 34, 4.8]], { drop: 9 });
  f.bone('pelvis'); f.line([[340, 652], [342, 664]], 1.3, '#2b2119'); K.G.badge(f, [342, 672], 9, P.lead, 0.1);
  // ================= the hood, slid down off his head onto the hump
  f.bone('cowl');
  cloth(f, [[354, 494], [334, 470], [302, 456], [270, 460], [249, 481], [245, 510], [262, 532], [288, 540], [318, 538], [344, 530], [362, 518]], habD, {}, h => { h.lit([[278, 469], [310, 468], [334, 482], [316, 490], [284, 489], [266, 484]], 0.3); h.F([[346, 488], [304, 480], [260, 496]], 12, { grow: 0 }); h.F([[352, 508], [312, 508], [272, 522]], 12, { grow: 0 });  h.hem([[256, 520], [286, 532], [318, 530], [346, 522]]); });
  // ================= the near arm: bent sharply, elbow on his thigh, the sleeve fallen back from a wrist like a stick
  T2sleeve(f);
  function T2sleeve() {
    f.bone('upperarm_n');
    cloth(f, [[322, 506], [300, 518], [294, 544], [304, 578], [324, 612], [348, 640], [372, 650], [392, 640], [398, 620], [386, 598], [368, 566], [352, 532]], hab, { edges: [[[[312, 508], [299, 520], [294, 544], [304, 578], [324, 612], [348, 640], [372, 650], [392, 641]], 3.8], [[[388, 602], [368, 566], [354, 534]], 2]] }, h => { h.lit([[310, 520], [334, 524], [360, 570], [372, 600], [346, 596], [318, 556]], 0.3); h.F([[334, 520], [316, 552], [330, 600]], 12, { op: 0.8 }); h.F([[356, 560], [340, 584], [346, 624]], 11, { op: 0.85 }); h.F([[384, 600], [366, 614], [360, 640]], 10, { op: 0.85 }); });
    f.bone('hand_n');   // forearm: two bones and a cord
    const sk = Q.SK.old.skin; f.part([[398, 612], [412, 584], [426, 562], [434, 556], [446, 562], [440, 576], [428, 600], [416, 626]], { fill: sk, shadow: Q.SK.old.shade, shade: 0.4, maxShade: 8, tex: T(f, 'mottle'), texOp: 0.4, inkHeavy: 2.8 }); f.stroke([[410, 604], [424, 582], [436, 566]], 1.6, Q.SK.old.shade, { op: 0.8 }); f.stroke([[404, 604], [418, 580], [430, 562]], 2, Q.SK.old.light, { op: 0.6 }); f.line([[418, 600], [424, 590], [432, 580], [436, 570]], 1.2, '#6a6a86', { op: 0.5 });
    f.bone('forearm_n');
    cloth(f, [[380, 590], [396, 574], [408, 572], [420, 580], [426, 594], [428, 616], [424, 640], [414, 664], [398, 676, 1], [380, 672], [364, 658], [352, 640], [358, 620]], hab, { edges: [[[[384, 588], [397, 574], [409, 572]], 2.2], [[[408, 572], [420, 580], [427, 595], [428, 616], [424, 640], [414, 664], [398, 677]], 2.6], [[[400, 677], [380, 672], [364, 658], [352, 640]], 4]] }, h => { h.dark([[410, 574], [424, 586], [424, 616], [412, 604], [404, 586]], 0.75, 0); h.F([[402, 584], [404, 626], [396, 672]], 12, { open: 1 }); h.F([[386, 596], [382, 630], [376, 666]], 12, { open: 1, op: 0.9 }); h.lit([[372, 604], [392, 588], [398, 600], [384, 620], [368, 626]], 0.3); h.C([[360, 640], [372, 634], [384, 640]], 2.6); h.hem([[404, 580], [414, 590], [420, 606], [419, 632], [410, 656], [397, 669], [380, 664]]); });
  }
  // ================= his hands, locked: the near one's back to us, the far one's fingertips showing between its knuckles
  f.bone('hand_n');
  { const sk = Q.SK.old.skin, sd = Q.SK.old.shade, far = mix(sk, '#5a3c34', 0.26);
    digit(f, [[440, 540], [448, 526], [458, 516], [466, 512]], 10, 7.6, far, { nail: false });   // the far thumb
    for (const [J, w] of [[[[448, 522], [464, 518], [474, 526], [472, 536]], 9.6], [[[454, 530], [470, 526], [479, 534], [476, 544]], 9.8], [[[456, 539], [472, 536], [480, 543], [476, 551]], 9.2], [[[455, 548], [468, 546], [475, 551], [471, 557]], 8]]) digit(f, J, w, w * 0.78, sk, {});
    plate(f, [[430, 560], [430, 548], [436, 534], [446, 520], [456, 516], [464, 524], [466, 538], [462, 552], [450, 562], [442, 566]], sk, 0, 9, { shadow: sd, inside: () => { V2.plane(f, [[438, 540], [448, 524], [457, 522], [458, 536], [450, 550], [440, 554]], V2.dye(sk), 0.4); for (const l of [[[436, 554], [446, 538], [456, 524]], [[438, 556], [450, 542], [461, 532]], [[442, 560], [452, 550], [463, 542]]]) { f.stroke(l, 1.7, sd, { op: 0.9 }); f.line(l.map(q => add(q, [-1.4, -1.2])), 1, Q.SK.old.light, { op: 0.55 }); } f.line([[438, 548], [445, 544], [448, 534], [453, 530]], 1.3, '#6a6a86', { op: 0.5 }); for (const q of [[442, 532], [452, 546], [447, 552]]) f.flat(ell(q, 2, 1.5, 0.4, 6), '#7a5238', { op: 0.6 }); } });
    for (const [a, b] of [[[461, 519], [451, 524]], [[465, 528], [454, 533]], [[466, 538], [455, 542]], [[464, 547], [454, 550]]]) digit(f, [a, lerp(a, b, 0.4), lerp(a, b, 0.75), b], 6.6, 5.4, far, { nail: true });
    digit(f, [[437, 540], [446, 524], [454, 514], [463, 507]], 10.6, 8, sk, { nail: true }); }
  // ================= neck and head: skull, a few hairs, eyes shut
  f.bone('head');
  neck(f, [342, 504], HC, H, hA, s, 40);
  const hf = face(f, HC, H, hA, s), k = H / 98;
  for (let i = 0; i < 7; i++) { const x = -0.36 + (i % 4) * 0.1, y = -0.3 - 0.06 * (i % 3); f.flat(hf(ell([x, y], 0.016 + 0.006 * (i % 3), 0.011, i, 7)), '#8a624a', { op: 0.4 }); }   // liver spots
  locks(f, hf, [[-0.12, -0.18], [-0.24, -0.2], [-0.36, -0.12], [-0.44, 0.0], [-0.42, 0.08]], [[-0.2, 0.06], [-0.3, 0.14], [-0.4, 0.2], [-0.5, 0.22], [-0.54, 0.24]], 15, '#d9d3c6', { k, w: 0.032, ground: false, curl: 0.2, jit: 0.5 });
  for (let i = 0; i < 9; i++) f.line(hf([[-0.3 + i * 0.05, -0.49 - 0.02 * Math.sin(i)], [-0.38 + i * 0.045, -0.52], [-0.46 + i * 0.04, -0.46 + 0.03 * (i % 2)]]), 0.8, '#e6e0d4', { op: 0.6 });
  // the dressing: a pad over the ear, a strip over the crown and under the jaw, turned twice, tied; an old stain that has run
  { const ln = '#cdbf9e', ld = '#8a7a58', ll = '#f2e8ce', strip = (p, o = {}) => f.part(hf(p), Object.assign({ fill: ln, shadow: ld, light: ll, shade: 0.34, maxShade: 5, inkW: 1.4, inkHeavy: 2.6, cast: true, castOp: 0.35, tex: T(f, 'weave'), texOp: 0.5, hatch: false }, o));
    const under = { fill: mix(ln, '#a08a62', 0.25) };
    // under the jaw first, then round and round the skull, low behind, each turn lying half over the last
    strip([[-0.1, -0.3], [-0.02, -0.2], [-0.07, 0.0], [-0.06, 0.2], [0.0, 0.36], [0.06, 0.47], [-0.04, 0.45], [-0.14, 0.34], [-0.2, 0.16], [-0.2, -0.1]], under);
    // each turn: high on the brow, low on the nape, a hand's breadth further down behind than the last; the lowest lies over the ear
    const turn = (y0, y1, m0, m1, b0, b1, o) => strip([[0.29, y1], [0.285, (y0 + y1) / 2 - 0.02], [0.262, y0], [0.12, (y0 + m0) / 2 - 0.05], [-0.1, m0 - 0.02], [-0.28, (m0 + b0) / 2 - 0.03], [-0.455, b0], [-0.47, (b0 + b1) / 2], [-0.42, b1], [-0.27, (m1 + b1) / 2 + 0.02], [-0.1, m1 + 0.02], [0.1, (y1 + m1) / 2 - 0.02], [0.22, y1 + 0.01]], o);
    turn(-0.43, -0.35, -0.4, -0.26, -0.24, -0.08, under); turn(-0.4, -0.32, -0.3, -0.14, -0.13, 0.03, { fill: mix(ln, '#a08a62', 0.08) });
    turn(-0.375, -0.3, -0.2, -0.02, -0.02, 0.13, { fill: mix(ln, '#a08a62', 0.18) }); turn(-0.36, -0.285, -0.1, 0.11, 0.08, 0.2, { fill: mix(ln, '#fff', 0.05), shade: 0.4 });
    f.flat(hf([[-0.1, -0.16], [-0.05, -0.06], [-0.08, 0.04], [-0.15, 0.1], [-0.13, 0.16], [-0.16, 0.24], [-0.19, 0.16], [-0.26, 0.1], [-0.24, 0.0], [-0.2, -0.08]]), '#7a4a2a', { op: 0.42 }); f.flat(hf([[-0.12, -0.08], [-0.09, 0.0], [-0.15, 0.05], [-0.2, 0.08], [-0.2, 0.0]]), '#542014', { op: 0.42 });
    for (const l of [[[0.02, -0.16], [-0.14, -0.08], [-0.3, 0.04]], [[0.04, -0.08], [-0.12, 0.0], [-0.26, 0.1]], [[-0.1, -0.02], [-0.22, 0.06], [-0.36, 0.14]], [[0.0, -0.3], [-0.16, -0.24], [-0.34, -0.08]], [[0.2, -0.36], [0.04, -0.33], [-0.08, -0.25]], [[-0.1, 0.18], [-0.07, 0.3], [0.0, 0.42]], [[-0.15, 0.22], [-0.11, 0.33], [-0.04, 0.42]]]) f.stroke(hf(l), 1.7, ld, { op: 0.75 });
    for (const [x, y] of [[-0.42, 0.14], [-0.2, 0.14], [-0.02, 0.02]]) f.line(hf([[x, y], [x - 0.02, y + 0.05]]), 0.8, ll, { op: 0.8 });
    f.part(hf([[-0.04, 0.43], [0.02, 0.45], [0.05, 0.5], [0.0, 0.53], [-0.05, 0.5]]), { fill: ln, shade: 0.4, inkW: 1.3, inkHeavy: 2, cast: false, hatch: false }); for (const [x, y] of [[-0.03, 0.7], [0.05, 0.66]]) f.part(hf([[-0.02, 0.5], [0.025, 0.51], [x + 0.03, y - 0.06], [x + 0.02, y, 1], [x - 0.03, y - 0.02, 1], [x - 0.025, y - 0.08]]), { fill: mix(ln, '#a08a62', 0.2), shade: 0.4, inkW: 1.2, inkHeavy: 1.8, cast: false, hatch: false }); }
  // ================= candles nearer us, and what they have become
  f.bone('altar_rail');
  spill(f, [152, 790], 30, 5, 5); candle(f, [154, 789], 34, 13); candle(f, [132, 791], 13, 13, { lit: false });
  spill(f, [452, 794], 26, 4.4, 12); candle(f, [452, 793], 20, 12, { lit: false }); f.stroke([[453, 768], [448, 756], [456, 744], [450, 728]], 2.6, '#a8a298', { op: 0.4 });
  return f;
}
// a square of other wool let into the knee he kneels on, its stitches never matched
function T2patch(f, c, a) { const q = (x, y) => add(c, rot([x, y], a)), pts = [q(-15, -12), q(13, -14), q(16, 11), q(-13, 14)].map(z => [...z, 1]); f.part(pts, { fill: '#4e4a44', shade: 0.3, inkW: 1.3, inkHeavy: 2, cast: false, tex: T(f, 'weave'), texOp: 0.6 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const p = lerp(pts[i], pts[(i + 1) % 4], (j + 0.5) / 4), d = norm(sub(p, c)); f.line([add(p, mul(d, -2.6)), add(p, mul(d, 3))], 1.2, '#b8a888', { op: 0.85 }); } }
module.exports = { build, heroes: [{ key: 'abbot_room', name: 'The Abbot at his vigil in the church', tier: 'human', w: W, h: H_, build }] };
