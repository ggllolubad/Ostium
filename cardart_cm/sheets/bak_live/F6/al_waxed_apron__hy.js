'use strict';
// Waxed Apron (AA, 2026-12-23). A dyer's yard, wet cloths hung over their poles. The foe at the right has just thrown a whole pail of boiling tar -> it strikes the broad waxed apron and cannot hold there: it runs off the yellow wax in fat
// black beads -> he lifts his hands clear of it and looks down at it, dry and unhurt. Layers: yard, cloths -> foe, pail -> him (apron and tar on his chest, under his arms) -> tar in the air.
const K = require('../r2kit'), A = require('../parts_al'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), A5 = require('../parts_al5'), PV = require('../parts_pv'), E3 = require('../parts_el3'), Z = require('../parts_al6'), AR = require('../parts_alr'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_waxed_apron', { land: [420, 320] }), lit = '#ffeac0', c = E3.cam(C, { v: [560, 236], H: 1.14, F: 520, L: [-0.6, 2.6, 1.6], R: 9, warm: '#fff0c8', cold: '#14120f', amb: 0.45 });
  Z.sky(C, 250, ['#9aa8a4', '#d0ccb0', '#f4e4bc'], { cl: '#fffaf0', op: 0.4, seed: 5 });
  c.tiled([-9, 0, 6.4], [18, 0, 0], [0, 1.9, 0], 40, 9, '#94826a', { seed: 5, vary: 0.2 }); c.box(-9, 9, 1.86, 2.0, 6.3, 6.7, '#a89474');
  Z.poly(C, c.pt([[-9, 0, 0.7], [9, 0, 0.7], [9, 0, 6.4], [-9, 0, 6.4]]), '#3a342a', 1); c.tiled([-6, 0, 0.9], [12, 0, 0], [0, 0, 5.6], 24, 16, '#8c806c', { seed: 11, vary: 0.2, jit: 0.16, hi: 0.3 });
  for (const [x, y, rx, col] of [[620, 420, 70, '#7a2a24'], [760, 470, 90, '#3a5a7a'], [500, 520, 80, '#7a2a24']]) C.raw(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.13}" fill="${col}" opacity="0.55" ${Z.blur(C, 3)}/>`);
  // the poles, far then near, and the cloths over them
  const pole = (z, y, xs) => { for (const x of xs) c.box(x, x + 0.1, 0, y + 0.1, z, z + 0.1, '#6e5338'); c.rod([-6, y, z - 0.03], [6, y, z - 0.03], 0.07, '#a07c50'); };
  pole(5.2, 2.75, [-3.4, -0.3, 2.9]); const cl = (z, y, x0, x1, l, col, o) => Z.hungCloth(C, c.P(x0, y + 0.03, z - 0.06), c.P(x1, y + 0.03, z - 0.06), l * c.s(z), col, { k: 0.86, back: 20, ...o });
  cl(5.2, 2.75, -3.2, -2.1, 1.9, '#c8962c', { seed: 3 }); cl(5.2, 2.75, -1.85, -0.5, 2.1, '#8c2e26', { seed: 5 }); cl(5.2, 2.75, 0.05, 1.2, 1.8, '#d8c8a0', { seed: 7 }); cl(5.2, 2.75, 1.5, 2.7, 2.1, '#3c6088', { seed: 9 });
  Z.dyeVat(C, c, 0.75, 4.3, 0.55, 0.7, '#3a1420'); Z.dyeVat(C, c, 2.35, 3.7, 0.52, 0.7, '#1c3450');
  pole(3.3, 2.32, [-2.7, 3.1]); cl(3.3, 2.32, -2.55, -1.15, 1.66, '#35587e', { seed: 12, sway: 8 }); cl(3.3, 2.32, 1.42, 2.85, 1.72, '#d0a040', { seed: 14, sway: 6 });
  PV.halo(C, [560, 260], 330, 0.35, '#fff2d0');
  // the foe, pail in both hands, thrown out to its full reach
  const m = [724, 262], pa = 188;
  // its far arm goes over the pail: the hand hooks round the rim's far edge; the near one bears the pail's foot from below
  const M = Z.foe(C, [906, 610], 560, { k: 0.8, face: -1, bend: [18, 12, 0, -14, -26], head: 8, L: [500, 120], lit, glow: 0.26, eyes: 'open', seed: 5, armF: [[838, 168], [768, 180], { hand: null }] });
  Z.pail(C, m, pa, 64, 108, { open: 0.52, inside: Z.lin(C, [m[0] - 30, 0], [m[0] + 34, 0], [[0, '#3a2212'], [0.45, '#180c06'], [1, '#0a0503']]) }); Z.fistOver(C, [762, 192], 128, 0.8, M);
  const nearArm = () => { A5.foeArm(C, M, M.at(24.4, 0.1), [922, 316], [842, 334], 0.8, { hand: null }); Z.fistOver(C, [822, 326], 206, 0.8, M, { flip: true }); }; nearArm();
  // tar: the last of it out of the pail, the body of it over the gap, breaking up
  const TAR = { body: '#1d1613', low: '#0c0908', lite: '#ffdca8', deep: '#000000' };
  const chest = X => {
    // the apron: broad waxed canvas, bib and skirt in one, a strap round the neck, tape round the waist
    const ap = [[306, 214], [352, 208], [400, 222], [416, 268], [420, 330], [444, 372], [462, 452], [470, 548], [410, 560], [340, 558], [262, 544], [258, 450], [268, 372], [280, 326], [282, 262]], d = smooth(ap, true, 0.5), id = 'wa' + C.id_(); C.def(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
    Z.line(X, [[312, 216], [318, 190], [336, 178]], 15, INK); Z.line(X, [[312, 216], [318, 190], [336, 178]], 9, '#a87c34'); Z.line(X, [[394, 220], [388, 196], [378, 184]], 15, INK); Z.line(X, [[394, 220], [388, 196], [378, 184]], 9, '#c89a48');
    X.raw(`<path d="${d}" fill="${Z.lin(C, [260, 0], [470, 0], [[0, '#7c5820'], [0.4, '#c8983c'], [0.72, '#ecc870'], [1, '#a47830']])}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><g clip-path="url(#${id})">`);
    for (const [q, w, col, o] of [[[[300, 350], [290, 440], [296, 560]], 20, '#5a3a10', 0.5], [[[352, 356], [350, 450], [362, 560]], 18, '#5a3a10', 0.45], [[[410, 350], [420, 450], [426, 560]], 16, '#6a4614', 0.45], [[[326, 354], [320, 450], [328, 556]], 9, '#fff0b8', 0.6], [[[384, 354], [388, 450], [396, 556]], 10, '#fff4c8', 0.7], [[[440, 380], [448, 460], [452, 548]], 7, '#fff4c8', 0.6], [[[300, 232], [296, 280], [300, 330]], 8, '#fff0b8', 0.5]]) Z.line(X, q, w, col, o, Z.blur(C, 3));
    Z.line(X, [[250, 346], [330, 356], [440, 350]], 19, INK); Z.line(X, [[250, 346], [330, 356], [440, 350]], 12, '#8a6428'); Z.line(X, [[250, 343], [330, 353], [440, 347]], 2.6, '#f0d08c', 0.7);
    // tar on it: one broad splash where it struck, then beads and short fat runs with clean wax all round them
    const bead = (x, y, z, t = 0) => { if (t) Z.line(X, [[x + 1, y - t], [x, y]], z * 0.34, '#3a2208', 0.55, Z.blur(C, 1)); X.raw(`<path d="${smooth([[x - z * 0.4, y - z * 1.15], [x + z * 0.4, y - z * 1.15], [x + z * 0.96, y - z * 0.1], [x + z * 0.7, y + z * 0.85], [x, y + z * 1.08], [x - z * 0.7, y + z * 0.85], [x - z * 0.96, y - z * 0.1]], true, 0.95)}" fill="#15100e" stroke="#000" stroke-width="2.4"/><ellipse cx="${x - z * 0.34}" cy="${y - z * 0.3}" rx="${z * 0.2}" ry="${z * 0.36}" fill="#ffe8c0" opacity="0.95"/><path d="M${x + z * 0.1},${y + z * 0.8}Q${x + z * 0.68},${y + z * 0.6} ${x + z * 0.7},${y}" stroke="#c89048" stroke-width="2" fill="none" opacity="0.8"/><path d="M${x - z * 0.7},${y + z * 1.3}Q${x},${y + z * 1.6} ${x + z * 0.8},${y + z * 1.2}" stroke="#5a3a10" stroke-width="${z * 0.3}" fill="none" opacity="0.35"/>`); };
    for (const [x, y, z, t] of [[306, 392, 12, 70], [350, 470, 16, 40], [322, 522, 11, 90], [306, 470, 7, 40], [378, 420, 8, 50], [430, 462, 15, 70], [384, 520, 17, 60], [444, 530, 10, 60], [414, 512, 6, 0], [352, 528, 6, 0], [290, 520, 8, 60], [452, 430, 6, 0], [340, 430, 5, 0]]) bead(x, y, z, t);
    X.raw('</g>'); };
  const R = Z.al(C, { torso: -6, head: 40, thigh_f: -18, shin_f: 12, thigh_n: 10, shin_n: 6 }, { foot: [336, 606], scale: 0.92, lit: { dx: -5, dy: 4, rim: lit } }, { chest, f: { to: [500, 118], hand: 'open', front: true, turn: -18 }, n: { to: [262, 402], hand: 'fist', grip: -80 } });
  R.put();
  // tar over the gap: thick, black, torn into ropes and gobs, its front breaking on the wax
  // thin at the pail's lip, wider and torn into ropes on its way, then an uneven burst on the wax: rays every way, no two alike
  const R1 = A.ribD, bu = [352, 276], ray = (a, l, w, e = 0.3) => { const c = Math.cos(a * Z.D2), s = Math.sin(a * Z.D2); return R1([[bu[0], bu[1]], [bu[0] + c * l * 0.55 - s * l * 0.05, bu[1] + s * l * 0.55 + c * l * 0.05], [bu[0] + c * l, bu[1] + s * l + l * 0.04]], [w * 2.1, w * 0.8, w * e], 26, 0.12, (a + 400) | 0); };
  const blot = [smooth(Array.from({ length: 18 }, (_, i) => { const a = i / 18 * 6.2832, z = 1 + 0.12 * Math.sin(i * 2.4) + 0.07 * Math.sin(i * 5.1); return [354 + Math.cos(a) * 60 * z, 284 + Math.sin(a) * 58 * z]; }), true, 0.95)];
  // in the air: three strands that part and join again, thin in the middle, clean gaps between them
  const fly = [R1([[m[0] + 14, m[1] + 2], [694, 250], [656, 234], [606, 222], [548, 218], [486, 232], [428, 256], [380, 276]], [28, 17, 11, 7, 6, 9, 15, 30], 70, 0.16, 5), R1([[680, 254], [640, 250], [590, 258], [536, 268], [482, 280], [430, 290], [384, 292]], [13, 9, 5, 8, 5, 8, 20], 56, 0.24, 7), R1([[606, 226], [588, 240], [566, 262]], [5, 3, 5], 20, 0.2, 2), R1([[502, 230], [488, 252], [478, 280]], [6, 3, 5], 20, 0.2, 4), R1([[640, 252], [604, 284], [566, 304], [540, 308]], [6, 4, 3, 6], 26, 0.2, 3), R1([[560, 218], [520, 196], [486, 190]], [4, 3, 6], 22, 0.2, 9)];
  const rays = [[150, 88, 13], [176, 112, 6], [207, 86, 15], [229, 108, 6], [258, 78, 12], [287, 74, 7], [118, 116, 7], [96, 92, 16], [66, 108, 8], [48, 84, 13], [330, 84, 11]].map(e => ray(...e)), run = (x, y, l, w, b) => A2.roundRun([[x, y], [x + 2, y + l * 0.5], [x - 1, y + l]], w, w * 0.42, b);
  A3.wetMass(C, [...blot, ...fly, ...rays, run(330, 326, 78, 12, 9), run(366, 334, 122, 14, 11), run(392, 322, 58, 10, 8), run(700, 292, 84, 10, 7), ...[[236, 292, 4], [272, 186, 5], [262, 172, 3], [292, 388, 5], [404, 384, 4], [326, 206, 4], [510, 188, 5], [470, 186, 4], [524, 312, 5]].flatMap(([x, y, z]) => Z.splashLobes([x, y], z, []))], { ...TAR, body: '#1a1411', low: '#0a0706', tear: 5, freq: 0.035, seed: 5, r: 5, edge: 1.2, gloss: 1 });
  // wet lights along the upper sides
  for (const [q, w, o] of [[[[700, 246], [664, 230], [612, 217], [552, 213]], 3.4, 0.9], [[[530, 216], [490, 225], [446, 243]], 3, 0.85], [[[664, 246], [628, 247], [594, 254]], 2.4, 0.8], [[[548, 263], [500, 273], [452, 283]], 2.6, 0.75], [[[322, 258], [336, 244], [358, 238]], 6, 0.85], [[[316, 280], [318, 270]], 5, 0.7], [[[364, 250], [382, 256]], 3.6, 0.6]]) Z.line(C, q, w, '#ffe4b8', o); Z.line(C, [[394, 306], [386, 322], [366, 332]], 4, '#b87c40', 0.6);
  // deep in the pail it is dark: the stream's root is lost there
  { const id = 'wp' + C.id_(); C.def(`<clipPath id="${id}"><ellipse cx="${m[0]}" cy="${m[1]}" rx="${64 * 0.52 - 3}" ry="61" transform="rotate(${pa} ${m[0]} ${m[1]})"/></clipPath>`); C.raw(`<g clip-path="url(#${id})"><rect x="${m[0] - 14}" y="180" width="70" height="170" fill="${Z.lin(C, [m[0] - 14, 0], [m[0] + 14, 0], [[0, '#0a0503', 0], [0.75, '#0a0503', 1], [1, '#0a0503', 1]])}"/></g>`); }
  const gb = [[699, 432, 6, 1.5, 1.3], [700, 456, 4, 1.5, 1.3], [618, 338, 5, 1.7, 1.4], [514, 326, 5, 2, 1.4], [600, 210, 6, 2.9, 1.6], [560, 214, 5, 2.8, 1.6], [516, 214, 5, 2.9, 1.7], [580, 296, 5, 2.7, 1.6], [478, 300, 5, 1.6, 1.4]];
  for (const [an, d, z] of [[-70, 60, 4], [-50, 76, 6], [-34, 58, 4], [48, 74, 6], [62, 92, 5], [78, 66, 4], [36, 100, 4]]) gb.push([428 + Math.cos(an * Z.D2) * d * 0.8, 284 + Math.sin(an * Z.D2) * d, z, an * Z.D2, 1.6]);
  A.gobs(C, gb, { body: '#1d1613', lite: '#ffdca8', deep: '#000' });
  for (const [q, w0, w1, o, sd] of [[[[560, 200], [574, 150], [548, 104], [570, 50]], 14, 40, 0.3, 4], [[[660, 190], [676, 140], [654, 90], [670, 40]], 14, 36, 0.26, 8], [[[420, 220], [440, 170], [424, 120]], 10, 26, 0.22, 6]]) PV.steamJet(C, q, w0, w1, { op: o, seed: sd });
  return C.svg(); };
