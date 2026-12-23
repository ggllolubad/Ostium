// PRIOR ALDRIC, chapter house (redrawn 2026-12-23 to art/process/GRADING.md; the old one is worlds/keepers.js aldric).
// Tall, lean, perfectly still; the only clean habit in the abbey. Under the black cappa of his office, thrown back from the
// arms, the pressed habit and scapular; gloved hands folded over the oxblood ledger of the dead; the master keys at the near
// hip; the red cord; a plain iron cross. Beside him the lectern with the order's charter, its seals hanging off the edge.
// A hint only, never stated: he came out of the Black Pyre. Old burns, healed glossy, climb the near side of the neck over the
// jaw and have taken the ear's rim; a glimpse of the same at the wrist (the gloves are why).
// Sides: facing screen-right, breast turned to us; the near arm is his right. Back to front: lectern, cappa behind, far arm,
// feet, habit, scapular, cord and keys, ledger, far hand, near arm and hand, cappa over the shoulders, neck, collar, head.
// Bones, parents and canvas are the old rig's (scripts/live_keeper.gd turns a page with forearm_n and hand_n).
'use strict';
const Q = require('./kit_brethren');
const { K, E, B, INK, P, T, T2, KK, V2, cloth, face, neck, crop, digit, plate, cord, keysOn, feet, legs, seal, split, side, clipDraw } = Q;
const { add, sub, mul, lerp, mix, ell, Fig, smooth, norm } = E;
const [W, H_] = K.TIERS.human;

function lectern(f) {
  f.bone('lectern');
  const oak = '#5e4229', dk = '#38261a', lt = '#8c6840', ink6 = '#241a12', wood = (o = {}) => Object.assign({ fill: oak, tex: T(f, 'wood'), texOp: 0.5, shade: 0.34, maxShade: 9, grime: false }, o);
  // the foot: two crossed sledges, the post let into them
  f.part([[430, 790, 1], [432, 777], [444, 768], [470, 764], [532, 764], [556, 768], [568, 777], [570, 790, 1], [548, 790, 1], [542, 782], [458, 782], [452, 790, 1]], wood({ fill: mix(oak, dk, 0.45) }));
  f.line([[446, 774], [474, 769], [528, 769], [554, 774]], 1.2, lt, { op: 0.6 });
  f.part([[474, 766], [478, 750], [486, 742], [514, 742], [522, 750], [526, 766]], wood({ fill: mix(oak, dk, 0.25) }));
  // the post: eight-sided, three faces seen, chamfer stops and an iron band where it once split
  const post = [[485, 746, 1], [487, 440, 1], [513, 438, 1], [515, 746, 1]], d = f.part(post, wood());
  clipDraw(f, d, () => { f.flat([[506, 746], [505, 438], [516, 438], [516, 746]].map(q => [...q, 1]), dk, { op: 0.62 }); f.flat([[484, 746], [486, 438], [493, 438], [492, 746]].map(q => [...q, 1]), lt, { op: 0.35 }); f.line([[492.5, 744], [493.5, 440]], 1.1, ink6, { op: 0.7, straight: true }); f.line([[505.5, 744], [505, 440]], 1.1, ink6, { op: 0.7, straight: true });
    f.line([[498, 610], [500, 650], [497, 690], [499, 728]], 1.6, ink6, { op: 0.75 }); f.line([[499.6, 612], [501.6, 650], [498.6, 690]], 0.9, lt, { op: 0.5 }); });
  f.part([[483, 592], [517, 591], [517, 604], [483, 605]].map(q => [...q, 1]), { fill: '#4a4a4c', shade: 0.35, inkW: 1.3, cast: false }); for (const x of [489, 511]) f.rivet([x, 598], 1.8, '#8a8a84');
  // the head: a knop, then the block the desk is pinned to
  f.part([[480, 446], [476, 436], [482, 427], [500, 424], [518, 427], [524, 436], [520, 446], [500, 450]], wood({ fill: mix(oak, lt, 0.12) }));
  f.part([[484, 428, 1], [482, 390, 1], [520, 377, 1], [518, 427, 1]], wood({ fill: mix(oak, dk, 0.35) }));
  // the desk: its side edge toward us, its slope just seen from above, the ledge at the low end where he stands
  const a = [424, 388], b = [574, 340], up = [-5, -24];
  f.part([a, b, add(b, up), add(a, up)].map(q => [...q, 1]), wood({ fill: mix(oak, lt, 0.2), shade: 0.12 }));
  const e = f.part([a, b, add(b, [2, 13]), add(a, [2, 14])].map(q => [...q, 1]), wood({ fill: mix(oak, dk, 0.2) })); f.line([add(a, [3, 3]), add(b, [-2, 3])], 1.2, lt, { op: 0.6 });
  // the charter: one great skin, curling at the high end, its foot folded up; the lines of the grant and one gilt initial
  const pa = [436, 379], pb = [562, 338], pu = [-4, -20], pt = (u, v) => add(lerp(pa, pb, u), mul(pu, v));
  f.part([pt(0, 0), pt(0.5, -0.06), pt(0.93, 0), [566, 330], [566, 318], [558, 314], pt(0.9, 1.05), pt(0.5, 1.12), pt(0.02, 1)].map((q, i) => (i > 2 && i < 6 ? q : [...q, 1])), { fill: '#d9cba6', shadow: '#94805a', light: '#f0e6c8', shade: 0.22, maxShade: 5, inkW: 1.3, inkHeavy: 2.2, cast: false, hatch: false });
  f.stroke([[556, 337], [562, 328], [560, 317]], 3, '#94805a', { op: 0.8 });
  for (let i = 0; i < 6; i++) { const v = 0.2 + i * 0.14; f.line([pt(i < 2 ? 0.7 : 0.86, v), pt(0.55, v - 0.02), pt(0.2 + (i === 5 ? 0.24 : 0), v)], 1.05, i === 0 ? '#8a2a1c' : '#33281e', { op: 0.78, dash: i % 2 ? '5 1.6 2 1.4' : '3 1.4 7 1.6' }); }
  f.line([pt(0.78, 0.16), pt(0.78, 0.86)], 2.6, '#8a2a1c', { straight: true }); f.line([pt(0.74, 0.84), pt(0.86, 0.9)], 2, '#8a2a1c', { straight: true }); f.line([pt(0.75, 0.18), pt(0.87, 0.14), pt(0.89, 0.34)], 2, '#8a2a1c'); f.line([pt(0.8, 0.8), pt(0.88, 0.62)], 1.2, '#b8903c');
  f.part([pt(0, -0.02), pt(0.09, -0.04), pt(0.08, 1.02), pt(-0.01, 1.02)].map(q => [...q, 1]), { fill: '#c4b48c', shade: 0.25, inkW: 1.1, inkHeavy: 1.6, cast: false, hatch: false });   // the folded foot, slit for the tags
  // the ledge, and the seals hanging on their tags over it
  f.part([[418, 366, 1], [430, 362, 1], [436, 400, 1], [424, 405, 1]], wood({ fill: mix(oak, dk, 0.1) })); f.line([[420, 368], [426, 402]], 1.2, lt, { op: 0.6 });
  seal(f, [430, 368], 74, 10, '#3e4a2c', 1); seal(f, [424, 372], 50, 9.5, '#6a4a28', -3); seal(f, [434, 382], 40, 11, '#7e2418', 2);
}

function build(kind = 'yard') {
  const room = kind === 'room';
  const f = new Fig(K.base(room ? 1612 : 1611, Object.assign({ grimeY: null }, Q.LIGHT[kind])));
  const H = 104, hA = 0.03, HC = [322, 184], N = [304, 244];
  const SN = [250, 286], EN = [222, 392], WN = [300, 404], SF = [354, 280], EF = [396, 380], WF = [350, 400];
  const WB = [300, 432], AF = [346, 752], AN = [262, 756];
  const hab = V2.dye('#7d7160'), blk = V2.dye('#2e2a29', { d: '#1a1618', l: '#7a7268', dd: '#0c090b' }), blk2 = V2.dye('#272322', { d: '#151214', l: '#6a635a', dd: '#0a0809' }), scp = V2.dye('#38332f', { d: '#1e1a1a', l: '#867c6e', dd: '#100c0d' });
  const s = { tone: 'pale', lid: 0.62, gaunt: 0.75, age: 0.8, brow: 0.008, chin: 0.012, chinL: 0.006, nose: { l: 0.008, h: 0.012, d: 0.008 }, mouth: 'press', browCol: '#8f8a7e', browW: 0.85, iris: '#7a8a94', look: [0.5, 0.2], ear: false };
  // ---- skeleton (the old rig's)
  f.joint('pelvis', [300, 452]).joint('torso', WB, 'pelvis').joint('head', N, 'torso').joint('skirt', WB, 'pelvis').joint('robe_back', [240, 272], 'torso');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n');
  f.joint('ledger', [320, 470], 'torso').joint('keys', [246, 440], 'pelvis').joint('cord', [318, 440], 'pelvis');
  f.joint('thigh_f', [328, 462], 'pelvis').joint('shin_f', [338, 604], 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('thigh_n', [270, 462], 'pelvis').joint('shin_n', [264, 606], 'thigh_n').joint('foot_n', AN, 'shin_n');
  f.joint('lectern', [500, 790], null);

  lectern(f);

  // ================= the cappa behind him: from both shoulders to the heels, its lining a shade browner
  f.bone('robe_back');
  cloth(f, [[262, 262], [234, 280], [212, 320], [200, 390], [194, 470], [186, 560], [180, 650], [172, 730], [168, 768], [170, 778, 1], [188, 781], [206, 776], [224, 780], [250, 776], [300, 770], [352, 772], [378, 778], [396, 773], [414, 777, 1], [414, 760], [410, 690], [406, 600], [404, 510], [406, 430], [404, 360], [396, 306], [374, 272], [340, 256], [300, 252]], blk, { look: { inkHeavy: 4 } }, h => {
    h.lit([[214, 330], [226, 324], [222, 420], [214, 540], [204, 660], [192, 740], [184, 742], [194, 600], [204, 450]], 0.2);
    h.F([[226, 300], [210, 420], [206, 580], [190, 776]], 17, { open: 1 }); h.F([[238, 380], [226, 520], [222, 660], [212, 780]], 15, { open: 1, op: 0.9 });
    h.F([[400, 380], [398, 500], [402, 640], [404, 778]], 13, { open: 1, op: 0.8 }); h.F([[390, 520], [388, 640], [386, 778]], 12, { open: 1, op: 0.8 });
    h.dark([[226, 420], [420, 420], [420, 790], [214, 790]], 0.45); h.hem([[172, 771], [190, 774], [206, 769], [226, 773]]);
  });
  // ================= the far arm above the elbow, inside the cappa
  f.bone('upperarm_f');
  cloth(f, [[344, 268], [370, 276], [388, 300], [398, 336], [406, 372], [404, 398], [386, 404], [366, 386], [352, 340]], V2.dye('#655b4e'), {}, h => { h.F([[366, 290], [382, 330], [390, 380]], 11, { op: 0.8 }); h.dark([[340, 260], [364, 270], [380, 340], [388, 404], [340, 404]], 0.45); });
  // ================= feet and the hidden legs
  legs(f, [['_f', [328, 462], [338, 604], AF], ['_n', [270, 462], [264, 606], AN]]);
  feet(f, [['_f', AF, 44], ['_n', AN, 46]], '#2e2723');
  // ================= the habit: a pressed fall of good wool. The weight is on the far leg; the near knee is a little eased
  split(f, () => cloth(f, [[290, 250], [266, 262], [248, 284], [240, 320], [242, 370], [246, 410], [246, 432], [240, 456], [232, 510], [226, 580], [220, 650], [214, 712], [208, 752], [212, 764, 1], [228, 768], [244, 765], [262, 756], [278, 748], [294, 751], [310, 757], [326, 748], [344, 742], [362, 746], [378, 757], [394, 762, 1], [394, 742], [388, 680], [384, 610], [376, 540], [368, 480], [362, 448], [362, 428], [366, 384], [370, 336], [366, 296], [350, 268], [326, 252]], hab, {}, h => {
    KK.glow(f, [284, 330], 40, 56, '#fff0d4', 0.26);
    h.F([[258, 300], [256, 350], [266, 400]], 11, { op: 0.8 }); h.F([[360, 300], [358, 356], [350, 414]], 12, { op: 0.8 });
    for (const [x, x1, l, w] of [[252, 248, 50, 7], [266, 263, 40, 6], [280, 280, 54, 7], [352, 358, 48, 8]]) h.F([[x, 436], [(x + x1) / 2, 436 + l * 0.5], [x1, 436 + l]], w, { op: 0.8, grow: -0.6 });
    // pleats pressed in, straight to the hem: near leg's long plane between two deep falls
    h.lit([[256, 520], [276, 520], [282, 600], [280, 690], [270, 748], [250, 752], [248, 640]], 0.24);
    h.F([[242, 480], [236, 580], [230, 680], [222, 768]], 14, { open: 1 }); h.F([[262, 500], [254, 610], [250, 700], [242, 768]], 9, { open: 1, op: 0.6 });
    h.F([[288, 496], [292, 600], [286, 690], [280, 752]], 17, { open: 1 }); h.F([[302, 560], [308, 650], [304, 752]], 12, { open: 1, op: 0.8 });
    h.F([[364, 480], [372, 590], [374, 680], [376, 760]], 15, { open: 1 }); h.F([[350, 520], [358, 620], [354, 744]], 10, { open: 1, op: 0.7 });
    h.dark([[372, 440], [396, 520], [410, 770], [384, 770], [378, 640], [366, 500]], 0.36);
    for (const e of [[[216, 752], [230, 758], [244, 754]], [[262, 744], [278, 738], [292, 742]], [[326, 738], [344, 732], [360, 738]]]) h.C(e, 2.2, 0.6);
    h.hem([[212, 757], [228, 761], [244, 758], [262, 749], [278, 741], [294, 744], [310, 750], [326, 741], [344, 735], [362, 739], [378, 750], [391, 755]]);
  }), [['skirt', side([300, 402], [0, 1])], ['torso', side(WB, [0, -1])]]);
  // ================= the scapular over it: black, narrow, hanging clear of the waist
  split(f, () => cloth(f, [[288, 262], [334, 262], [342, 330], [344, 400], [346, 450], [350, 540], [354, 620], [352, 690], [350, 730, 1], [336, 735], [322, 731], [306, 736, 1], [306, 690], [304, 610], [300, 530], [296, 450], [294, 390], [290, 320]], scp, { look: { maxShade: 11 } }, h => {
    h.F([[304, 470], [312, 560], [316, 650], [316, 736]], 12, { open: 1, op: 0.9 }); h.F([[334, 440], [336, 540], [342, 640], [340, 736]], 11, { open: 1, op: 0.9 });
    h.lit([[318, 500], [330, 500], [334, 600], [334, 700], [324, 712], [320, 600]], 0.2); h.hem([[301, 470], [306, 540], [310, 620], [311, 730]], 0.8); h.hem([[341, 470], [345, 540], [349, 620], [347, 726]], 0.8); h.hem([[309, 729], [322, 725], [336, 729], [348, 725]], 0.8);
    h.dark([[290, 440], [350, 440], [350, 486], [320, 496], [294, 482]], 0.4);
  }), [['skirt', side([300, 402], [0, 1])], ['torso', side(WB, [0, -1])]]);
  // ================= the girdle, the red cord of office, the badge, the master keys
  f.bone('torso'); cord(f, [[246, 428], [270, 435], [300, 438], [334, 436], [361, 428]], 6, '#9a8658', { twice: true });
  f.bone('cord'); cord(f, [[312, 439], [320, 442], [328, 440]], 4.4, '#94281c', { knot: [320, 444], bone: 'cord', tails: [[-3, -4, 128], [4, 5, 98]] });
  f.bone('keys'); keysOn(f, [252, 442], 17, [[-0.42, 48, 6.4], [-0.2, 60, 7.2, '#5a5048'], [0.0, 52, 6], [0.2, 66, 7.6], [0.42, 46, 5.8], [0.6, 54, 6.4, '#5a5048']], { drop: 34, strap: '#2c2220' });
  f.bone('pelvis'); f.line([[276, 442], [277, 456]], 1.3, '#2b2119'); K.G.badge(f, [277, 465], 10, P.lead, 0.04);

  // ================= the ledger of the dead, upright against him, its brass worn bright at two corners
  f.bone('ledger');
  { const A = [288, 344], Bq = [352, 337], C = [360, 466], D = [296, 474], dv = [-11, -7], ox = '#5a231d', oxD = '#2c0f0e', brass = '#93763e', br = '#d9b970';
    f.flat([[286, 356], [354, 340], [359, 346], [368, 474], [304, 483], [296, 474]].map(q => [...q, 1]), '#0e0a0a', { op: 0.5 });
    f.part([add(A, dv), add(Bq, dv), Bq, A].map(q => [...q, 1]), { fill: '#d2c29a', shadow: '#8c7850', shade: 0.25, inkW: 1.3, inkHeavy: 2, cast: false, hatch: false }); for (let i = 1; i < 5; i++) f.line([lerp(A, add(A, dv), i / 5), lerp(Bq, add(Bq, dv), i / 5)], 0.8, '#7e6a46', { op: 0.75 });
    f.part([add(A, dv), A, D, add(D, dv)].map(q => [...q, 1]), { fill: mix(ox, '#120808', 0.35), shade: 0.35, inkW: 1.4, inkHeavy: 3, tex: T(f, 'mottle'), texOp: 0.5 });   // the spine side
    for (const t of [0.14, 0.38, 0.62, 0.86]) { const q = lerp(A, D, t); f.stroke([add(q, [-11, -8]), add(q, [-5, -3.6]), add(q, [1, 0])], 5, mix(ox, '#120808', 0.15)); f.line([add(q, [-10, -6]), add(q, [0, 1.6])], 1.1, INK, { op: 0.8 }); f.line([add(q, [-10, -9.4]), add(q, [0, -2])], 0.9, '#9c5a48', { op: 0.7 }); }
    const d = f.part([A, Bq, C, D].map(q => [...q, 1]), { fill: ox, shadow: oxD, light: '#96483a', shade: 0.24, maxShade: 12, inkW: 1.6, inkHeavy: 3.2, tex: T(f, 'mottle'), texOp: 0.5 }), U = (u, v) => lerp(lerp(A, Bq, u), lerp(D, C, u), v);
    clipDraw(f, d, () => { f.flat([U(0.12, 0.05), U(0.6, 0.05), U(0.4, 0.5), U(0.1, 0.62)], '#a85a48', { op: 0.22 }); const fr = k => [U(k, k * 0.6), U(1 - k, k * 0.6), U(1 - k, 1 - k * 0.6), U(k, 1 - k * 0.6), U(k, k * 0.6)]; f.line(fr(0.14), 2, oxD, { straight: true }); f.line(fr(0.17), 0.9, '#b8864e', { straight: true, op: 0.6 }); f.line([U(0.3, 0.24), U(0.7, 0.24)], 1.2, '#c79a58', { op: 0.7, dash: '3 2' }); f.line([U(0.36, 0.3), U(0.64, 0.3)], 1.2, '#c79a58', { op: 0.6, dash: '2 2' }); f.scratches(U(0.4, 0.2), 16, 6, '#b87a66', 0.8); f.line([U(0.03, 0.02), U(0.03, 0.98)], 1.4, '#a85a48', { op: 0.6 }); });
    for (const [u, v, a, b2] of [[0, 0, 1, 1], [1, 0, -1, 1], [1, 1, -1, -1], [0, 1, 1, -1]]) { const q = [U(u, v), U(u + a * 0.3, v), U(u + a * 0.22, v + b2 * 0.05), U(u + a * 0.1, v + b2 * 0.11), U(u + a * 0.05, v + b2 * 0.16), U(u, v + b2 * 0.17)]; f.part(q.map((z, i) => (i === 0 || i === 1 || i === 5 ? [...z, 1] : z)), { fill: brass, light: br, shadow: '#4e3a1c', shade: 0.35, inkW: 1.2, inkHeavy: 1.8, cast: false, hatch: false }); f.rivet(U(u + a * 0.1, v + b2 * 0.055), 1.7, br); }
  }
  // ================= the far forearm and its gloved hand, flat on the board, fingers to our left
  const gl = '#3b3330', glD = '#1c1716', glL = '#8a7c70';
  f.bone('forearm_f');
  cloth(f, [[356, 382], [354, 398], [355, 418], [360, 440], [368, 462], [374, 478, 1], [388, 476], [400, 460], [408, 432], [411, 402], [406, 378], [396, 364], [376, 366]], V2.dye('#6a6051'), {}, h => { h.dark([[354, 380], [364, 384], [364, 430], [380, 480], [360, 480], [350, 420]], 0.6); h.F([[398, 374], [388, 410], [384, 474]], 13, { open: 1 }); h.F([[372, 372], [374, 416], [378, 470]], 9, { open: 1, op: 0.8 }); h.hem([[359, 386], [358, 412], [366, 446], [376, 472]]); });
  f.bone('hand_f');
  f.part([[368, 390], [352, 388], [350, 408], [366, 412]], { fill: mix(Q.SK.pale.skin, '#c07a68', 0.35), shade: 0.3, inkW: 1.2, cast: false, hatch: false });
  for (const [J, w] of [[[[334, 398], [322, 404], [314, 413], [310, 424]], 10], [[[335, 406], [321, 413], [314, 423], [311, 433]], 10], [[[337, 414], [325, 421], [319, 430], [317, 440]], 9.6], [[[341, 420], [331, 428], [327, 436], [326, 443]], 8.6]]) digit(f, J, w, w * 0.8, gl, { ink: null });
  plate(f, [[360, 387], [346, 387], [334, 392], [328, 400], [330, 412], [338, 424], [350, 420], [362, 414]], gl, 0, 7, { shadow: glD, inside: () => { f.stroke([[356, 394], [344, 396], [334, 402]], 2, glL, { op: 0.5 }); f.stroke([[356, 402], [344, 406], [336, 412]], 1.6, glD); f.stitches([[352, 388], [351, 416]], '#8a7a66', 0.9); } });
  // ================= the near arm: shoulder under the cappa, elbow back, the wide sleeve hanging off the forearm
  f.bone('upperarm_n');
  cloth(f, [[262, 280], [238, 284], [222, 306], [214, 342], [208, 378], [210, 402], [226, 416], [248, 408], [262, 384], [268, 340]], hab, {}, h => { h.F([[250, 300], [236, 340], [222, 386]], 12, { op: 0.8 }); h.dark([[256, 280], [276, 290], [266, 390], [250, 404], [258, 340]], 0.45); });
  f.bone('forearm_n');
  cloth(f, [[292, 384], [304, 388], [308, 404], [304, 436], [296, 470], [290, 496], [280, 488], [282, 430]], V2.dye('#4c443a'), { look: { inkHeavy: 2 } }, h => h.dark([[280, 380], [310, 384], [308, 440], [290, 500], [276, 490]], 0.7));   // the far side of the mouth
  f.bone('hand_n');
  f.part([[280, 391], [306, 393], [312, 398], [312, 414], [304, 418], [280, 414]], { fill: mix(Q.SK.pale.skin, '#c07a68', 0.4), shadow: '#7e4e44', shade: 0.3, inkW: 1.2, cast: false, hatch: false });   // the wrist: the same glossy, pulled skin
  for (const q of [[[292, 396], [298, 401], [293, 408]], [[299, 395], [304, 402], [300, 411]]]) f.line(q, 1.1, '#8a4438', { op: 0.75 }); f.line([[290, 394], [300, 395], [308, 398]], 1.3, '#fff0e4', { op: 0.65 });
  // the hand laid over the other: back of the glove, four fingers closing over the far knuckles, the thumb along the board
  digit(f, [[318, 396], [330, 389], [341, 386], [350, 387]], 11.5, 8.6, gl, {});
  for (const [J, w] of [[[[330, 424], [340, 432], [345, 440], [343, 447]], 9.4], [[[336, 419], [349, 426], [355, 435], [353, 443]], 10.4], [[[339, 411], [354, 417], [361, 426], [360, 435]], 10.8], [[[339, 403], [354, 406], [363, 413], [365, 422]], 10.6]]) digit(f, J, w, w * 0.8, gl, {});
  plate(f, [[302, 393], [314, 390], [328, 394], [342, 399], [346, 408], [342, 420], [334, 428], [320, 427], [306, 420], [300, 418]], gl, 0, 9, { shadow: glD, inside: () => { f.flat([[312, 394], [330, 398], [340, 404], [330, 408], [314, 402]], glL, { op: 0.34 }); for (const l of [[[314, 402], [328, 402], [340, 404]], [[314, 408], [328, 411], [340, 413]], [[314, 414], [326, 418], [336, 422]]]) { f.stroke(l, 1.9, glD, { op: 0.9 }); f.line(l.map(q => add(q, [0, -1.8])), 1, glL, { op: 0.5 }); } } });
  f.part([[299, 390], [309, 389], [312, 404], [309, 421], [299, 420], [302, 405]], { fill: mix(gl, '#000', 0.12), light: glL, shade: 0.35, inkW: 1.3, inkHeavy: 2.2, cast: false }); f.stitches([[308, 393], [310, 405], [307, 418]], '#9a8a74', 0.9);
  f.bone('forearm_n');
  cloth(f, [[226, 366], [246, 368], [268, 376], [290, 383], [296, 390], [297, 408], [294, 436], [288, 466], [284, 494, 1], [270, 497], [254, 490], [240, 474], [226, 446], [214, 418], [207, 394], [212, 374]], hab, { edges: [[[[232, 366], [250, 369], [270, 377], [291, 383]], 2], [[[290, 382], [297, 392], [297, 410], [294, 436], [288, 466], [284, 495]], 2.6], [[[284, 494], [270, 497], [254, 490], [240, 474], [226, 446], [214, 418], [207, 394], [210, 376]], 4]] }, h => {
    h.lit([[222, 376], [248, 376], [276, 384], [286, 392], [262, 396], [234, 392]], 0.34);
    h.F([[284, 388], [282, 430], [274, 494]], 11, { open: 1, op: 0.85 }); h.F([[258, 384], [262, 430], [258, 490]], 14, { open: 1 }); h.F([[232, 384], [240, 420], [242, 474]], 13, { open: 1, op: 0.9 });
    h.F([[216, 382], [230, 390], [250, 388]], 7, { op: 0.75, grow: 0 }); h.C([[212, 398], [224, 404], [238, 402]], 2.4); h.hem([[290, 392], [291, 410], [288, 436], [282, 464], [279, 488], [268, 491], [254, 484]]);
  });
  // ================= the cappa over both shoulders, thrown back off the arms, held by a chain across the breast
  f.bone('torso');
  cloth(f, [[330, 246], [352, 254], [374, 268], [392, 292], [400, 326], [404, 372], [396, 380], [386, 350], [376, 316], [362, 290], [344, 272]], blk2, { edges: [[[[338, 248], [356, 256], [376, 270], [393, 294], [401, 328], [405, 374]], 3.4], [[[404, 372], [396, 381], [386, 350], [376, 316], [362, 290], [344, 270]], 2.6]] }, h => { h.F([[364, 266], [386, 306], [396, 364]], 10, { op: 0.8 }); h.lit([[352, 262], [370, 276], [380, 300], [372, 300], [360, 280]], 0.2); });
  cloth(f, [[288, 240], [258, 254], [230, 272], [212, 300], [202, 340], [197, 384], [194, 432], [204, 436], [216, 424], [226, 404], [238, 376], [250, 344], [262, 314], [280, 288], [300, 268]], blk, { edges: [[[[288, 242], [258, 254], [230, 272], [212, 300], [202, 340], [197, 384], [194, 432]], 3], [[[214, 426], [226, 404], [238, 376], [250, 344], [262, 314], [280, 288], [300, 268]], 3.4]] }, h => {
    h.lit([[256, 262], [270, 262], [250, 290], [232, 330], [220, 376], [212, 376], [220, 320], [236, 284]], 0.3);
    h.F([[282, 252], [248, 288], [226, 340], [210, 420]], 13, { op: 0.9 }); h.F([[290, 262], [264, 294], [244, 340], [230, 392]], 10, { op: 0.8 }); h.F([[240, 272], [218, 312], [206, 370]], 9, { op: 0.7 }); h.hem([[296, 268], [276, 288], [258, 314], [246, 343], [234, 374], [222, 402], [212, 420]], 0.9);
  });
  // the hood of it, lying in folds behind the neck
  cloth(f, [[300, 230], [276, 218], [250, 222], [230, 238], [225, 262], [238, 280], [264, 282], [288, 268], [306, 250]], blk, {}, h => { h.lit([[248, 230], [274, 226], [286, 235], [262, 242], [240, 252]], 0.26); h.F([[294, 232], [262, 236], [238, 256]], 9, { grow: 0 }); h.F([[298, 246], [272, 254], [250, 274]], 8, { grow: 0 }); });
  f.line([[296, 272], [308, 281], [322, 284], [338, 280], [348, 272]], 3.6, INK); f.line([[296, 272], [308, 281], [322, 284], [338, 280], [348, 272]], 1.8, '#8c8c88', { dash: '3 2' }); for (const q of [[295, 270], [349, 270]]) f.rivet(q, 4, '#7a7a76');
  // the cross under it: plain iron
  f.line([[300, 262], [310, 296], [320, 312]], 1.3, '#1c1816'); f.line([[338, 262], [332, 296], [322, 312]], 1.3, '#1c1816');
  f.part([[317.5, 308], [324, 307.6], [324.4, 315.5], [333, 315], [333.2, 321.5], [324.6, 322], [325, 340], [318, 340.4], [317.8, 322.4], [309.4, 322.8], [309.2, 316.4], [317.6, 316]].map(q => [...q, 1]), { fill: '#5a5a5e', light: '#a8a8a4', shade: 0.35, inkW: 1.3, inkHeavy: 2.2, castOp: 0.5 }); f.line([[319.4, 311], [320, 338]], 1, '#c4c4be', { op: 0.7 });

  // ================= the neck, with the burn climbing it; the head; the collar in front
  f.bone('head');
  const scar = '#b88772', scarD = '#744438', scarL = '#e6cbb8';
  neck(f, [304, 246], HC, H, hA, s, 40, { over: X => {
    f.flat([X(-0.7, -0.2), X(0.04, -0.2), X(0.1, 0.16), X(-0.04, 0.34), X(0.06, 0.56), X(0.0, 0.8), X(0.1, 1.2), X(-0.8, 1.2)], scar, { op: 0.62 });
    for (const l of [[[-0.42, 0.1], [-0.2, 0.2], [0.02, 0.12]], [[-0.44, 0.32], [-0.22, 0.44], [-0.02, 0.36]], [[-0.4, 0.56], [-0.2, 0.62], [0.02, 0.58]], [[-0.34, 0.78], [-0.14, 0.84], [0.0, 0.78]], [[-0.3, 0.0], [-0.24, 0.4], [-0.3, 0.86]], [[-0.1, 0.1], [-0.12, 0.5], [-0.06, 0.9]]]) { f.stroke(l.map(q => X(...q)), 2.4, scarD, { op: 0.7 }); f.stroke(l.map(q => add(X(...q), [1.4, -1.6])), 1.6, scarL, { op: 0.65 }); }
  } });
  s.over = (FL, LN, ST) => {   // over the jaw's hinge and up to the ear, where the hair never grew back
    FL([[-0.34, 0.3], [-0.38, 0.08], [-0.3, -0.12], [-0.2, -0.17], [-0.13, -0.1], [-0.09, 0.03], [-0.02, 0.09], [-0.05, 0.16], [0.03, 0.22], [0.0, 0.29], [0.07, 0.36], [0.03, 0.44], [-0.06, 0.42]], scar, 0.6);
    for (const l of [[[-0.12, -0.02], [-0.06, 0.1], [-0.08, 0.2], [0.0, 0.34]], [[-0.17, 0.16], [-0.1, 0.24], [-0.04, 0.36]], [[-0.3, -0.06], [-0.28, 0.06], [-0.3, 0.16]], [[-0.12, 0.1], [-0.05, 0.14]], [[-0.1, 0.28], [-0.02, 0.26]]]) { ST(l, 2.6, scarD, 0.7); ST(l.map(([x, y]) => [x + 0.016, y - 0.012]), 1.6, scarL, 0.55); }
    FL([[-0.3, -0.02], [-0.24, 0.08], [-0.28, 0.2], [-0.36, 0.12]], '#8a5044', 0.35); for (let i = 0; i < 46; i++) { const u = -0.34 + f.r() * 0.36, w = -0.12 + f.r() * 0.5; if (!(u > -0.06 && w < 0.12)) FL(ell([u, w], 0.008 + f.r() * 0.014, 0.006 + f.r() * 0.01, f.r() * 3, 6), i % 3 ? '#93594a' : '#d8b09a', 0.3); } FL([[-0.08, 0.2], [0.0, 0.3], [-0.02, 0.38], [-0.1, 0.3]], '#8a5044', 0.35);
  };
  const hf = face(f, HC, H, hA, s), k = H / 98;
  crop(f, hf, '#a39e92', { k, cap: [[0.262, -0.392], [0.115, -0.515], [-0.08, -0.556], [-0.28, -0.505], [-0.41, -0.37], [-0.462, -0.18], [-0.45, -0.06], [-0.4, 0.02], [-0.36, -0.06], [-0.3, -0.15], [-0.2, -0.2], [-0.13, -0.2], [-0.1, -0.27], [-0.02, -0.34], [0.1, -0.375], [0.2, -0.36]] });
  // what is left of the ear: the bowl and the lobe, the rim gone, its edge healed thick
  f.part(hf([[-0.144, -0.05], [-0.172, -0.062], [-0.206, -0.034], [-0.214, 0.018], [-0.204, 0.072], [-0.19, 0.12], [-0.166, 0.134], [-0.14, 0.11], [-0.134, 0.04]]), { fill: scar, shadow: scarD, shade: 0.35, maxShade: 4, inkW: 1.5, inkHeavy: 2.4, hatch: false });
  f.stroke(hf([[-0.148, -0.02], [-0.178, -0.012], [-0.186, 0.04], [-0.164, 0.084]]), 3.4, '#5a2a26', { op: 0.85 }); f.stroke(hf([[-0.16, 0.03], [-0.15, 0.06], [-0.162, 0.1]]), 2.4, scarD); f.stroke(hf([[-0.166, -0.046], [-0.2, -0.02], [-0.204, 0.05]]), 2, scarL, { op: 0.7 });
  f.bone('torso');
  { const U = [[270, 240], [276, 254], [294, 263], [316, 263], [334, 254], [341, 238]], ws = [12, 17, 21, 21, 17, 11], band = V2.band(U, ws);
    f.flat(V2.band(U.map(q => add(q, [2, 6])), ws), '#0e0a0c', { op: 0.45 });
    cloth(f, band, V2.dye('#877b69'), { look: { maxShade: 7, inkHeavy: 2.8 } }, h => { for (const [a, b, c] of [[[279, 242], [284, 254], [290, 265]], [[302, 252], [306, 262], [304, 274]], [[324, 250], [323, 258], [327, 268]]]) h.C([a, b, c], 2); h.hem([[271, 248], [281, 260], [298, 268], [316, 268], [335, 258]], 0.6); }); }
  if (!room) Q.breath(f, [368, 208]);
  return f;
}
module.exports = { build, heroes: [{ key: 'aldric', name: 'Prior Aldric (yard)', tier: 'human', w: W, h: H_, build: () => build('yard') }, { key: 'aldric_room', name: 'Prior Aldric in the chapter house', tier: 'human', w: W, h: H_, build: () => build('room') }] };
