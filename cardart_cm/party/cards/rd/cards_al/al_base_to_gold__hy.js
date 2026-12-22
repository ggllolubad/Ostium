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
  // the metal: it lands thick on the shoulder and lies there, following it, then gets away in four runs of unlike length down the folds
  const hit = [M.at(26.4, -0.6)[0], M.at(26.4, -0.6)[1]], E = q => q.map(([i, o]) => M.at(i, o)), lp = [724.8, 173.8], mass = smooth(E([[27.6, -0.36], [27.2, -0.72], [25.8, -1.02], [22.6, -1.1], [18.6, -1.05], [16, -0.98], [15.2, -0.84], [16.6, -0.72], [15.6, -0.58], [14.4, -0.44], [16.4, -0.3], [18.8, -0.2], [18, -0.04], [19.4, 0.12], [21.6, 0.2], [21, 0.36], [23, 0.52], [24.8, 0.4], [25.8, 0.1], [26.8, -0.12]]), true, 0.9), run = (q, W, sd) => A.ribD(E(q), W, 40, 0.18, sd);
  const PT = [mass, run([[18, -0.7], [13, -0.68], [8, -0.6], [5.4, -0.6]], [38, 20, 9, 7, 10], 5), run([[18, -0.42], [14.6, -0.4], [13, -0.4]], [22, 9, 11], 3), run([[20, -0.1], [17.4, -0.1], [16, -0.1]], [26, 11, 12], 8), run([[21, 0.12], [15, 0.14], [11.4, 0.1]], [16, 5, 6.5], 4)];
  A.clipTo(C, M.outline, () => C.raw(`<g transform="translate(-5,13)" fill="#000" stroke="#000" stroke-width="16" opacity="0.7" filter="url(#soft)">${PT.map(d => `<path d="${d}"/>`).join('')}</g>`));
  // him and the crucible on its tongs
  const o = { at: [262, 420], scale: 1.0, hide: ['flask'] }, cr = [690, 176], pv0 = [560, 214], ua = [0.96, -0.28], gN = [398, 262], gF = [462, 243], R = A.fig(C, { torso: 14, head: -4, apron: -10, thigh_n: 12, thigh_f: -24, shin_f: 12 }, o, { n: gN, f: gF });
   for (const q of ['foot_n', 'foot_f']) { const e = R.J(q); C.raw(`<ellipse cx="${f(e[0] + 10)}" cy="${f(Math.min(604, e[1] + 14))}" rx="54" ry="9" fill="#000" opacity="0.55" filter="url(#soft)"/>`); }
  K.lit(C, () => R.draw());
  const IR = { col: '#4a4642', dark: '#141110', lite: '#b8a890', lx: 1, bounce: '#ff9a40' }, T = (x, y, a) => [cr[0] + x * Math.cos(a) - y * Math.sin(a), cr[1] + x * Math.sin(a) + y * Math.cos(a)], tip = 1.12;   // tip: how far the crucible is turned over
  A.tube(C, [[352, 268], gN, gF, pv0, [610, 184], [650, 134], [700, 122]], 13, 10, Object.assign({ w: 3 }, IR));
  // the pour, drawn before the crucible's lip
  const lip = T(36, -66, tip); A.hotSkin(C, [...PT, A.ribD([lip, [lip[0] + 24, lip[1] + 8], [lip[0] + 38, lip[1] + 36], [(lip[0] + 40 + hit[0]) / 2, (lip[1] + 40 + hit[1]) / 2], [hit[0], hit[1] + 6]], [27, 26, 20, 18, 22, 38, 62], 40, 0.06, 4)], { r: [3, 7, 14] }); for (const [dx, dy, z] of [[-40, -16, 5], [-24, -34, 4], [30, -26, 5], [48, -6, 4], [12, -44, 3]]) PV.fleck(C, [hit[0] + dx, hit[1] + dy], z, [dx, dy], 3);
  PV.halo(C, cr, 170, 0.7, '#ffb04a');
  C.g(`translate(${cr[0]},${cr[1]}) rotate(${f(tip * 180 / Math.PI)})`, C2 => { const v = A.lathe(C2, [0, 62], [[0, 36], [10, 44], [60, 56], [104, 62], [120, 60], [128, 66]], { e: 0.3, col: '#8a5a44', dark: '#2a1008', lite: '#ffb070', lx: 1, bounce: '#ff8a30', top: 'open', inside: '#ffd070', w: 4 }); C2.raw(`<ellipse cx="0" cy="-66" rx="52" ry="13" fill="#fff2c0"/><path d="M-50,-66q50,18 100,0" stroke="#ff9a30" stroke-width="4" fill="none"/>`); A.seam(C2, v, 96, { nr: 0 }); C2.raw(`<path d="M-44,34q44,20 88,0M-52,-16q52,22 104,0" stroke="#ffb868" stroke-width="3" fill="none" opacity="0.45"/><path d="M-20,-34l10,22l-6,20M22,8l8,20" stroke="#ff9a40" stroke-width="3" fill="none" opacity="0.8"/>`); });
  A.tube(C, [[352, 280], [gN[0] + 4, gN[1] + 10], [gF[0] + 4, gF[1] + 8], pv0, [600, 236], [640, 250], [690, 246]], 13, 11, Object.assign({ w: 3 }, IR)); PV.rivet ? C.raw(`<circle cx="${pv0[0]}" cy="${pv0[1] + 3}" r="10" fill="#6a625a" stroke="${INK}" stroke-width="3"/><circle cx="${pv0[0] - 3}" cy="${pv0[1]}" r="3" fill="#ffe0b0"/>`) : 0;
  R.top(['hand_f', 'hand_n']);
  // arcs where it meets the wet cloth: few, short, sharp
  const bolt = (a, b, s, w) => { const q = [a], n = 6; for (let i = 1; i < n; i++) { const t = i / n; q.push([a[0] + (b[0] - a[0]) * t + (r() - 0.5) * s, a[1] + (b[1] - a[1]) * t + (r() - 0.5) * s]); } q.push(b); const d = 'M' + q.map(p => p.map(f).join(',')).join('L'); C.raw(`<path d="${d}" stroke="#6a8aff" stroke-width="${w * 4}" fill="none" opacity="0.45" filter="url(#soft)"/><path d="${d}" stroke="#c4d6ff" stroke-width="${w}" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="#ffffff" stroke-width="${w * 0.45}" fill="none"/>`); return q; };
  for (const [a, b, c, w] of [[M.at(21.4, 0.34), [628, 540], [668, 578], 5.4], [M.at(8, -0.6), [716, 604], [770, 596], 6], [M.at(16, -1.0), [872, 520], [900, 470], 5], [M.at(23, 0.46), [676, 452], [644, 474], 4.4]]) { const q = bolt(a, b, 34, w); bolt(q[3], c, 18, w * 0.55); bolt(q[2], [q[2][0] + (c[0] > b[0] ? -34 : 34), q[2][1] + 26], 12, w * 0.4); PV.halo(C, a, 30, 0.9, '#dfe8ff'); PV.halo(C, b, 34, 0.8, '#7a9aff'); C.raw(`<circle cx="${f(b[0])}" cy="${f(b[1])}" r="4.6" fill="#f4f8ff"/>`); }
  for (let i = 0; i < 16; i++) { const a = -Math.PI * r(), k = 40 + r() * 90; PV.fleck(C, [hit[0] + Math.cos(a) * k, hit[1] - 10 + Math.sin(a) * k * 0.8], 2 + r() * 2.6, [Math.cos(a), Math.sin(a)]); }
  PV.flipCard(C); return C.svg();
};
