'use strict';
// Ward Sigil (repair 2026-12-22; repaired by EI, 2026-12-23). A vaulted passage with a barricade thrown up in it, the door at its end stove in: a foe has come over the pile with its axe swung -> with one sweep of his arm he finishes a sign as tall as a man in the
// air before it, drawn in the living course: a shield with its boss -> the axe stops dead on its upper bar, the foe's other hand flat against the light; the hexweaver crouches behind it, unhurt.
// Anchor: the sign's plane across the passage. Layers: passage -> foe behind the pile -> pile -> sign -> axe's head on it -> hexweaver, him (nearest).
const Z = require('../parts_el15'), { E9, K, PV, M, E4, EL, hy, f, foe7, him7 } = Z, U = require('../parts_du2'), N = require('../parts_el28'); // VC, 23 Dec: the shield's edge is ONE closed line of its course
module.exports = (course = 'fire') => {
  const C = hy.card('el_ward_sigil', { land: [600, 300], course }), cl = M.CC[course][3], c = Z.noTorch15(C, () => E4.barredPassage(C, {}));
  const o = [600, 322], s = 452, st = EL.runePts('ward', o, s, { sx: 1.02 }), by = st[1][0][1], p = c.P(0.02, 0, 2.7), k = 0.84; { const m = [o[0], st[1].reduce((a, e) => a + e[1], 0) / st[1].length]; st[1] = st[1].map(e => [m[0] + (e[0] - m[0]) * 0.62, m[1] + 44 + (e[1] - m[1]) * 0.62]); } PV.halo(C, [p[0], p[1] - 250 * k], 220, 0.5, '#9cb8dc'); void by;
  const all = [...st[0]], id = 'wg' + C.id_(), col = course === 'void' ? '#7a44cc' : M.CC[course][0]; C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity="0.6"/><stop offset="0.6" stop-color="${col}" stop-opacity="0.34"/><stop offset="1" stop-color="${col}" stop-opacity="0.42"/></linearGradient>`); C.raw(`<path d="M${all.map(e => e.map(f).join(',')).join('L')}Z" fill="url(#${id})"/>`); M.light(C, course, o, 320, 0.4);
  const F = foe7(C, null, [], { p, k, bend: [0, 0, 0, 4, 8], face: -1, head: 2, L: [600, 300], lit: cl, eyes: 'wide', seed: 5, glow: 0.3 }), top = st[0][0][1];
  const hit = [st[0][1][0] + 4, p[1] - 392 * k];
  F.axe([44, -272], [116, -210], [84, -300], -84, 104, 58, 1, 66); F.arm([-26, -266], [-92, -214], [-84, -306], 'open'); F.eyes(); { const f0 = c.face; c.rod = () => null; c.face = (q, col, ...a) => col === '#8a5e38' ? null : f0(q, col, ...a); Z.without15(C, /stroke="#1a0e06" stroke-width="2.6"/, () => c.front()); c.face = f0; }
  // the sign, across the passage: panes of light between its strokes, then the strokes themselves
  for (const e of [st[0][0], st[0][4]]) M.light(C, course, e, 90, 0.7);
  { const d = st[1].map((e, i) => (i ? 'L' : 'M') + e.map(f).join(',')).join('') + 'Z', [b0, b1, b2] = M.CC[course], v = course === 'void'; M.light(C, course, o, 90, 0.6); for (const [w, col, op] of [[17, b2, 0.9], [11, v ? '#7a44cc' : b0, 1], [4.4, v ? '#e8d8ff' : b1, 1]]) C.raw(`<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linejoin="round" opacity="${op}"/>`); }
// round it: corners 0 (top left), 0.19 (top right), 0.34, 0.51 (foot), 0.68
  const q5 = st[0].slice(0, 5);
  if (course === 'frost') N.iceRim28(C, q5, 11, { seed: 5 });
  else if (course === 'lightning') N.boltLoop28(C, q5, 5, { seed: 6, step: 13, amp: 0.4, sparks: [[0.03, 46, -24], [0.09, 26, 20], [0.16, 34, 10], [0.3, 40, 24], [0.39, 24, -10], [0.45, 44, 18], [0.56, 30, 0], [0.63, 46, -20], [0.76, 30, 14], [0.9, 38, -12]] });
  else if (course === 'toxin' || course === 'water') N.liquidRim28(C, course, q5, course === 'toxin' ? 8.5 : 8, course === 'toxin' ? [[0.03, 20, 3], [0.07, 52, 4.4], [0.115, 14, 2.6], [0.172, 34, 3.6], [0.385, 40, 3.8], [0.43, 14, 2.8], [0.47, 24, 3.2], [0.51, 46, 5], [0.57, 18, 3], [0.62, 44, 4]] : [[0.05, 16, 2.6], [0.17, 26, 3], [0.4, 26, 3], [0.51, 34, 4], [0.61, 22, 2.8]], { seed: 5 });
  else if (course === 'void') N.smokeRim28(C, q5, 15, { seed: 5, sink: [[0.05, 44], [0.17, 44], [0.42, 50], [0.6, 56]] });
  else N.fireRim28(C, q5, 8.5, { seed: 5 });
  // where the axe's edge has met the bar
  if (course === 'void') require('../parts_el10').clip(C, 'M665,152H748V228H665Z', () => F.axe([44, -272], [116, -210], [84, -300], -84, 104, 58, 1, 66));   // the head only: its edge over the smoke
  F.eyes(); N.flash28(C, course, [hit[0] + (course === 'void' || course === 'lightning' ? 0 : 7), hit[1]], 46, { seed: 5, g: -24, half: true }); // light struck by the axe: its rays fly off outward, the axe's edge stays clear
  U.feetShadow(C, [900, 1010], 596); const h = U.fit(C, 'hexweaver', { torso: 10, head: -2 }, { at: [992, 482], scale: 0.86, mirror: true, hide: ['pin', 'poppet'] }, { n: [908, 480], f: [888, 484], feet: { n: [894, 560], f: [1014, 566] } }); K.lit(C, () => h.draw(), { dx: -5, dy: 3, rim: cl });
  // the barrel she has got down behind: both her arms are on its far side
  Z.E4.cask(C, [896, 596], 216, 84, { lx: -1 });
  // him: the last stroke, down the left post from its top
  const e = st[0][0], wr = [e[0] - 34, e[1] + 40], R = him7(C, null, [], { torso: 24, head: -14 }, { p: [176, 598], k: 0.92, course, legs: { n: -92, f: 92 }, hipY: 266 }, { n: { to: wr, open: true, spread: 0.4, curl: 0.1, wrist: 8, bend: 1, len: 1.25 }, f: { to: [270, 356], grip: 40, bend: 1 } }); R.shadow(176, 602, 180); R.draw(); R.eye(); R.veins('n');
  return C.svg();
};
module.exports.courses = true;
