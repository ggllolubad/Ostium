'use strict';
// Ward Sigil (repair 2026-12-22). A vaulted passage with a barricade thrown up in it, the door at its end stove in: a foe has come over the pile with its axe swung -> with one sweep of his arm he finishes a sign as tall as a man in the
// air before it, drawn in the living course: a gate with its bar -> the axe stops dead on the bar; the hexweaver crouches behind it, unhurt.
// Anchor: the sign's plane across the passage. Layers: passage -> foe behind the pile -> pile -> sign -> axe's head on it -> hexweaver, him (nearest).
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), EL = require('../parts_el'), W = require('../parts_bw'), U = require('../parts_du2'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_ward_sigil', { land: [600, 300], course }), cl = M.CC[course][3], c = E4.barredPassage(C, {});
  const o = [600, 322], s = 452, st = EL.runePts('ward', o, s, { sx: 1.02 }), by = st[1][0][1], z = 2.9, p = c.P(0.0, 0, z), k = c.s(z) * 2.0 / 490; PV.halo(C, [p[0], p[1] - 250 * k], 220, 0.5, '#9cb8dc');
  const all = [...st[0]], id = 'wg' + C.id_(), col = course === 'void' ? '#7a44cc' : M.CC[course][0]; C.def(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity="0.6"/><stop offset="0.6" stop-color="${col}" stop-opacity="0.34"/><stop offset="1" stop-color="${col}" stop-opacity="0.42"/></linearGradient>`); C.raw(`<path d="M${all.map(e => e.map(f).join(',')).join('L')}Z" fill="url(#${id})"/>`); M.light(C, course, o, 320, 0.4);
  const g = [p[0] + 128, by - 84], F = E.stand(C, p, k, { bend: [0, 0, 0, 2, 6], face: 1, head: 6, L: [610, 300], lit: cl, eyes: 'wide', seed: 5, glow: 0.3, shadow: false, far: { sh: [40, -262], el: [96, -196], wr: [(g[0] - p[0]) / k + 8, (g[1] - p[1]) / k + 6], hand: null }, near: { el: [-96, -190], wr: [-110, -110], hand: 'fist' } }); c.front();
  // the sign, across the passage: panes of light between its strokes, then the strokes themselves
  for (const e of [st[0][0], st[0][4]]) M.light(C, course, e, 90, 0.7);
  const seg = st.flatMap(q => q.slice(1).map((e, i) => [q[i], e])); seg.forEach(([a, b], i) => { const ov = 16 / Math.hypot(b[0] - a[0], b[1] - a[1]), q = Array.from({ length: 61 }, (_, j) => (j / 60) * (1 + 2 * ov) - ov).map((t, j) => [a[0] + (b[0] - a[0]) * t + Math.sin(j * 0.13 + i * 2) * 6, a[1] + (b[1] - a[1]) * t + Math.cos(j * 0.11 + i) * 6]); E4.living(C, q, course === 'frost' ? 22 : 17, course, { seed: 4 + i * 5, ks: [0.05, 0.8, 0.34, 0.9, 0.5, 0.05], k: course === 'water' || course === 'toxin' ? 0.4 : 0.85 }); });
  const eye = [g[0] - 128, by - 70]; W.battleAxe(C, [g[0] + 24, g[1] - 2], eye, { sd: -1, W: 74 }); PV.gripFist(C, g, [-1, 0.05], 0.95 * k, { col: '#0c0807', rim: cl, op: 0.8 });
  const hit = [eye[0] - 4, by - 6]; PV.halo(C, hit, 46, 0.8, '#ffffff'); for (let i = 0; i < 9; i++) { const a = (-172 + i * 20) * Math.PI / 180, l = 30 + (i * 37 % 34); C.raw(`<path d="${M.taper([[hit[0] + Math.cos(a) * 46, hit[1] + Math.sin(a) * 14], [hit[0] + Math.cos(a) * (46 + l), hit[1] + Math.sin(a) * (14 + l)]], 5, 0.6)}" fill="#ffffff"/>`); }
  E.eyes(C, F, k);
  U.feetShadow(C, [900, 1010], 596); const h = U.fit(C, 'hexweaver', { torso: 10, head: -2 }, { at: [992, 482], scale: 0.86, mirror: true, hide: ['pin', 'poppet'] }, { n: [908, 480], f: [888, 484], feet: { n: [894, 560], f: [1014, 566] } }); K.lit(C, () => h.draw(), { dx: -5, dy: 3, rim: cl });
  // the barrel she has got down behind: both her arms are on its far side
  E4.cask(C, [896, 596], 216, 84, { lx: -1 });
  // him: the last stroke, down the left post to its foot
  const e = st[0][0], sc = 0.9, hp = [286, 398], wr = [e[0] - 40, e[1] - 34], R = M.mage(C, { torso: 38, head: -18 }, { at: hp, scale: sc, course, legs: { n: { a: [222, 566] }, f: { a: [384, 560] } } }, { n: { to: wr, open: true, spread: 0.4, curl: 0.1, wrist: 8, bend: 1, len: 1.2 }, f: { to: [236, 330], open: true, bend: 1, curl: 0.3 } }); R.shadow(255, 594, 180); R.draw(); R.eye(); R.veins('n');
  return C.svg();
};
module.exports.courses = true;
