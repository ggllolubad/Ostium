'use strict';
// Starlight (or_starlit_ward; OR, 2026-12-23). A hut high in the mountains, the hearth cold. The bulwark sits spent on a stool -> she has stood a tall pole on the boards at her own side, bent over at its top like a crook -> from it hangs a great many-pointed glass star -> its light comes down on him like clear water and pools round him; he lifts his visor to it.
// Anchor: the star on its ring. Layers: hut -> pool, fall of light -> stool -> bulwark -> star, crook -> her far arm -> her -> pole -> near fist.
const { K, A, PV, HX, N, Q, W, hy, INK, clip } = require('../parts_orr');
module.exports = () => {
  const C = hy.card('or_starlit_ward', { land: [420, 250] }), s = [486, 128], lit = '#dce8ff', R0 = 60; N.alpineHut(C);
  for (const [rx, ry, o] of [[270, 36, 0.3], [200, 26, 0.45], [120, 15, 0.6]]) C.raw(`<ellipse cx="410" cy="586" rx="${rx}" ry="${ry}" fill="#cfe0ff" opacity="${o}" filter="url(#soft)"/>`);
  N.starFall(C, [s[0], s[1] + 34], 50, [200, 610], 586, { op: 0.8, n: 260 });
  const k = 0.84, hip = [360, 462]; HX.stool(C, [hip[0] - 2, hip[1] + 34], 58, { h: 92, ry: 15 });
  const B = W.him(C, { torso: -4, head: -20 }, { at: hip, scale: k, feet: { n: [hip[0] + 142, 556], f: [hip[0] + 176, 548] }, lit: { dx: -3, dy: 8, rim: '#ffffff', solid: 1 } }, { n: { to: [hip[0] + 92, hip[1] - 52], open: true, spread: 0.1, curl: 0.15, wrist: 24 }, f: { to: [hip[0] + 128, hip[1] - 58], open: true, spread: 0.1, curl: 0.15, wrist: 24 } }); B.shadow(590); B.draw();
  N.starFall(C, [s[0], s[1] + 40], 44, [280, 560], 580, { op: 0.13, n: 160, seed: 7 }); N.starLantern(C, s, R0);
  const ft = [690, 604], WD = { col: '#7a5a3c', dark: '#1c110a', lite: '#e4d8d0', w: 5, lx: -1 }, R = Q.seer(C, { at: [872, 540], scale: 1.28, mirror: true, torso: 2, head: -6, lit: { dx: 6, dy: 4, rim: lit } }, { n: { to: [684, 356], hand: 'fist', abs: 184, dir: [0, 1] }, f: { to: [687, 452], hand: 'fist', abs: 178, dir: [0, 1] } });
  const pole = () => { A.tube(C, [ft, [688, 440], [684, 280], [677, 160], [654, 82], [602, 34], [538, 20], [494, 26], [486, 46]], 20, 11, WD); C.raw(`<circle cx="486" cy="56" r="9" fill="none" stroke="${INK}" stroke-width="9"/><circle cx="486" cy="56" r="9" fill="none" stroke="#e0b860" stroke-width="4.4"/>`); };
  C.raw(`<path d="M486,64V${s[1] - R0 * 0.7}" stroke="${INK}" stroke-width="7"/><path d="M486,64V${s[1] - R0 * 0.7}" stroke="#e0b860" stroke-width="3"/>`);
  R.draw({ mid: () => { pole(); clip(C, 'M630,400H776V530H630Z', () => R.arm('f')); } });
  return C.svg();
};
