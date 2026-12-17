// Hero path variants, batch B: Alchemist, Oracle and Hexweaver, three paths each (bible/01_company.md "Paths:").
// Each builder is a copy of its base in dirAC2.js (same body, face, scale, stance family, badge and rubric strip) with
// the path's listed changes branched in. Base bones are always declared; new held objects get their own bones.
// Seeds 7200-7208. Heroes face right.
'use strict';
const K = require('../kit');
const { E, B, G, INK, base, ring, rubric, chain, ragLimb, bareLeg } = K;
const { add, sub, mul, lerp, rot, mix, limb, lp, plate, ell, frame, Fig } = E;
const { split, side } = require('../dirAC');

// dull metals: brass and copper stay greener and duller than gold (gold is for holy things only)
const BRASS = '#857446', BRASS_D = '#4a3e22', BRASS_L = '#b8a874', VERD = '#5a7a64', COPPER = '#74462a', COPPER_L = '#c08a5a';
const IRON = '#46484a', IRON_D = '#26282a';
const BLOOD = '#6e1410', BLOOD_F = '#8a1a12';
// pseudo-script: words of slanted minims, small loops, ascenders and descenders along a baseline (rubric writing).
// pts: baseline (any direction; "up" is to the left of travel), h: x-height
function script(f, pts, h, col, o = {}) {
  const w = o.w || 1.1, op = o.op || 0.9;
  for (let s = 0; s < pts.length - 1; s++) {
    const a = pts[s], b = pts[s + 1], L = E.len(sub(b, a)), d = E.norm(sub(b, a)), n = [d[1], -d[0]];
    const P = (u, x, y) => add(add(a, mul(d, u + x)), mul(n, y));
    let u = 1 + f.r() * 3;
    while (u < L - 4) {
      const letters = 2 + Math.floor(f.r() * 5);
      for (let k = 0; k < letters && u < L - 2; k++) {
        const r = f.r();
        if (r < 0.55) { f.line([P(u, 0, 0), P(u, h * 0.22, h)], w, col, { op, straight: true }); u += h * 0.45; }
        else if (r < 0.72) { const e = ell(P(u, h * 0.35, h * 0.5), h * 0.32, h * 0.45, Math.atan2(d[1], d[0]), 8); f.line(e.concat([e[0]]), w * 0.9, col, { op }); u += h * 0.8; }
        else if (r < 0.86) { f.line([P(u, 0, 0), P(u, h * 0.4, h * 1.9), P(u, h * 0.7, h * 1.7)], w, col, { op }); u += h * 0.5; }
        else { f.line([P(u, h * 0.2, h), P(u, 0, 0), P(u, -h * 0.2, -h * 0.8)], w, col, { op }); u += h * 0.5; }
      }
      u += h * (0.9 + f.r() * 0.8); // word gap
    }
  }
}
// an iron chain from a to b: touching oval links, alternately seen flat and edge-on
function chainLinks(f, a, b, w = 4, col = IRON) {
  const L = E.len(sub(b, a)), n = Math.max(2, Math.round(L / (w * 1.5))), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  for (let i = 0; i < n; i++) {
    const p = lerp(a, b, (i + 0.5) / n);
    if (i % 2) f.line([add(p, rot([-w * 0.95, 0], ang)), add(p, rot([w * 0.95, 0], ang))], w * 0.55, INK, { straight: true });
    else { const e = ell(p, w * 1.0, w * 0.62, ang, 10); f.line(e.concat([e[0]]), 2.2, INK); f.line(e.concat([e[0]]), 1.1, col); }
  }
}
// small straw poppet hanging from a cord at `top` (belt charms)
function smallPoppet(f, top, s, S, o = {}) {
  const c = add(top, [0, 18 * s]);
  f.line([top, add(c, [0, -10 * s])], 1.2, '#3a2a1a');
  f.part([add(c, [-6 * s, -6 * s]), add(c, [6 * s, -6 * s]), add(c, [7 * s, 0]), add(c, [15 * s, 4 * s]), add(c, [14 * s, 9 * s]), add(c, [6 * s, 6 * s]), add(c, [8 * s, 24 * s]), add(c, [2 * s, 25 * s]), add(c, [0, 12 * s]), add(c, [-2 * s, 25 * s]), add(c, [-8 * s, 24 * s]), add(c, [-6 * s, 6 * s]), add(c, [-14 * s, 9 * s]), add(c, [-15 * s, 4 * s]), add(c, [-7 * s, 0])], { fill: o.fill || '#a68e4e', tex: 'hatch' + S, texOp: 0.5, inkW: 1.2, cast: false });
  f.part(ell(add(c, [0, -10 * s]), 7 * s, 7.5 * s, 0, 10), { fill: '#d0c098', tex: 'weave' + S, inkW: 1.1, cast: false });
  f.line([add(c, [-7 * s, 2 * s]), add(c, [7 * s, 2 * s])], 1.6, '#6a5428', { straight: true });
  f.flat(ell(add(c, [-2.4 * s, -11 * s]), 1.3, 1.3, 0, 6), INK); f.flat(ell(add(c, [2.4 * s, -11 * s]), 1.3, 1.3, 0, 6), INK);
  if (o.blood) { f.flat([add(c, [-5 * s, -2 * s]), add(c, [4 * s, -4 * s]), add(c, [6 * s, 8 * s]), add(c, [1 * s, 14 * s]), add(c, [-4 * s, 9 * s])], BLOOD, { op: 0.75 }); f.flat([add(c, [1 * s, 14 * s]), add(c, [3 * s, 14 * s]), add(c, [2.4 * s, 22 * s]), add(c, [1.4 * s, 22 * s])], BLOOD, { op: 0.7 }); }
  if (o.pin) f.line([add(c, [-9 * s, -16 * s]), add(c, [4 * s, -4 * s])], 1.2, '#5e6266');
}

// ================================================================== ALCHEMIST
// path: 'transmuter' | 'plaguewright' | 'apothecary'
function alchemist(path, seed) {
  const f = new Fig(base(seed));
  const S = seed, T = n => n + S;
  const TR = path === 'transmuter', PL = path === 'plaguewright', AP = path === 'apothecary';
  const H = 96;
  const apron = '#57452c', shirt = '#ada188', glove = '#3e2a1a', breech = '#4a3f33', copper = COPPER, skin = '#c99a76', skinS = '#7a4a3e';
  const coat = '#3a3c40', coatS = '#121418', coatL = '#8a929c', coatHi = '#646a72';
  const SKN = (o = {}) => Object.assign({ fill: skin, shadow: skinS, tex: T('mottle'), texOp: 0.4 }, o);
  const SHT = (o = {}) => PL ? Object.assign({ fill: coat, tex: T('mottle'), texOp: 0.5, shadow: coatS, light: coatHi }, o) : Object.assign({ fill: shirt, tex: T('weave'), texOp: 0.5 }, o);
  const SN = [252, 306];
  // near arm: base fist on the hip; transmuter lets it hang back with the crucible; plaguewright points the cane;
  // apothecary lets it fall relaxed and forward with a bandage roll
  const EN = TR ? [204, 402] : PL ? [222, 414] : AP ? [236, 410] : [206, 404];
  const WN = TR ? [196, 490] : PL ? [312, 470] : AP ? [286, 478] : [254, 472];
  // far arm: raised flask (base, transmuter, plaguewright); apothecary holds it lower and out in front at eye level
  const SF = [346, 300], EF = AP ? [442, 282] : PL ? [404, 374] : [468, 231], GF = AP ? [504, 232] : PL ? [478, 352] : [404, 160], WF = lerp(GF, EF, 0.16);
  const KN = [242, 628], AN = [226, 746], KF = [338, 624], AF = [354, 746];
  const HNp = [254, 520], HFp = [322, 524];
  const knee = (H0, K0, A) => E.norm(add(E.norm(sub(K0, H0)), E.norm(sub(A, K0))));
  const ankle = (K0, A) => add(E.norm(sub(A, K0)), [0.6, 0]);
  const apC = [312, 488], apD = E.norm(rot([392 - 232, 476 - 488], Math.PI / 2));
  const hA = PL ? -0.04 : AP ? 0.2 : -0.24;

  f.joint('pelvis', [290, 515]).joint('torso', [300, 490], 'pelvis').joint('head', [306, 296], 'torso').joint('still', [240, 252], 'torso').joint('apron', apC, 'torso');
  f.joint('upperarm_n', SN, 'torso').joint('forearm_n', EN, 'upperarm_n').joint('hand_n', WN, 'forearm_n');
  f.joint('upperarm_f', SF, 'torso').joint('forearm_f', EF, 'upperarm_f').joint('hand_f', WF, 'forearm_f').joint('flask', GF, 'hand_f');
  f.joint('thigh_f', HFp, 'pelvis').joint('shin_f', KF, 'thigh_f').joint('foot_f', AF, 'shin_f');
  f.joint('thigh_n', HNp, 'pelvis').joint('shin_n', KN, 'thigh_n').joint('foot_n', AN, 'shin_n');
  if (TR) f.joint('crucible', WN, 'hand_n');
  if (PL) f.joint('cane', WN, 'hand_n').joint('skirt', [300, 492], 'pelvis');
  if (AP) f.joint('bandage', WN, 'hand_n').joint('herb_bag', [222, 500], 'pelvis');

  // ---- the pot still on his back
  const st = [204, 262];
  f.bone('still');
  f.part([[st[0] - 34, st[1] + 10], [st[0] - 30, st[1] - 24], [st[0] - 4, st[1] - 40], [st[0] + 30, st[1] - 32], [st[0] + 42, st[1] + 4], [st[0] + 44, st[1] + 120], [st[0] + 30, st[1] + 136], [st[0] - 20, st[1] + 138], [st[0] - 38, st[1] + 120]], { fill: copper, tex: T('mottle'), texOp: 0.55, shadow: '#3a1a0c' });
  for (let i = 0; i < 3; i++) f.line([[st[0] - 36, st[1] + 30 + i * 40], [st[0] + 4, st[1] + 36 + i * 40], [st[0] + 43, st[1] + 30 + i * 40]], 1.4, INK, { op: 0.7 });
  for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) f.rivet([st[0] - 28 + k * 22, st[1] + 34 + i * 40 + (k === 1 || k === 2 ? 4 : 0)], 1.8, COPPER_L);
  f.line([[st[0] - 26, st[1] - 14], [st[0] - 6, st[1] - 30], [st[0] + 22, st[1] - 26]], 2, '#e8b080', { op: 0.6 });
  for (const [x, y] of [[st[0] - 30, st[1] + 70], [st[0] + 34, st[1] + 104], [st[0] - 10, st[1] + 128]]) f.flat([[x, y], [x + 8, y - 2], [x + 6, y + 16], [x + 2, y + 22], [x - 1, y + 12]], '#4e8a6a', { op: 0.75 });
  if (TR) {
    // more brass: two brass hoops round the boiler and a brass sight-glass gauge
    for (const y of [st[1] + 50, st[1] + 92]) { f.part([[st[0] - 38, y - 4], [st[0] + 4, y + 2], [st[0] + 44, y - 4], [st[0] + 44, y + 5], [st[0] + 4, y + 11], [st[0] - 38, y + 5]], { fill: BRASS, shade: 0.4, inkW: 1.2, cast: false, tex: T('mottle'), texOp: 0.4 }); f.line([[st[0] - 30, y - 2], [st[0] + 2, y + 3]], 1, BRASS_L, { op: 0.6 }); }
    const gg = [st[0] + 26, st[1] + 6];
    f.part(ell(gg, 11, 11, 0, 14), { fill: BRASS, shade: 0.45, inkW: 1.3, cast: false });
    f.part(ell(gg, 7, 7, 0, 12), { fill: '#c8c4b0', shade: 0.2, inkW: 1, cast: false, hatch: false });
    f.line([gg, add(gg, [4, -4])], 1.2, INK); f.flat(ell(add(gg, [-3, 3]), 2, 1.4, 0.5, 6), VERD, { op: 0.8 });
  }
  f.part(limb([st[0] - 4, st[1] - 36], [st[0] + 6, st[1] - 70], 16, 12, { steps: 4 }), { fill: copper, tex: T('mottle'), shadow: '#3a1a0c' });
  if (TR) { // brass valve wheel on the helm neck
    const vw = [st[0] + 16, st[1] - 54];
    f.line([add(vw, [-10, 2]), vw], 3, BRASS_D);
    ring(f, vw, 8, 3.4, 4.4, INK, { ang: -1.2 }); ring(f, vw, 8, 3.4, 2.4, BRASS, { ang: -1.2 });
    f.line([add(vw, [-1, -7]), add(vw, [1, 7])], 1.6, BRASS, { straight: true });
  }
  const lyne = [[st[0] + 6, st[1] - 70], [st[0] - 4, st[1] - 86], [st[0] - 30, st[1] - 84], [st[0] - 50, st[1] - 56], [st[0] - 56, st[1] + 20], [st[0] - 54, st[1] + 100], [st[0] - 34, st[1] + 134]];
  f.line(lyne, 7, INK); f.line(lyne, 4, '#6a4026'); f.line(lyne.slice(0, 4).map(q => add(q, [1, -1.5])), 1.2, '#e0a070', { op: 0.55 });
  for (const t of [2, 4]) f.line([add(lyne[t], [-6, 0]), add(lyne[t], [6, 0])], 2.4, TR ? BRASS : '#2a2620', { straight: true });
  f.flat(ell([st[0] - 56, st[1] + 40], 4, 6, 0, 6), '#4e8a6a', { op: 0.8 });
  const cw = [st[0] + 2, st[1] + 160];
  f.part([[cw[0] - 30, cw[1] - 24], [cw[0] + 28, cw[1] - 24], [cw[0] + 30, cw[1] + 38], [cw[0] - 32, cw[1] + 38]], { fill: '#4e4a40', tex: T('mottle'), sharp: true });
  f.part(ell([cw[0] - 1, cw[1] - 24], 30, 6, 0, 14), { fill: '#5e5a50', inkW: 1.2, cast: false });
  for (let i = 0; i < 2; i++) f.line([[cw[0] - 30, cw[1] - 4 + i * 26], [cw[0] + 30, cw[1] - 4 + i * 26]], 2.4, TR ? BRASS : '#2a2620', { straight: true });
  for (let i = 0; i < 4; i++) { const c = add(cw, [0, -14 + i * 15]), e = ell(c, 36, 7, 0.08, 18); f.line(e.slice(9).concat([e[0]]), 5, INK); f.line(e.slice(9).concat([e[0]]), 3, mix(copper, '#000', 0.35)); }
  for (let i = 0; i < 4; i++) { const c = add(cw, [0, -14 + i * 15]), e = ell(c, 36, 7, 0.08, 18); f.line(e.slice(0, 10), 6.5, INK); f.line(e.slice(0, 10), 4, '#6e4228'); f.line(e.slice(1, 6), 1.2, '#e0a070', { op: 0.55 }); }
  f.line([add(cw, [-36, 38]), add(cw, [-40, 60]), add(cw, [-32, 72])], 6, INK); f.line([add(cw, [-36, 38]), add(cw, [-40, 60]), add(cw, [-32, 72])], 3.6, '#8a4e2a');
  f.bone('torso');
  f.line([[st[0] + 36, st[1] - 10], [272, 300], [300, 300]], 7, '#2e1e12'); f.line([[st[0] + 36, st[1] - 10], [272, 300], [300, 300]], 1, '#8a6a4a', { op: 0.6, dash: '3 3' });

  // ---- legs
  split(f, () => f.part(chain([HFp, KF, lerp(KF, AF, 0.3)], [64, 50, 44], { bq: [[0, 0.3, 0.12]] }), { fill: breech, tex: T('weave'), texOp: 0.4 }), [['thigh_f', side(KF, mul(knee(HFp, KF, AF), -1), 25)], ['shin_f', side(KF, knee(HFp, KF, AF), 25)]]);
  split(f, () => B.boot(f, AF, 1, 52, '#3a2a1c', { knee: lp(KF, AF, 0.22), kneeW: 46, strap: true, tex: T('mottle') }), [['shin_f', side(AF, mul(ankle(KF, AF), -1), 18)], ['foot_f', side(AF, ankle(KF, AF), 18)]]);
  split(f, () => f.part(chain([HNp, KN, lerp(KN, AN, 0.3)], [68, 52, 46], { bp: [[0, 0.3, 0.12]] }), { fill: breech, tex: T('weave'), texOp: 0.4 }), [['thigh_n', side(KN, mul(knee(HNp, KN, AN), -1), 26)], ['shin_n', side(KN, knee(HNp, KN, AN), 26)]]);
  split(f, () => B.boot(f, AN, 1, 54, '#33251a', { knee: lp(KN, AN, 0.22), kneeW: 48, strap: true, tex: T('mottle') }), [['shin_n', side(AN, mul(ankle(KN, AN), -1), 19)], ['foot_n', side(AN, ankle(KN, AN), 19)]]);

  // ---- plaguewright: the black waxed coat's long skirts, behind the apron and over the legs
  if (PL) {
    f.bone('skirt');
    const back = [[232, 482], [216, 520], [204, 590], [190, 670], [172, 760, 1], [196, 772], [214, 764, 1], [236, 774], [252, 766, 1], [250, 690], [246, 600], [246, 520]];
    f.part(back, { fill: coat, tex: T('mottle'), texOp: 0.5, shadow: coatS, light: coatHi, k: 0.85 });
    for (const q of [[[222, 540], [208, 640], [192, 750]], [[238, 560], [230, 660], [222, 760]], [[212, 600], [200, 680], [196, 740]]]) f.stroke(q, 2.2, '#000');
    f.part([[206, 640], [224, 638], [226, 664], [204, 666]], { fill: mix(coat, '#3a2a1a', 0.3), inkW: 1.1, sharp: true, cast: false }); f.stitches([[206, 640], [224, 638], [226, 664], [204, 666], [206, 640]], '#8a7a5a', 0.8); // patch
    f.line([[214, 560], [200, 660], [186, 740]], 1.3, coatL, { op: 0.6 }); // waxed sheen
    f.line([[244, 600], [240, 700]], 1.1, coatL, { op: 0.45 });
    f.flat([[180, 730], [252, 730], [252, 774], [172, 770]], '#2a2014', { op: 0.35 }); // mud on the hem
    const front = [[388, 486], [402, 540], [412, 620], [424, 700], [440, 768, 1], [418, 774], [404, 766, 1], [402, 680], [398, 590], [392, 520]];
    f.part(front, { fill: coat, tex: T('mottle'), texOp: 0.5, shadow: coatS, light: coatHi, k: 0.85 });
    f.line([[404, 560], [412, 650], [424, 740]], 1.2, coatL, { op: 0.55 });
  }

  // ---- torso
  f.bone('torso');
  const torso = [[300, 284], [326, 290], [352, 300], [372, 330], [380, 372], [388, 420], [392, 466], [384, 506], [360, 530], [300, 538], [244, 530], [222, 500], [214, 450], [216, 392], [224, 340], [244, 304], [272, 288]];
  f.part(torso, SHT());
  f.stroke([[250, 340], [262, 380], [258, 420]], 2); f.stroke([[352, 330], [364, 370], [372, 410]], 2);
  if (PL) { // coat buttoned up the front, waxed sheen, a standing collar
    for (let i = 0; i < 4; i++) f.part(ell([300 + i * 2, 318 + i * 26], 3, 3, 0, 8), { fill: '#3a3632', inkW: 1, cast: false });
    f.line([[236, 330], [228, 400], [226, 470]], 1.3, coatL, { op: 0.55 });
    for (const q of [[[232, 350], [244, 400], [238, 450]], [[256, 310], [268, 350], [262, 384]], [[226, 420], [236, 460], [232, 500]]]) f.stroke(q, 2.4, '#000');
    f.line([[246, 300], [236, 360], [230, 430], [228, 492]], 1.2, '#8a7a5a', { dash: '3 2.5', op: 0.6 }); // back seam
    f.part([[218, 452], [246, 456], [246, 472], [216, 468]], { fill: coat, inkW: 1.1, cast: false, sharp: true, shadow: coatS }); f.rivet([224, 462], 2, '#5a5a56'); // half-belt
    f.line([[224, 300], [218, 360]], 1.4, coatL, { op: 0.5 }); f.scratches([236, 400], 16, 4, '#8a8a7c', 0.8);
    f.flat([[218, 470], [244, 478], [246, 530], [222, 520]], '#000', { op: 0.25 });
  }
  // ---- waxed apron
  const ap = [[300, 330], [356, 324], [370, 370], [382, 430], [390, 480], [398, 540], [402, 610], [404, 668, 1], [372, 674], [340, 668, 1], [310, 676], [280, 670, 1], [252, 676], [236, 670, 1], [234, 600], [236, 520], [242, 470], [264, 420], [286, 372]];
  split(f, () => f.part(ap, { fill: apron, tex: T('mottle'), texOp: 0.6, k: 0.85, shadow: '#1e140a' }), [['apron', side(add(apC, mul(apD, -44)), apD)], ['torso', side(apC, mul(apD, -1))]]);
  f.bone('apron');
  for (const q of [[[300, 480], [296, 580], [296, 670]], [[352, 470], [362, 570], [366, 668]], [[262, 520], [254, 600], [254, 672]]]) f.stroke(q, 2.2, '#1a180e');
  for (const q of [[[312, 470], [310, 560], [312, 650]], [[372, 520], [380, 600]]]) f.line(q, 1.3, '#a8a07a', { op: 0.55 });
  f.bone('torso');
  f.line([[322, 360], [334, 420]], 1.3, '#a8a07a', { op: 0.55 });
  f.bone('apron');
  f.stroke([[340, 600], [356, 616], [370, 610]], 1.8, '#1a180e');
  for (const [x, y, r] of [[330, 600], [270, 560], [356, 520], [300, 640], [380, 640]].map((q, i) => [...q, [8, 5, 6, 7, 4][i]])) { f.flat(ell([x, y], r, r * 0.7, 0.4, 10), '#140e08', { op: 0.75 }); f.line(ell([x, y], r + 2, r * 0.7 + 2, 0.4, 10), 1, '#8a7a4a', { op: 0.5 }); }
  f.flat([[250, 600], [262, 596], [268, 650], [256, 660]], AP ? '#6a7a4a' : '#5a8a3a', { op: 0.35 });
  if (TR) { f.flat([[318, 610], [330, 606], [334, 628], [322, 634]], '#9aa0a0', { op: 0.45 }); f.flat([[376, 560], [384, 558], [386, 580], [378, 582]], VERD, { op: 0.4 }); } // quicksilver and verdigris spills
  f.bone('torso');
  f.flat([[344, 440], [360, 436], [362, 470], [350, 486], [342, 466]], '#5a3a6a', { op: 0.35 });
  f.line([[300, 330], [304, 296], [326, 290]], 3.5, '#2a1c12');
  f.part([[232, 488], [392, 476], [394, 488], [232, 500]], { fill: '#2a1c12', sharp: true });
  f.bone('pelvis');
  f.stroke([[238, 494], [226, 520], [232, 552]], 3.2, '#2a1c12'); f.stroke([[240, 496], [248, 520], [244, 540]], 3, '#2a1c12');
  // belt hang: pestle, pouch, badge
  f.part(limb([236, 500], [226, 560], 12, 16, { steps: 4 }), { fill: '#b8b0a0', inkW: 1.2 });
  f.part([[262, 496], [296, 494], [298, 530], [264, 534]], { fill: '#4a301c', sharp: true, tex: T('mottle') });
  f.part([[260, 494], [298, 492], [296, 508], [278, 512], [262, 508]], { fill: '#3a2414', inkW: 1.2 });
  if (TR) { // a small copper retort tied at the belt beside the pouch
    const rt = [318, 512];
    f.line([[318, 486], rt], 1.2, '#2b2119');
    f.part([add(rt, [-3, 0]), add(rt, [3, 0]), add(rt, [4, 8]), add(rt, [12, 14]), add(rt, [12, 28]), add(rt, [0, 34]), add(rt, [-12, 28]), add(rt, [-12, 14]), add(rt, [-4, 8])], { fill: COPPER, tex: T('mottle'), shade: 0.4, inkW: 1.2, cast: false });
    f.line([add(rt, [-6, 16]), add(rt, [-7, 26])], 1, COPPER_L, { op: 0.6 }); f.flat(ell(add(rt, [6, 26]), 3, 2, 0, 6), VERD, { op: 0.8 });
  }
  if (AP) {
    // dried herb bundles hung head-down from the apron string: sage, tansy, lavender, yarrow
    const bundle = (top, l, col, col2, ang) => {
      const F = frame(top, ang, 1), Q = pts => F(pts);
      f.line(Q([[0, -4], [0, 6]]), 1.3, '#5a4a2a');
      for (let i = 0; i < 4; i++) f.line(Q([[-3 + i * 2, 4], [-4 + i * 2.6, 14]]), 1.2, '#7a6a3a'); // stems
      f.part(Q([[-5, 12], [5, 12], [9, l * 0.5], [10, l * 0.85], [4, l, 1], [0, l * 0.9], [-5, l * 0.98, 1], [-10, l * 0.8], [-8, l * 0.45]]), { fill: col, tex: T('hatch'), texOp: 0.45, inkW: 1.2, cast: false, k: 0.8 });
      for (let i = 0; i < 5; i++) f.line(Q([[-6 + i * 3, l * 0.35], [-7 + i * 3.4, l * 0.8]]), 0.9, mix(col, '#000', 0.4), { op: 0.7 });
      for (let i = 0; i < 4; i++) f.flat(ell(Q([[-6 + i * 4, l * (0.6 + (i % 2) * 0.2)]])[0], 2.2, 2.2, 0, 6), col2, { op: 0.9 });
      f.line(Q([[-6, 10], [6, 10]]), 2.4, '#8a7a4a', { straight: true }); // twine
    };
    f.bone('torso');
    bundle([284, 496], 46, '#6a7a52', '#8a9a6a', 0.06); bundle([330, 492], 52, '#8a7a4a', '#a8964e', -0.04); bundle([360, 490], 42, '#5e5068', '#7a6a8a', 0.05); bundle([392, 486], 50, '#7a8458', '#c8c0a0', -0.12);
  }
  f.bone('pelvis');
  f.line([[372, 488], [374, 504]], 1.2, '#2b2119');
  G.badge(f, [AP ? 376 : 374, 504], 10, '#74777b', -0.08);

  // ---- bandolier of flasks
  f.bone('torso');
  const b0 = [352, 312], b1 = [236, 482];
  f.part(limb(b0, b1, 20, 20, { steps: 8, capK: 0.3 }), { fill: '#3a2618', tex: T('mottle') });
  f.stitches([lp(b0, b1, 0.02, 7), lp(b1, b0, 0.02, -7)]);
  const glass = TR ? ['#b8862a', '#8a8e8c', '#7a2e3a', '#3a6a8a', '#9a9a8e', '#5a7a2a'] : ['#b8862a', '#4a8a4a', '#7a2e3a', '#3a6a8a', '#8a8a7a', '#5a7a2a'];
  for (let i = 0; i < 6; i++) {
    const c = lerp(b0, b1, 0.1 + i * 0.155), sh = i % 3;
    if (AP && (i === 1 || i === 4)) { // linen bandage rolls in two of the loops
      const ax = E.norm(sub(b1, b0)), F = frame(c, Math.atan2(ax[1], ax[0]), 1);
      f.part(F([[-11, -9], [11, -9], [12, 9], [-11, 9]]), { fill: '#d8ccb0', tex: T('weave'), texOp: 0.4, inkW: 1.2, shade: 0.4, cast: false });
      f.part(F(ell([11.5, 0], 3.4, 9, 0, 10)), { fill: '#e0d6bc', inkW: 1, shade: 0.3, cast: false, hatch: false });
      f.line(F([[11.5, -6], [13.4, 0], [11.5, 5], [10, 1]]), 0.9, '#8a7a5a');
      f.line(F([[-6, -9], [-5, 9]]), 0.9, '#a89a7a', { op: 0.8 });
      f.line([add(c, [-11, -2]), add(c, [11, -4])], 2.2, '#2a1a10', { straight: true });
      continue;
    }
    const pts = sh === 0 ? [add(c, [-4, -8]), add(c, [4, -8]), add(c, [11, 4]), add(c, [9, 16]), add(c, [-9, 16]), add(c, [-11, 4])] : sh === 1 ? [add(c, [-7, -8]), add(c, [7, -8]), add(c, [8, 16]), add(c, [-8, 16])] : [add(c, [-4, -10]), add(c, [4, -10]), add(c, [6, -2]), add(c, [10, 14]), add(c, [-10, 14]), add(c, [-6, -2])];
    f.part(pts, { fill: glass[i], shade: 0.3, inkW: 1.2, k: 0.6, hatch: false });
    f.flat([add(c, [-7, 6]), add(c, [7, 6]), add(c, [7, 14]), add(c, [-7, 14])], mix(glass[i], '#fff', 0.25), { op: 0.6 });
    f.line([add(c, [-4, -4]), add(c, [-5, 10])], 1.3, '#fff', { op: 0.6 });
    f.part([add(c, [-4, -14]), add(c, [4, -14]), add(c, [4, -8]), add(c, [-4, -8])], { fill: '#8a6a4a', inkW: 1, sharp: true, cast: false });
    f.line([add(c, [-11, -2]), add(c, [11, -4])], 2.2, '#2a1a10', { straight: true });
  }
  if (TR) for (const t of [0.04, 0.5]) { const c = lerp(b0, b1, t); f.part([add(c, [-7, -6]), add(c, [7, -6]), add(c, [7, 6]), add(c, [-7, 6])], { fill: BRASS, sharp: true, inkW: 1.1, shade: 0.4, cast: false }); f.flat([add(c, [-3, -2]), add(c, [3, -2]), add(c, [3, 2]), add(c, [-3, 2])], '#2a1a10'); } // brass buckles
  f.part([add(lerp(b0, b1, 0.92), [-8, -6]), add(lerp(b0, b1, 0.92), [6, -8]), add(lerp(b0, b1, 0.92), [10, 30]), add(lerp(b0, b1, 0.92), [2, 34]), add(lerp(b0, b1, 0.92), [-2, 10])], { fill: rubric, inkW: 1.1, cast: false }); // rubric strip tied on

  // ---- near arm
  if (TR) {
    // hanging back, the crucible's iron bail through the fist, the crucible swinging below on two short chains
    f.bone('crucible');
    const R = [WN[0] - 2, WN[1] + 84], hk0 = add(WN, [-18, 1]), hk1 = add(WN, [17, -1]), rg = add(WN, [-2, 36]);
    const lugs = [add(R, [-30, -2]), add(R, [30, -2]), add(R, [2, -8])];
    chainLinks(f, add(WN, [-1, 12]), rg, 4); // short chain from the hook to the ring
    chainLinks(f, rg, lugs[2], 3.4); // back leg
    // the crucible: thick fireclay, wide open mouth tapering to a rounded foot, a pouring lip; charred low down
    f.raw(`<ellipse cx="${R[0]}" cy="${R[1] - 4}" rx="24" ry="12" fill="#d0762a" opacity="0.16" filter="url(#soft${S})"/>`);
    f.part([add(R, [-31, 0]), add(R, [31, 0]), add(R, [29, 14]), add(R, [22, 36]), add(R, [12, 50]), add(R, [0, 53]), add(R, [-12, 50]), add(R, [-22, 36]), add(R, [-29, 14])], { fill: '#5e4c40', tex: T('mottle'), texOp: 0.6, shadow: '#1e1612' });
    f.flat([add(R, [-24, 30]), add(R, [24, 30]), add(R, [12, 50]), add(R, [0, 53]), add(R, [-12, 50])], '#1e1612', { op: 0.55 }); // char
    f.part([add(R, [26, -4]), add(R, [42, -10]), add(R, [40, -3]), add(R, [30, 6])], { fill: '#6e5a4a', inkW: 1.2, cast: false, shade: 0.35 }); // pouring lip
    f.part(ell(R, 31, 8, 0, 20), { fill: '#7a6656', inkW: 1.3, cast: false, shade: 0.2, hatch: false, tex: T('mottle'), texOp: 0.4 }); // the thick rim
    f.part(ell(add(R, [1, 0.5]), 22, 5, 0, 18), { fill: '#b0561e', inkW: 0.9, cast: false, shade: 0.1, hatch: false }); // molten metal, at the mouth only
    f.flat(ell(add(R, [4, 0.5]), 12, 2.4, 0, 12), '#e09a40', { op: 0.9 });
    for (const [x, y] of [[-12, 1], [8, -1.5], [15, 1.5]]) f.flat(ell(add(R, [x, y]), 2.4, 1, 0, 6), '#3a2014', { op: 0.8 }); // crust on the melt
    f.flat([add(R, [32, -6]), add(R, [38, -8]), add(R, [34, 12]), add(R, [30, 22]), add(R, [28, 8])], '#6e7a5a', { op: 0.8 }); // slag run from the lip
    f.flat([add(R, [-29, 4]), add(R, [-24, 4]), add(R, [-22, 20]), add(R, [-26, 16])], '#8a7a6a', { op: 0.5 });
    f.line([add(R, [-12, 14]), add(R, [-8, 30])], 1, '#9a8a7a', { op: 0.5 }); f.line([add(R, [6, 18]), add(R, [12, 12]), add(R, [14, 22])], 1, INK, { op: 0.55 }); // crack
    for (const p of lugs.slice(0, 2)) f.part(ell(p, 4.4, 5, 0, 8), { fill: '#6e5a4a', inkW: 1, cast: false }); // clay ears
    chainLinks(f, rg, lugs[0], 3.4); chainLinks(f, rg, lugs[1], 3.4); // front legs
    ring(f, rg, 6, 6, 3, IRON);
    f.part(limb(hk0, hk1, 6, 6, { steps: 4 }), { fill: IRON, inkW: 1.1, shade: 0.4, cast: false }); // iron hook-bar through the fist
    f.line([add(WN, [-1, 2]), add(WN, [-1, 14]), add(WN, [3, 16])], 3, IRON);
  }
  if (PL) {
    // pointer cane, held like a baton: it runs on from the forearm through the palm and points down at the patient
    const cd = E.norm(rot(E.norm(sub(WN, EN)), 0.26)), c0 = add(WN, mul(cd, -24)), c1 = add(WN, mul(cd, 236));
    f.bone('cane');
    f.part(limb(c0, c1, 7.5, 5, { steps: 8, capK: 1 }), { fill: '#3a2a1c', tex: T('wood'), texOp: 0.4, inkW: 1.3, inkHeavy: 2, shade: 0.4 });
    f.line([lp(c0, c1, 0.05, -1.6), lp(c0, c1, 0.95, -1.4)], 1, '#8a6a4a', { op: 0.6, straight: true });
    f.part(ell(add(c0, mul(cd, -3)), 6, 6, 0, 10), { fill: '#b8ad94', inkW: 1.1, cast: false, shade: 0.4 }); // bone knob
    f.part(limb(add(c1, mul(cd, -16)), add(c1, mul(cd, 4)), 6, 2, { steps: 4, capK: 1.6 }), { fill: IRON, inkW: 1, cast: false }); // iron ferrule
  }
  f.bone('upperarm_n');
  if (PL) f.part(chain([SN, EN], [52, 46], { bp: [[0, 0.4, 0.1]] }), SHT());
  else f.part(ragLimb(f, SN, lerp(SN, EN, 0.85), 50, 46, { p: [[0.4, 0.12, 0.2]], depth: 5, teeth: 4 }), SHT());
  if (!PL) f.part(ell(lerp(SN, EN, 0.86), 25, 9, Math.atan2(EN[1] - SN[1], EN[0] - SN[0]) + Math.PI / 2, 12), SHT({ fill: mix(shirt, '#000', 0.12) }));
  if (PL) {
    split(f, () => f.part(chain([lerp(SN, EN, 0.8), EN, lerp(EN, WN, 0.55)], [46, 44, 38], { bq: [[1, 0.3, 0.1]] }), SHT()), [['upperarm_n', side(EN, mul(knee(SN, EN, WN), -1), 23)], ['forearm_n', side(EN, knee(SN, EN, WN), 23)]]);
    f.bone('forearm_n');
    f.stroke([lp(SN, EN, 0.95, -14), lp(EN, WN, 0.1, -4), lp(EN, WN, 0.2, 12)], 2, '#000');
  } else split(f, () => f.part(chain([lerp(SN, EN, 0.9), EN, lerp(EN, WN, 0.5)], [40, 42, 38]), SKN()), [['upperarm_n', side(EN, mul(knee(SN, EN, WN), -1), 21)], ['forearm_n', side(EN, knee(SN, EN, WN), 21)]]);
  f.bone('forearm_n');
  if (!PL) f.line([lp(EN, WN, 0.15, -6), lp(EN, WN, 0.4, -8)], 1, mix(skin, '#000', 0.4), { op: 0.5 });
  f.part(chain([lerp(EN, WN, 0.42), WN], [44, 40]), { fill: glove, tex: T('mottle'), shadow: '#140a06' });
  f.part(plate(EN, WN, 0.36, 0.52, 52, 48), { fill: mix(glove, '#000', 0.1), tex: T('mottle') });
  if (TR) { f.part(plate(EN, WN, 0.5, 0.78, 46, 44), { fill: COPPER, tex: T('mottle'), shade: 0.45 }); for (const t of [0.56, 0.72]) f.rivet(lp(EN, WN, t, 0), 1.8, COPPER_L); f.line([lp(EN, WN, 0.52, -18), lp(EN, WN, 0.76, -17)], 1.1, COPPER_L, { op: 0.6 }); }
  if (AP) {
    // a bandage roll in the loose fist, its tail unwinding and hanging plumb
    f.bone('bandage');
    const gB = B.gripAngle(WN, EN, 0.2, { quiet: true }), ax = [Math.cos(gB.axis), Math.sin(gB.axis)];
    const r0 = add(WN, mul(ax, -20)), r1 = add(WN, mul(ax, 22));
    f.part(limb(r0, r1, 26, 26, { steps: 4, capK: 0.35 }), { fill: '#e2d8c0', tex: T('weave'), texOp: 0.4, inkW: 1.2, shade: 0.35 });
    f.part(ell(r1, 5, 13, gB.axis, 10), { fill: '#ece4d0', inkW: 1, cast: false, hatch: false, shade: 0.2 });
    const tail = [add(r1, [0, 10]), add(r1, [5, 50]), add(r1, [-3, 92]), add(r1, [4, 124])];
    f.part(chain(tail, [15, 14, 13, 12]), { fill: '#e2d8c0', tex: T('weave'), texOp: 0.4, inkW: 1.1, shade: 0.35, cast: false });
    f.line([add(r1, [-4, 50]), add(r1, [-8, 92])], 0.9, '#9a8a6a', { op: 0.7 }); f.line([add(r1, [3, 30]), add(r1, [6, 60])], 0.9, '#9a8a6a', { op: 0.6 });
    f.flat(ell(add(r1, [2, 104]), 4, 3, 0, 6), '#8a6a4a', { op: 0.5 }); // an old stain
  }
  f.bone('hand_n');
  if (TR) B.grip(f, WN, EN, 0, 22, glove, { tex: T('mottle'), shadow: '#140a06', name: 'crucible bail' });
  else if (PL) B.grip(f, WN, EN, Math.atan2(WN[1] - EN[1], WN[0] - EN[0]) + 0.26, 22, glove, { tex: T('mottle'), shadow: '#140a06', inline: true, bend: 0.26 });
  else if (AP) B.grip(f, WN, EN, 0.2, 21, glove, { tex: T('mottle'), shadow: '#140a06', name: 'bandage roll' });
  else B.fist(f, WN, 1.15, 22, glove, { tex: T('mottle'), shadow: '#140a06' });

  // ---- far arm (the plaguewright's goes behind his beak: drawn before the head)
  function farArm() {
  f.bone('upperarm_f');
  if (PL) f.part(chain([SF, lerp(SF, EF, 0.85)], [52, 48], { bq: [[0, 0.5, 0.14]] }), SHT());
  else {
    f.part(chain([SF, lerp(SF, EF, 0.85)], [48, 46], { bq: [[0, 0.5, 0.14]] }), SHT());
    f.part(ell(lerp(SF, EF, 0.86), 24, 9, Math.atan2(EF[1] - SF[1], EF[0] - SF[0]) + Math.PI / 2, 12), SHT({ fill: mix(shirt, '#000', 0.12) }));
  }
  if (PL) split(f, () => f.part(chain([lerp(SF, EF, 0.8), EF, lerp(EF, WF, 0.5)], [48, 46, 40]), SHT()), [['upperarm_f', side(EF, mul(knee(SF, EF, WF), -1), 23)], ['forearm_f', side(EF, knee(SF, EF, WF), 23)]]);
  else split(f, () => f.part(chain([lerp(SF, EF, 0.88), EF, lerp(EF, WF, 0.45)], [38, 40, 36]), SKN()), [['upperarm_f', side(EF, mul(knee(SF, EF, WF), -1), 20)], ['forearm_f', side(EF, knee(SF, EF, WF), 20)]]);
  f.bone('forearm_f');
  if (PL) { f.stroke([lp(EF, WF, 0.05, 10), lp(EF, WF, 0.22, -2), lp(EF, WF, 0.36, 12)], 2, '#000'); f.bone('upperarm_f'); f.stroke([lp(SF, EF, 0.3, -14), lp(SF, EF, 0.5, 2), lp(SF, EF, 0.66, -12)], 2, '#000'); f.line([lp(SF, EF, 0.1, -18), lp(SF, EF, 0.8, -20)], 1.3, coatL, { op: 0.6 }); f.bone('forearm_f'); }
  else f.flat(ell(lp(EF, WF, 0.3, 4), 7, 4, -1.4, 8), mix(skin, '#e8c0a8', 0.5), { op: 0.85 });
  f.part(chain([lerp(EF, WF, 0.4), lerp(EF, WF, 0.55), WF], [52, 40, 34]), { fill: glove, tex: T('mottle'), shadow: '#140a06' });
  f.line([lp(EF, WF, 0.5, 20), lp(EF, WF, 0.5, -20)], 1.2, '#8a6a4a', { op: 0.5, dash: '3 2' });
  if (TR) { // riveted copper bracer over the gauntlet cuff
    f.part(plate(EF, WF, 0.16, 0.42, 44, 50), { fill: COPPER, tex: T('mottle'), shade: 0.45 });
    for (const t of [0.22, 0.36]) f.rivet(lp(EF, WF, t, -14), 1.8, COPPER_L);
    f.line([lp(EF, WF, 0.18, 16), lp(EF, WF, 0.4, 18)], 1.2, COPPER_L, { op: 0.6 });
    f.flat(ell(lp(EF, WF, 0.3, 8), 4, 2.6, 0.4, 6), VERD, { op: 0.8 });
  }
  const gF = B.gripAngle(GF, EF, -Math.PI / 2, { name: 'alchemist flask' });
  const FL = frame(GF, gF.axis + Math.PI / 2, 1), q = (x, y) => FL([[x + 4, y + 28]])[0], Q = pts => pts.map(([x, y]) => q(x, y)), fl = q(0, 0);
  f.bone('flask');
  if (TR) {
    // the alembic, held upright by its brass waist: the copper still-head and its beak above the fist (clear of the
    // forearm), the glass cucurbit of quicksilver below it
    const cuc = f.part(Q([[-9, -22], [9, -22], [13, 2], [24, 16], [26, 34], [18, 48], [0, 52], [-18, 48], [-26, 34], [-24, 16], [-13, 2]]), { fill: '#a6b2ac', shade: 0.25, inkW: 1.4, k: 0.7, hatch: false, opacity: 0.92 }); // cucurbit
    { // quicksilver: filled below a level line inside the glass, its meniscus turned down at the walls
      const qid = f.id('qs'), lv = fl[1] + 30, E2 = (v) => v.toFixed(1);
      f.defs.push(`<clipPath id="${qid}"><path d="${cuc}"/></clipPath>`);
      f.raw(`<g clip-path="url(#${qid})"><rect x="${E2(fl[0] - 40)}" y="${E2(lv)}" width="80" height="40" fill="#8e9696" opacity="0.85"/><path d="M${E2(fl[0] - 30)},${E2(lv + 3)} Q${E2(fl[0] - 22)},${E2(lv - 1)} ${E2(fl[0])},${E2(lv - 1)} T${E2(fl[0] + 30)},${E2(lv + 3)}" fill="none" stroke="#e8ece8" stroke-width="1.8" opacity="0.85"/></g>`);
    }
    f.line(Q([[-16, 8], [-20, 32]]), 1.6, '#fff', { op: 0.6 });
    f.flat(ell(q(8, 20), 2, 2, 0, 6), '#d0d6d0', { op: 0.8 }); f.flat(ell(q(-4, 12), 1.5, 1.5, 0, 6), '#d0d6d0', { op: 0.8 }); // condensate beads
    // copper still-head: a round helm with a thin tapering pipe off its lower rim, sloping forward over the forearm
    const pipe = [q(18, -60), q(46, -54), q(76, -44), q(100, -34)];
    f.part(chain(pipe, [9, 7, 5.5, 4.5]), { fill: COPPER, tex: T('mottle'), shade: 0.4, inkW: 1.3, cast: false, shadow: '#3a1a0c' });
    f.line([q(22, -63), q(50, -57), q(78, -47)], 1, COPPER_L, { op: 0.6 });
    f.part(Q([[-4, -104], [4, -104], [14, -100], [24, -90], [30, -76], [29, -62], [22, -56], [-22, -56], [-29, -62], [-30, -76], [-24, -90], [-14, -100]]), { fill: COPPER, tex: T('mottle'), shade: 0.45, inkW: 1.4, shadow: '#3a1a0c' });
    f.line(Q([[-20, -84], [-10, -96], [2, -99]]), 1.4, COPPER_L, { op: 0.6 });
    f.line(Q([[-28, -70], [0, -66], [28, -70]]), 1, INK, { op: 0.5 }); // raised seam
    f.part(Q([[-4, -112], [4, -112], [5, -103], [-5, -103]]), { fill: BRASS, inkW: 1.1, cast: false, sharp: true }); // finial
    f.part(Q([[-27, -60], [27, -60], [26, -54], [-26, -54]]), { fill: BRASS, shade: 0.4, inkW: 1.1, cast: false, sharp: true });
    for (const x of [-18, -6, 6, 18]) f.rivet(q(x, -57), 1.4, BRASS_L);
    f.flat(ell(q(-14, -78), 4, 3, 0.3, 6), VERD, { op: 0.85 }); f.flat(ell(q(64, -48), 3, 2, 0.5, 6), VERD, { op: 0.8 });
    f.flat(ell(add(q(101, -34), [0, 6]), 2, 3, 0, 6), '#c8ccc8'); // a bead of distillate at the pipe's end
    // brass waist joining head and cucurbit: the fist closes round it
    f.part(Q([[-11, -56], [11, -56], [12, -20], [-12, -20]]), { fill: BRASS, shade: 0.4, inkW: 1.2, cast: false, tex: T('mottle'), texOp: 0.4 });
    f.line(Q([[-11, -24], [11, -24]]), 1, BRASS_D, { straight: true });
  } else {
    f.raw(`<circle cx="${fl[0]}" cy="${fl[1]}" r="34" fill="#c8e06a" opacity="0.2" filter="url(#soft${S})"/>`);
    f.part(Q([[-4, -40], [4, -40], [5, -16], [18, 2], [16, 22], [-16, 22], [-18, 2], [-5, -16]]), { fill: '#8ab04a', shade: 0.25, inkW: 1.4, k: 0.7, hatch: false });
    f.flat([add(fl, [-17, 6]), add(fl, [17, 6]), add(fl, [15, 20]), add(fl, [-15, 20])], '#c8e070', { op: 0.75 });
    f.flat(ell(add(fl, [4, 12]), 2, 2, 0, 6), '#f0ffc0'); f.flat(ell(add(fl, [-6, 16]), 1.5, 1.5, 0, 6), '#f0ffc0');
    f.line(Q([[-9, -2], [-11, 14]]), 1.6, '#fff', { op: 0.65 });
    f.part(Q([[-5, -48], [5, -48], [5, -40], [-5, -40]]), { fill: '#8a6a4a', sharp: true, inkW: 1 });
  }
  f.bone('hand_f');
  B.fist(f, GF, gF.ang, 18, glove, { tex: T('mottle'), shadow: '#140a06', flip: gF.flip });

  }
  if (PL) farArm();
  // ---- head
  const HC = [316, 226];
  f.bone('head');
  if (PL) f.part(limb([306, 296], add(HC, [-6, 32]), 46, 42), SHT()); // hood over the neck
  else f.part(limb([306, 296], add(HC, [-6, 32]), 44, 40), SKN());
  f.bone('torso');
  if (PL) { // standing coat collar
    f.part([[258, 298], [276, 270], [300, 268], [340, 280], [356, 300], [330, 318], [296, 320], [264, 314]], SHT({ k: 0.7 }));
    f.stroke([[272, 300], [300, 304], [334, 298]], 1.8, '#000');
  } else {
    f.part([[262, 296], [300, 284], [346, 290], [352, 304], [324, 316], [294, 318], [266, 312]], { fill: '#8e8470', tex: T('weave'), k: 0.7 });
    f.stroke([[276, 304], [302, 306], [330, 300]], 1.8);
  }
  f.bone('head');
  let hf;
  if (PL) {
    hf = frame(HC, hA, H);
    // in profile: a cloth hood falling to the shoulders, a waxed leather mask strapped over the face, a long curved beak
    // pointed at the foe, a wide-brimmed hat over the hood
    const lea = '#6a5038', leaS = '#1e140c';
    f.part(hf([[-0.46, -0.42], [-0.2, -0.53], [0.06, -0.5], [0.2, -0.44], [0.12, 0.0], [0.2, 0.5], [0.42, 0.72], [0.18, 0.96], [-0.24, 1.0], [-0.64, 0.9], [-0.74, 0.66], [-0.5, 0.44], [-0.56, 0.16], [-0.58, -0.16]]), SHT({ k: 0.9 })); // hood: round over the skull, in at the nape, flaring onto the shoulders
    for (const q of [[[-0.46, 0.5], [-0.58, 0.68], [-0.6, 0.88]], [[-0.24, 0.5], [-0.3, 0.74], [-0.22, 0.96]], [[0.0, 0.56], [0.1, 0.76], [0.06, 0.94]], [[-0.4, -0.3], [-0.5, 0.0], [-0.44, 0.3]]]) f.stroke(hf(q), 2.2, '#000');
    f.line(hf([[-0.5, -0.3], [-0.54, 0.0], [-0.5, 0.3], [-0.62, 0.62]]), 1.2, coatL, { op: 0.6 });
    f.line(hf([[-0.1, -0.5], [-0.24, -0.2], [-0.2, 0.2], [-0.12, 0.5]]), 1, '#8a8a7a', { dash: '2.5 2', op: 0.6 }); // hood seam
    // the mask: the face plate of waxed leather, its stitched edge inside the hood's mouth
    const mask = [[0.0, -0.44], [0.24, -0.4], [0.38, -0.24], [0.42, 0.04], [0.42, 0.36], [0.26, 0.54], [0.06, 0.52], [0.02, 0.22], [-0.04, -0.1]];
    f.part(hf(mask), { fill: lea, tex: T('mottle'), texOp: 0.55, shadow: leaS });
    f.line(hf([[0.04, -0.4], [-0.0, -0.1], [0.06, 0.22], [0.08, 0.48]]), 1, '#c8b48a', { dash: '2.5 2', op: 0.8 }); // stitched edge
    // tie-straps round the back of the hood, buckled
    for (const [y0, y1] of [[-0.2, -0.14], [0.3, 0.28]]) {
      f.part(hf([[0.04, y0 - 0.035], [-0.6, y1 - 0.035], [-0.6, y1 + 0.035], [0.04, y0 + 0.035]]), { fill: '#2a1c12', inkW: 1, cast: false, shade: 0.3 });
      f.part(hf([[-0.34, (y0 + y1) / 2 - 0.06], [-0.24, (y0 + y1) / 2 - 0.06], [-0.24, (y0 + y1) / 2 + 0.06], [-0.34, (y0 + y1) / 2 + 0.06]]), { fill: '#6a6a66', inkW: 1, cast: false, sharp: true });
      f.line(hf([[-0.4, y1 + 0.02], [-0.5, y1 + 0.14]]), 2.2, '#2a1c12'); // loose tongue
    }
    // the beak: two halves sewn along a seam, a long downward curve
    const beak = [[0.34, -0.2], [0.62, -0.12], [0.92, 0.0], [1.2, 0.18], [1.42, 0.4], [1.52, 0.56, 1], [1.36, 0.5], [1.1, 0.42], [0.82, 0.42], [0.56, 0.46], [0.38, 0.48]];
    f.part(hf(beak), { fill: '#9c8058', tex: T('mottle'), texOp: 0.5, shadow: leaS, k: 0.9 });
    f.flat(hf([[0.5, 0.3], [0.86, 0.3], [1.16, 0.36], [1.4, 0.46], [1.36, 0.5], [1.1, 0.42], [0.82, 0.42], [0.56, 0.46], [0.42, 0.46]]), leaS, { op: 0.45 }); // underside in shadow
    f.line(hf([[0.4, 0.16], [0.7, 0.18], [1.0, 0.24], [1.26, 0.36], [1.48, 0.52]]), 1.6, INK, { op: 0.85 }); // the seam
    f.line(hf([[0.42, 0.13], [0.72, 0.15], [1.02, 0.21], [1.26, 0.32]]), 1, '#d0bc90', { dash: '2 2', op: 0.85 });
    f.line(hf([[0.42, -0.15], [0.7, -0.06], [1.0, 0.06], [1.26, 0.22]]), 1.5, '#d8c49a', { op: 0.6 }); // waxed sheen along the top
    for (const q of [[1.2, 0.26], [1.28, 0.31]]) f.flat(hf(ell(q, 0.016, 0.011, 0.5, 6)), '#0a0606'); // breathing holes
    f.part(hf([[0.32, -0.22], [0.4, -0.22], [0.44, 0.5], [0.34, 0.5]]), { fill: '#2a2018', inkW: 1.1, cast: false, shade: 0.3 }); // band the beak is sewn to
    for (let i = 0; i < 4; i++) f.rivet(hf([[0.38, -0.12 + i * 0.17]])[0], 1.5, '#6a6a66');
    const sp = hf([[0.52, 0.48]])[0];
    f.line([sp, add(sp, [4, 10]), add(sp, [2, 18])], 1.2, '#5a6a3a'); f.flat(ell(add(sp, [5, 9]), 3, 1.6, 0.8, 6), '#6a7a4a'); f.flat(ell(add(sp, [-1, 15]), 3, 1.6, -0.6, 6), '#6a7a4a'); // herb sprig from the stuffing
    // the lens: smoked glass in an iron rim on the side of the mask, a cold streak and no pupil
    const lens = hf([[0.22, -0.1]])[0], lr = 0.11 * H;
    f.part(ell(lens, lr, lr * 1.05, hA, 16), { fill: IRON, shade: 0.4, inkW: 1.5, cast: false });
    f.part(ell(lens, lr * 0.74, lr * 0.78, hA, 16), { fill: '#46524c', shade: 0.25, inkW: 1, cast: false, hatch: false, tex: T('mottle'), texOp: 0.4 });
    f.line([add(lens, [-lr * 0.45, lr * 0.15]), add(lens, [-lr * 0.05, -lr * 0.45])], 2, '#b8c2ba', { op: 0.55 });
    f.flat(ell(add(lens, [lr * 0.22, lr * 0.25]), lr * 0.38, lr * 0.28, 0.6, 10), '#1e2622', { op: 0.5 });
    for (let i = 0; i < 6; i++) f.rivet(add(lens, rot([lr * 0.9, 0], i * 1.05)), 1.1, '#7a7a76');
    // wide-brimmed hat over the hood
    const hat = '#2e3034', hatHi = '#5a6068';
    f.part(ell(hf([[-0.02, -0.44]])[0], 1.02 * H, 0.15 * H, hA - 0.06, 28), { fill: hat, tex: T('mottle'), texOp: 0.5, shadow: '#0c0d10', light: hatHi });
    f.part(hf([[-0.44, -0.46], [-0.44, -0.76], [-0.22, -0.9], [0.18, -0.9], [0.38, -0.78], [0.4, -0.46]]), { fill: hat, tex: T('mottle'), texOp: 0.5, shadow: '#0c0d10', light: hatHi });
    f.part(hf([[-0.44, -0.58], [0.4, -0.58], [0.4, -0.48], [-0.44, -0.48]]), { fill: '#1a1a1c', inkW: 1.1, cast: false, shade: 0.3 }); // hat band
    f.part(hf([[-0.3, -0.6], [-0.18, -0.6], [-0.18, -0.46], [-0.3, -0.46]]), { fill: '#6a6a66', inkW: 1, cast: false, sharp: true }); // buckle
    const fb = ell(hf([[-0.02, -0.44]])[0], 1.02 * H, 0.15 * H, hA - 0.06, 28);
    f.line(fb.slice(2, 12), 1.4, hatHi, { op: 0.7 }); // the front edge of the brim, catching the light
    f.stroke(hf([[-0.3, -0.84], [-0.04, -0.8], [0.2, -0.86]]), 2, '#0c0d10'); // dent in the crown
    f.line(hf([[0.62, -0.44], [0.9, -0.42]]), 1, '#000', { op: 0.6 }); // brim wear
  } else {
    hf = B.head(f, HC, H, hA, {
      skin, jaw: 1.16, chin: 0.0, nose: 1.18, hook: 0.0, mouth: 'set', squint: AP ? 0.45 : 0.8, browDown: AP ? 0.0 : 0.06, age: true,
      hairCol: '#5a4030', beard: 'short', beardCol: '#6a4a34',
      hair: [[-0.4, 0.12], [-0.44, -0.1], [-0.3, -0.12], [-0.26, 0.12]],
    });
  }
  if (!PL) {
  f.part(hf([[-0.46, -0.16], [-0.4, -0.5], [-0.08, -0.66], [0.26, -0.58], [0.4, -0.36], [0.34, -0.28], [0.0, -0.32], [-0.3, -0.2]]), { fill: '#4a3a2a', tex: T('mottle') }); // felt cap
  f.part(hf([[-0.46, -0.24], [0.4, -0.34], [0.42, -0.26], [-0.46, -0.14]]), { fill: '#3a2a1c', k: 0.6 });
  f.flat(hf(ell([0.0, -0.5], 0.08, 0.05, 0, 8)), '#2a1a10', { op: 0.5 });
  }
  if (!PL) {
    const rim = TR ? BRASS : '#4a4038';
    for (const [c, r] of [[[0.06, -0.42], 0.1], [[0.27, -0.44], 0.08]]) { const p = hf([c])[0]; f.part(ell(p, r * H * 0.95, r * H * 0.75, hA, 12), { fill: '#9ab0a8', shade: 0.2, inkW: 0, cast: false, hatch: false, opacity: 0.55 }); ring(f, p, r * H * 0.95, r * H * 0.75, TR ? 3 : 2.4, rim, { ang: hA }); }
    f.line(hf([[0.15, -0.43], [0.19, -0.44]]), 2, rim); f.line(hf([[-0.03, -0.41], [-0.22, -0.36]]), 1.6, rim);
    if (!AP) f.line(hf([[0.1, -0.12], [0.22, -0.08]]), 1.1, INK, { op: 0.6 });
  }

  if (!PL) farArm();
  // ---- apothecary: the herb bag slung at the back hip, sprigs poking from under the flap
  if (AP) {
    f.bone('herb_bag');
    const hb = [204, 548];
    f.line([[226, 494], add(hb, [8, -34])], 3, '#3a2a1a'); f.line([[240, 494], add(hb, [24, -30])], 3, '#3a2a1a');
    for (const [dx, col, l] of [[-12, '#6a7a52', 26], [-2, '#8a7a4a', 32], [8, '#5e5068', 22], [16, '#7a8458', 28]]) { const b0p = add(hb, [dx, -24]); f.line([b0p, add(b0p, [dx * 0.3 - 2, -l])], 1.4, '#6a5a32'); f.flat(ell(add(b0p, [dx * 0.3 - 2, -l]), 4, 6, dx * 0.04, 8), col, { op: 0.95 }); f.flat(ell(add(b0p, [dx * 0.2 - 4, -l * 0.6]), 3, 1.8, -0.6, 6), col); }
    f.part([add(hb, [-28, -26]), add(hb, [24, -30]), add(hb, [30, 0]), add(hb, [28, 30]), add(hb, [8, 38]), add(hb, [-22, 34]), add(hb, [-32, 6])], { fill: '#6a6248', tex: T('weave'), texOp: 0.55, shadow: '#2a2618' });
    f.part([add(hb, [-30, -28]), add(hb, [26, -32]), add(hb, [28, -6]), add(hb, [2, 4]), add(hb, [-26, -4])], { fill: '#5a523a', tex: T('weave'), texOp: 0.55, k: 0.8, shadow: '#2a2618' }); // flap
    f.part([add(hb, [-4, -2]), add(hb, [4, -2]), add(hb, [4, 10]), add(hb, [-4, 10])], { fill: '#8a7a5a', inkW: 1, cast: false, sharp: true }); // toggle
    f.stitches([add(hb, [-26, -2]), add(hb, [2, 6]), add(hb, [26, -4])], '#c8b890', 0.8);
    f.stroke([add(hb, [-16, 10]), add(hb, [-12, 24]), add(hb, [-16, 32])], 1.6, '#2a2618'); f.stroke([add(hb, [14, 10]), add(hb, [18, 22])], 1.6, '#2a2618');
    f.flat(ell(add(hb, [6, 22]), 6, 4, 0.3, 8), '#4a5a2a', { op: 0.45 }); // green stain where the herbs sweat through
  }
  return f;
}

// ================================================================== ORACLE
// The Oracle's paths were redesigned in the Dec 2026 revision pass (Cole picked from concepts): the figures are drawn in
// worlds/hero_oracle_X.js, which carries the PATH LOOKS header. Chronomancer = the keeper of a town clock, Augur = the
// crow-wife, Fatebinder = the notary of fate.
function oracle(path, seed) {
  return require('./hero_oracle_X').oracle({ chronomancer: 'keeper', augur: 'crow', fatebinder: 'notary' }[path], seed);
}

// ================================================================== HEXWEAVER
// path: 'pactbound' | 'doomsayer' | 'mirrorhex'. Redesigned in the revision pass (Dec 16 2026, Cole's picks: the
// cut-wife, the keener, the glass-witch); the builder lives in hero_hexweaver_X.js (required lazily: it imports from here).
function hexweaver(path, seed) { return require('./hero_hexweaver_X').hexweaver(path, seed); }

module.exports = { heroes: [], script, smallPoppet, BRASS, BRASS_D, BRASS_L, VERD, IRON, IRON_D, BLOOD, BLOOD_F };
module.exports.heroes.push(
  { key: 'alchemist_transmuter', name: 'Alchemist: Transmuter', tier: 'human', build: () => alchemist('transmuter', 7200) },
  { key: 'alchemist_plaguewright', name: 'Alchemist: Plaguewright', tier: 'human', build: () => alchemist('plaguewright', 7201) },
  { key: 'alchemist_apothecary', name: 'Alchemist: Apothecary', tier: 'human', build: () => alchemist('apothecary', 7202) },
  { key: 'oracle_chronomancer', name: 'Oracle: Chronomancer', tier: 'human', build: () => oracle('chronomancer', 7203) },
  { key: 'oracle_augur', name: 'Oracle: Augur', tier: 'human', build: () => oracle('augur', 7204) },
  { key: 'oracle_fatebinder', name: 'Oracle: Fatebinder', tier: 'human', build: () => oracle('fatebinder', 7205) },
  { key: 'hexweaver_pactbound', name: 'Hexweaver: Pactbound', tier: 'human', build: () => hexweaver('pactbound', 7206) },
  { key: 'hexweaver_doomsayer', name: 'Hexweaver: Doomsayer', tier: 'human', build: () => hexweaver('doomsayer', 7207) },
  { key: 'hexweaver_mirrorhex', name: 'Hexweaver: Mirrorhex', tier: 'human', build: () => hexweaver('mirrorhex', 7208) },
);
