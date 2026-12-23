'use strict';
// Soot (repair 2026-12-21; repaired by EI, 2026-12-23). Before a great cold hearth: he has scooped a palmful of soot out of it and blows it hard off his flat hand -> it goes up in a thick black cloud into the face of the foe bending over
// him -> inside the black the course kindles; the foe screws its eyes shut and throws up its hands.
// Anchor: his lips, his palm, the foe's face on one rising line. Layers: hearth -> foe -> cloud -> what kindles in it -> him -> breath -> hand with soot.
const F7 = require('../parts_el16'), Z = require('../parts_el21'), { E9, PV, M, E, E6, hy, G, f, smooth, foe7, lerp, SOFT } = Z;
const N22 = require('../parts_el22');
module.exports = (course = 'fire') => {
  const C = hy.card('el_soot', { land: [620, 270], course }), cl = M.CC[course][3]; E.greatHearth(C, {}); const r = PV.rng11(8);
  const o = { p: [940, 880], k: 1.72, hd: 0.6, shadow: false, bend: [40, 20, -6, -34, -62], dy: [0, 0, 0, 10, 24], face: -1, head: 2, L: [600, 262], lit: cl, eyes: 'slit', seed: 5, glow: 0.34, rimW: 4, far: { sh: [20, -262], el: [74, -222], wr: [66, -314], hand: 'open', flip: true } }, F0 = foe7(Z.blank15(C), null, [], o);
  const face = F0.H(40, -62), ctr = [face[0] - 178, face[1] + 14], wr = [330, 446], ha = -10, hk = 0.8, H = E.handCup(C, wr, ha, hk, { course }), pm = H.P(74, -40);
  // the soot: a thin start at the palm, a great rolling black mass against the face; the hood is drawn over it and stays whole
  const way = [pm, [pm[0] + 54, pm[1] - 40], [ctr[0] - 60, ctr[1] + 34], ctr, [ctr[0] + 74, ctr[1] - 40]]; PV.halo(C, ctr, 300, 0.5, '#c8b898'); const g = [ctr[0] + 4, ctr[1] + 4];
  // the big cloud: no pale line round it, its edge breaks up into dust
  N22.swap21(C, v => v.includes('<g fill="#5e5248">') ? v.replace('fill="#5e5248"', 'fill="#16110e" opacity="0.5" filter="url(#soft)"').replace('<g fill="#0d0a09">', '<g fill="#0d0a09" opacity="0.8" filter="url(#soft)">') : v, () => E.sootCloud(C, way, 16, 150, { seed: 7, g, glow: cl })); { let d = ''; for (let i = 0; i < 520; i++) { const t = r() * 6.2832, l = 104 + (r() + r()) * 52, z = 0.8 + r() * r() * 4.6; d += `M${f(ctr[0] + Math.cos(t) * l - z)},${f(ctr[1] - 6 + Math.sin(t) * l * 0.86)}a${f(z)},${f(z * 0.8)} 0 1 0 ${f(2 * z)},0a${f(z)},${f(z * 0.8)} 0 1 0 ${f(-2 * z)},0Z`; } C.raw(`<path d="${d}" fill="#0d0a09" opacity="0.8"/>`); }
  if (course !== 'frost') (course === 'toxin' ? E6.hit6 : M.hit)(C, course, [ctr[0] - 4, ctr[1] + 6], course === 'toxin' ? 70 : 96, { dir: [1, -0.4], avoid: F0.eyesAt.map(e => [...e, 60]) }); E.sootCloud(C, way, 16, 150, { seed: 7, g, glow: cl, part: 'front' });
  if (course === 'frost') rimed(C, ctr, pm);
  const F = foe7(C, null, [], o);
  if (course === 'frost') settles(C, F); F.arm([-26, -262], [-54, -170], [-84, -246], 'open');
  { const d = 'M817,442L818,430L830,424L852,416L870,500L822,500Z'; C.raw(`<path d="${d}" fill="${F.col}" stroke="${F.col}" stroke-width="3"/>`); }   // the front corner of its cape would stick out behind the hand as a stray zigzag
  F.eyes();
  const R = M.mage(C, { torso: 4, head: -14 }, { at: [96, 700], scale: 1.5, course, legs: null, bag: false }, { n: { to: wr, open: true, bend: 1, len: 1 } }); R.draw({ near: false }); R.eye();
  { const m = R.H([361, 271]); C.raw(`<ellipse cx="${G(m[0])}" cy="${G(m[1])}" rx="4.6" ry="6" fill="#1c0e0a" stroke="#5a3a2c" stroke-width="2"/>`); N22.puff22(C, [m[0] + 4, m[1]], [pm[0] + 30, pm[1] - 16], { w: 24 }); }
  const S = E6.sleeve6(C, R.el_n, wr, ha, 32 * hk, {}); R.top('n', ['mouth', 'fore', 'sleeve'], true);
  E9.graded(C, () => { S.back(); H.draw('far'); }); { const q = [[-46, 18], [-34, -4], [-12, -22], [8, -26], [30, -14], [46, 6], [54, 20], [10, 26]].map(p => H.P(74 + p[0], -16 + p[1])); C.raw(`<path d="${smooth(q, true, 0.8)}" fill="#0d0a09" stroke="#000" stroke-width="3"/><path d="${smooth(q.slice(1, 5), false)}" stroke="#7a6e64" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.8"/>`); for (let i = 0; i < 70; i++) { const p = H.P(74 + (r() - 0.5) * 80, -16 + (r() - 0.7) * 40); C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(1 + r() * 2.4)}" fill="${r() < 0.3 ? '#5a5048' : '#070505'}"/>`); } }
  E9.graded(C, () => { H.draw('near'); S.front(); }); R.top('n', ['sleeve']);
  return C.svg();
};
// frost in the soot: fine white dust all through the black, small needles flying along with it toward the face; no block stands in it
function rimed(C, c, pm) { const r = PV.rng11(12), a0 = Math.atan2(c[1] - pm[1], c[0] - pm[0]); for (const [x, y, R] of [[-30, 10, 120], [60, -30, 90]]) PV.halo(C, [c[0] + x, c[1] + y], R, 0.4, '#d4ecf8'); let d = ''; for (let i = 0; i < 420; i++) { const t = r() * 6.2832, l = Math.sqrt(r()) * 150, p = [c[0] - 14 + Math.cos(t) * l, c[1] + Math.sin(t) * l * 0.8], z = 0.7 + r() * r() * 2.6; d += `M${G(p[0] - z)},${G(p[1])}l${G(z)},${G(-z)}l${G(z)},${G(z)}l${G(-z)},${G(z)}Z`; } C.raw(`<path d="${d}" fill="#f4fbff" opacity="0.92"/>`); for (let i = 0; i < 26; i++) { const t = r(), p = [pm[0] + 30 + (c[0] + 70 - pm[0]) * t, pm[1] - 26 + (c[1] - pm[1]) * t + (r() - 0.5) * (40 + 150 * t)], l = 12 + r() * r() * 34; M.splinter(C, p, a0 * 57.3 + (r() - 0.5) * 40, l, l * 0.24, { seed: i }); } }
// where it has settled: a rime along the hood's front edge and over the back of its hand
function settles(C, F) { const H = q => q.map(p => F.H(...p)); F7.hoar16(C, H([[-6, -150], [28, -142], [52, -112], [66, -70], [62, -26]]), 26, H([[-46, 28], [-66, -18], [-74, -66], [-74, -112], [-66, -152], [-46, -178], [-22, -170], [10, -152], [42, -130], [62, -98], [69, -54], [60, -8], [38, 26], [0, 38]]), { seed: 5 }); }
// his breath: a narrow cone of pale air out of pursed lips, widening over the palm
function breath(C, m, p) { const d = [p[0] - m[0], p[1] - m[1]], l = Math.hypot(...d), u = [d[0] / l, d[1] / l], n = [-u[1], u[0]], P = (t, y) => [m[0] + d[0] * t + n[0] * y, m[1] + d[1] * t + n[1] * y]; C.raw(`<ellipse cx="${G(m[0])}" cy="${G(m[1])}" rx="4.6" ry="6" fill="#1c0e0a" stroke="#5a3a2c" stroke-width="2"/><path d="M${P(0.02, -3).map(G)}L${P(1, -20).map(G)}L${P(1, 20).map(G)}L${P(0.02, 3).map(G)}Z" fill="#efe6d4" opacity="0.28" ${SOFT}/>`); for (const [y, a, b] of [[-15, 0.12, 0.96], [-5, 0.05, 1.05], [6, 0.08, 0.98], [16, 0.2, 0.9]]) C.raw(`<path d="${M.taper(PV.curve([P(a, y * a * 0.8), P((a + b) / 2, y * 0.6 + 2), P(b, y)], 16), 1, 3)}" fill="#f2eadb" opacity="0.7"/>`); }
module.exports.courses = true;
