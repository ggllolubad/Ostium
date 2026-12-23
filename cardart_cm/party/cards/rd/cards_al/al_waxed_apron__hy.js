'use strict';
// Waxed Apron (AA, 2026-12-23). A dyer's yard, wet cloths hung over their poles. The foe at the right has just thrown a whole pail of boiling tar -> it strikes the broad waxed apron and cannot hold there: it runs off the yellow wax in fat
// black beads -> he lifts his hands clear of it and looks down at it, dry and unhurt. Layers: yard, cloths -> foe, pail -> him (apron and tar on his chest, under his arms) -> tar in the air.
const K = require('../r2kit'), A = require('../parts_al'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), A5 = require('../parts_al5'), PV = require('../parts_pv'), E3 = require('../parts_el3'), Z = require('../parts_al6'), AR = require('../parts_alr'), Y = require('../parts_fxf'), { hy, f, smooth, INK } = K;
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
    const ap = [[306, 214], [352, 208], [400, 222], [416, 268], [420, 330], [438, 366], [458, 440], [474, 536], [458, 556], [434, 547], [410, 564], [384, 570], [360, 555], [334, 564], [306, 572], [284, 556], [258, 560], [252, 536], [256, 450], [266, 372], [278, 330], [282, 262]], d = smooth(ap, true, 0.62), id = 'wa' + C.id_(); C.def(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
    Z.line(X, [[312, 216], [318, 190], [336, 178]], 15, INK); Z.line(X, [[312, 216], [318, 190], [336, 178]], 9, '#a87c34'); Z.line(X, [[394, 220], [388, 196], [378, 184]], 15, INK); Z.line(X, [[394, 220], [388, 196], [378, 184]], 9, '#c89a48');
    X.raw(`<path d="${d}" fill="${Z.lin(C, [260, 0], [470, 0], [[0, '#7c5820'], [0.4, '#c8983c'], [0.72, '#ecc870'], [1, '#a47830']])}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><g clip-path="url(#${id})">`);
    // the skirt falls in soft folds from the waist, wider toward the hem, each ending in a wave of it; the tape shows only at his side
    for (const [q, w0, w1, o] of [[[[300, 344], [286, 430], [284, 560]], 6, 26, 0.55], [[[350, 350], [352, 450], [360, 560]], 5, 28, 0.5], [[[404, 346], [424, 440], [434, 552]], 5, 24, 0.5]]) C.raw(`<path d="${A.ribD(q, [w0 * 0.5, (w0 + w1) * 0.28, w1 * 0.6], 30, 0.05, 3)}" fill="#4a2e0c" opacity="${o}" ${Z.blur(C, 4)}/>`);
    for (const [q, w0, w1, o] of [[[[322, 350], [314, 450], [308, 566]], 4, 22, 0.6], [[[378, 350], [388, 450], [386, 566]], 4, 24, 0.7], [[[426, 368], [446, 450], [456, 548]], 3, 16, 0.6]]) C.raw(`<path d="${A.ribD(q, [w0 * 0.5, (w0 + w1) * 0.24, w1 * 0.5], 30, 0.05, 3)}" fill="#fff2bc" opacity="${o}" ${Z.blur(C, 4)}/>`);
    for (const q of [[[298, 352], [288, 410], [284, 470]], [[352, 372], [352, 440], [358, 520]], [[402, 352], [416, 410], [428, 500]], [[284, 340], [306, 346], [330, 345]], [[424, 344], [404, 350], [386, 349]]]) Z.line(X, q, 2.6, '#3c240a', 0.75);
    Z.line(X, [[300, 232], [296, 280], [300, 330]], 8, '#fff0b8', 0.5, Z.blur(C, 3)); Z.line(X, [[270, 340], [284, 338], [298, 343]], 9, '#5a3c14'); Z.line(X, [[270, 338], [284, 336], [298, 341]], 5, '#a87c34');
    // tar on it: one broad splash where it struck, then beads and short fat runs with clean wax all round them
    const bead = (x, y, z, t = 0) => { if (t) Z.line(X, [[x + 1, y - t], [x, y]], z * 0.34, '#3a2208', 0.55, Z.blur(C, 1)); X.raw(`<path d="${smooth([[x - z * 0.4, y - z * 1.15], [x + z * 0.4, y - z * 1.15], [x + z * 0.96, y - z * 0.1], [x + z * 0.7, y + z * 0.85], [x, y + z * 1.08], [x - z * 0.7, y + z * 0.85], [x - z * 0.96, y - z * 0.1]], true, 0.95)}" fill="#15100e" stroke="#000" stroke-width="2.4"/><ellipse cx="${x - z * 0.34}" cy="${y - z * 0.3}" rx="${z * 0.2}" ry="${z * 0.36}" fill="#ffe8c0" opacity="0.95"/><path d="M${x + z * 0.1},${y + z * 0.8}Q${x + z * 0.68},${y + z * 0.6} ${x + z * 0.7},${y}" stroke="#c89048" stroke-width="2" fill="none" opacity="0.8"/><path d="M${x - z * 0.7},${y + z * 1.3}Q${x},${y + z * 1.6} ${x + z * 0.8},${y + z * 1.2}" stroke="#5a3a10" stroke-width="${z * 0.3}" fill="none" opacity="0.35"/>`); };
    for (const [x, y, z, t] of [[306, 392, 12, 70], [350, 470, 16, 40], [322, 522, 11, 90], [306, 470, 7, 40], [378, 420, 8, 50], [430, 462, 15, 70], [384, 520, 17, 60], [444, 530, 10, 60], [414, 512, 6, 0], [352, 528, 6, 0], [290, 520, 8, 60], [452, 430, 6, 0], [340, 430, 5, 0]]) bead(x, y, z, t);
    X.raw('</g>'); };
  const R = Z.al(C, { torso: -6, head: 40, thigh_f: -18, shin_f: 12, thigh_n: 10, shin_n: 6 }, { foot: [336, 606], scale: 0.92, lit: { dx: -5, dy: 4, rim: lit } }, { chest, f: { to: [500, 118], hand: 'open', front: true, turn: -18 }, n: { to: [262, 402], hand: 'fist', grip: -80 } });
  R.put();
  // tar over the gap: thick, black, torn into ropes and gobs, its front breaking on the wax
  // one glossy sheet from the pail's whole mouth, thinning as it flies, its lower edge torn into ropes and drops, windows torn in it -> where it strikes, a flat ragged splash on the wax, already running off
  Y.flatSplash(C, [350, 280], 54, 44, { seed: 9, spikes: [[200, 0.42, 9], [232, 0.2, 14], [258, 0.5, 8], [160, 0.24, 13], [138, 0.46, 9], [322, 0.22, 13], [20, 0.18, 14]], runs: [[312, 308, 52, 6], [344, 318, 116, 7.5], [372, 316, 34, 5], [394, 302, 76, 6]] });
  Y.tarSheet(C, [[742, 262], [690, 240], [628, 222], [560, 214], [492, 222], [428, 244], [356, 280]], [60, 53, 43, 34, 27, 24, 34], { seed: 5, ropes: [[0.12, 78, 8, 10], [0.27, 46, 6, 14], [0.42, 84, 7.5, 20], [0.57, 40, 5, 16], [0.7, 62, 6, 18], [0.83, 34, 4.4, 10]], holes: [[0.36, 0.34, 22, 6], [0.52, -0.12, 26, 5], [0.66, 0.36, 16, 4.6], [0.79, 0.0, 15, 3.6]], drops: [[664, 392, 6], [566, 366, 7], [560, 392, 4], [508, 318, 5], [470, 332, 6], [476, 356, 3.6], [440, 306, 4.4], [604, 330, 4], [628, 156, 4, 200], [540, 160, 5, 195], [476, 180, 4, 190]] });
  { const id = 'wsp' + C.id_(); C.def(`<radialGradient id="${id}"><stop offset="0" stop-color="#17110e"/><stop offset="0.62" stop-color="#17110e"/><stop offset="1" stop-color="#17110e" stop-opacity="0"/></radialGradient>`); C.raw(`<ellipse cx="352" cy="281" rx="64" ry="44" fill="url(#${id})"/>`); }   // the sheet goes flat where it strikes
  // deep in the pail it is dark: the stream's root is lost there
  { const id = 'wp' + C.id_(); C.def(`<clipPath id="${id}"><ellipse cx="${m[0]}" cy="${m[1]}" rx="${64 * 0.52 - 3}" ry="61" transform="rotate(${pa} ${m[0]} ${m[1]})"/></clipPath>`); C.raw(`<g clip-path="url(#${id})"><rect x="${m[0] - 14}" y="180" width="70" height="170" fill="${Z.lin(C, [m[0] - 14, 0], [m[0] + 14, 0], [[0, '#0a0503', 0], [0.75, '#0a0503', 1], [1, '#0a0503', 1]])}"/></g>`); }
  for (const [q, w0, w1, o, sd] of [[[[560, 200], [574, 150], [548, 104], [570, 50]], 14, 40, 0.3, 4], [[[660, 190], [676, 140], [654, 90], [670, 40]], 14, 36, 0.26, 8], [[[420, 220], [440, 170], [424, 120]], 10, 26, 0.22, 6]]) PV.steamJet(C, q, w0, w1, { op: o, seed: sd });
  return C.svg(); };
