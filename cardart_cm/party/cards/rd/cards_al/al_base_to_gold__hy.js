'use strict';
// Base to Gold, "Crucible" (repair 2026-12-21). A foundry, the furnace mouth roaring behind: he has a white-hot crucible in the jaws of long
// tongs and tips it over the foe's shoulder -> the molten metal comes down heavy, clings, sheets down the wet mantle and breast and hangs in
// beads that burn -> where it meets the water in the cloth a few small arcs jump. The foe buckles under it, hood and eyes clear.
// Drawn with him at the left and turned over at the end: he pours from the right. Layers: foundry -> foe -> metal on it -> pour -> him -> tongs,
// crucible -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_base_to_gold', { land: [560, 200] }), L = [600, 160], lit = '#ffc070', r = PV.rng11(7);
  A.foundry(C, { mouth: [900, 360] });
  const F = { spine: [[742, 616], [738, 520], [752, 430], [740, 348], [714, 304]], k: 0.98, face: -1, head: 14, L, lit, eyes: 'wide', seed: 6, glow: 0.3, near: { el: [660, 506], wr: [600, 560], hand: 'open', sh: [716, 392] }, far: { el: [860, 430], wr: [884, 520], hand: 'open', sh: [786, 372] } }, M = PV.cloakAt(C, F);
  PV.halo(C, [760, 300], 330, 0.6, '#ff9a3a'); PV.cloak(C, F);
  // the metal: a cap over the back shoulder, sheeting down in tongues, thick beaded ends
  const hit = [796, 366], cap = smooth([[722, 372], [744, 360], [776, 362], [806, 364], [834, 380], [858, 406], [872, 440], [862, 462], [846, 440], [828, 432], [818, 452], [798, 466], [784, 436], [766, 424], [752, 442], [734, 420]], true, 0.9);
  A.molten(C, cap, [{ p: [790, 430], L: 140, w: 70, dx: -8 }, { p: [744, 410], L: 84, w: 40, dx: -16 }, { p: [826, 410], L: 92, w: 44, dx: 6 }, { p: [864, 410], L: 132, w: 36, dx: 14 }, { p: [812, 440], L: 56, w: 36 }], { seed: 11 });
  // him and the crucible on its tongs
  const o = { at: [262, 420], scale: 1.0, hide: ['flask'] }, cr = [690, 176], pv0 = [560, 214], ua = [0.96, -0.28], gN = [398, 262], gF = [462, 243], R = A.fig(C, { torso: 14, head: -4, apron: -10, thigh_n: 12, thigh_f: -24, shin_f: 12 }, o, { n: gN, f: gF });
   for (const q of ['foot_n', 'foot_f']) { const e = R.J(q); C.raw(`<ellipse cx="${f(e[0] + 10)}" cy="${f(Math.min(604, e[1] + 14))}" rx="54" ry="9" fill="#000" opacity="0.55" filter="url(#soft)"/>`); }
  K.lit(C, () => R.draw());
  const IR = { col: '#4a4642', dark: '#141110', lite: '#b8a890', lx: 1, bounce: '#ff9a40' }, T = (x, y, a) => [cr[0] + x * Math.cos(a) - y * Math.sin(a), cr[1] + x * Math.sin(a) + y * Math.cos(a)], tip = 1.12;   // tip: how far the crucible is turned over
  A.tube(C, [[352, 268], gN, gF, pv0, [610, 184], [650, 134], [700, 122]], 13, 10, Object.assign({ w: 3 }, IR));
  // the pour, drawn before the crucible's lip
  const lip = T(36, -66, tip); A.moltenPour(C, [lip, [lip[0] + 26, lip[1] + 10], [lip[0] + 40, lip[1] + 40], [lip[0] + 44, lip[1] + 90], [hit[0], hit[1] + 6]], 62, 17); for (const [dx, dy, z] of [[-46, -14, 7], [-26, -34, 5], [34, -26, 6], [56, -8, 5], [-62, 10, 4], [18, -48, 3.6]]) { C.raw(`<path d="M${hit[0] + dx * 0.3},${hit[1]}Q${hit[0] + dx * 0.6},${hit[1] + dy * 1.4} ${hit[0] + dx},${hit[1] + dy}" stroke="#ff9a30" stroke-width="${z * 0.9}" fill="none" stroke-linecap="round"/><circle cx="${hit[0] + dx}" cy="${hit[1] + dy}" r="${z}" fill="#ffd880" stroke="#b8501a" stroke-width="2"/>`); }
  PV.halo(C, cr, 170, 0.7, '#ffb04a');
  C.g(`translate(${cr[0]},${cr[1]}) rotate(${f(tip * 180 / Math.PI)})`, C2 => { const v = A.lathe(C2, [0, 62], [[0, 36], [10, 44], [60, 56], [104, 62], [120, 60], [128, 66]], { e: 0.3, col: '#8a5a44', dark: '#2a1008', lite: '#ffb070', lx: 1, bounce: '#ff8a30', top: 'open', inside: '#ffd070', w: 4 }); C2.raw(`<ellipse cx="0" cy="-66" rx="52" ry="13" fill="#fff2c0"/><path d="M-50,-66q50,18 100,0" stroke="#ff9a30" stroke-width="4" fill="none"/>`); A.seam(C2, v, 96, { nr: 0 }); C2.raw(`<path d="M-44,34q44,20 88,0M-52,-16q52,22 104,0" stroke="#ffb868" stroke-width="3" fill="none" opacity="0.45"/><path d="M-20,-34l10,22l-6,20M22,8l8,20" stroke="#ff9a40" stroke-width="3" fill="none" opacity="0.8"/>`); });
  A.tube(C, [[352, 280], [gN[0] + 4, gN[1] + 10], [gF[0] + 4, gF[1] + 8], pv0, [600, 236], [640, 250], [690, 246]], 13, 11, Object.assign({ w: 3 }, IR)); PV.rivet ? C.raw(`<circle cx="${pv0[0]}" cy="${pv0[1] + 3}" r="10" fill="#6a625a" stroke="${INK}" stroke-width="3"/><circle cx="${pv0[0] - 3}" cy="${pv0[1]}" r="3" fill="#ffe0b0"/>`) : 0;
  R.top(['hand_f', 'hand_n']);
  // arcs where it meets the wet cloth: few, short, sharp
  const bolt = (a, b, s, w) => { const q = [a], n = 6; for (let i = 1; i < n; i++) { const t = i / n; q.push([a[0] + (b[0] - a[0]) * t + (r() - 0.5) * s, a[1] + (b[1] - a[1]) * t + (r() - 0.5) * s]); } q.push(b); const d = 'M' + q.map(p => p.map(f).join(',')).join('L'); C.raw(`<path d="${d}" stroke="#6a8aff" stroke-width="${w * 4}" fill="none" opacity="0.45" filter="url(#soft)"/><path d="${d}" stroke="#c4d6ff" stroke-width="${w}" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="#ffffff" stroke-width="${w * 0.45}" fill="none"/>`); return q; };
  for (const [a, b, c] of [[[738, 418], [690, 478], [712, 500]], [[868, 452], [884, 508], [858, 520]], [[756, 470], [724, 540], [752, 552]], [[838, 470], [822, 548], [846, 566]]]) { const q = bolt(a, b, 16, 2.8); bolt(q[3], c, 10, 1.7); PV.halo(C, a, 16, 0.8, '#dfe8ff'); C.raw(`<circle cx="${b[0]}" cy="${b[1]}" r="3" fill="#eaf0ff"/>`); }
  for (let i = 0; i < 16; i++) { const a = -Math.PI * r(), k = 40 + r() * 90; PV.fleck(C, [hit[0] + Math.cos(a) * k, hit[1] - 10 + Math.sin(a) * k * 0.8], 2 + r() * 2.6, [Math.cos(a), Math.sin(a)]); }
  PV.flipCard(C); return C.svg();
};
