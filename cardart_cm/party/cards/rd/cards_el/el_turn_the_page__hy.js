'use strict';
// Open Book (el-p2, 2026-12-22; built anew by EI, 2026-12-23). The choir of a ruined church by moonlight. He stands at the end of a stone desk and reads: the great grimoire lies open to HIM, its gutter running away from him, its lines and
// signs upside up for his eyes. His far hand carries one great leaf over by its edge toward us -> on the near page he leaves the course before burns down to nothing much; from the far page he lays bare the next one stands up behind the
// leaf, shines through it and lights him; his near hand lies flat on the page's edge.
// Everything on the desk is built in metres and projected. Layers: choir -> him -> desk, book -> far page, what rises there -> leaf -> near page's sign and remnant -> his hands.
const Z = require('../parts_el21'), { E9, PV, M, E4, E6, EL, hy, G, f, smooth, him7, lerp, mix, SOFT, INK, PL } = Z;
const N22 = require('../parts_el23'); // EN, 23 Dec: the new signs of the courses (no runes)
module.exports = (course = 'fire') => Z.softWater15(() => {
  const C = hy.card('el_turn_the_page', { land: [560, 340], course }), pv = E6.PREV[course], cl = M.CC[course][3], c = E6.ruinChoir(C), zg = 1.72, B = Z.book15(C, c, { x0: -0.9, x1: 0.36, zg, w: 0.52, y: 0.72, desk: [-1.08, 0.52, 1.08, 2.42] });
  const lf = B.leaf(1.02, { lift: 0.7 }), K = lf.at(1, 1), wF = [K[0] + 23, K[1] + 12], haF = 188, palm = B.Q(-1, 0.2, 0.96), ph = c.P(1.16, 0, 1.76);
  const m = him7(C, null, [], { torso: 24, head: -4 }, { p: ph, k: c.s(1.76) * 1.8 / 606, mirror: true, course }, { f: { to: [wF[0] + 6, wF[1] + 2], grip: -96, bend: 1, len: 1.2 }, n: { to: [palm[0] + 40, palm[1] - 14], open: true, bend: 1, len: 1.05 } });
  PV.halo(C, [860, 260], 300, 0.4, '#0a0c14'); const dr = () => m.draw({ near: false, far: false }); dr(); E4.onFig(C, dr, () => PV.halo(C, [600, 380], 460, 1, cl), { op: 0.9, edge: [18, -6] }); m.eye();
  B.desk(); B.book(); B.text(1, 7); B.text(-1, 5); const pR = B.Q(1, 0.4, 0.36), pL = B.Q(-1, 0.56, 0.42); B.sign(1, 0.4, 0.36, 0.24, course); B.sign(-1, 0.56, 0.42, 0.24, pv);
  // what is left on the near page of water or slime: a round wet blot, one run of it going down over the page's edge
  const blot = cs => { const e = B.Q(-1, 1, 0.48); N22.pageBlot22(C, (u, v) => B.Q(-1, u, v), [0.5, 0.42], 0.12, 0.24, [[0.66, 0.47], [0.84, 0.482], [1, 0.48]], [[e[0] + 1, e[1] + 14], [e[0], e[1] + 26]], cs === 'water' ? { col: '#3f93bb', dp: '#123c54', md: '#79c0dc', lt: '#f2fcff' } : {}); };
  const up = (cs, p, z, seed) => { M.light(C, cs, [p[0], p[1] - z * 0.3], z * 1.6, 0.6); if (cs === 'water' && z < 100) blot(cs); else if (cs === 'water') E4.springOver(C, [p[0], p[1] - 4], z * 0.42); else if (cs === 'toxin' && z < 100) blot(cs); else if (cs === 'void' && z < 100) E9.flux(C, cs, [[p[0], p[1] + 6], [p[0] - 9, p[1] - 22], [p[0] + 7, p[1] - 48], [p[0] - 2, p[1] - 80]], 15, { seed: 5, w0: 1, end: 0.35, drops: 5, down: 0 }); else if (cs === 'void') E9.night9(C, [[p[0], p[1] + 4], [p[0] - z * 0.12, p[1] - z * 0.35], [p[0] + z * 0.1, p[1] - z * 0.7], [p[0] + z * 0.02, p[1] - z * 1.15]], z * 0.24, { seed, licks: 5, w0: 0.9, end: 0.4 }); else E6.risen(C, cs, p, z, { seed }); };
  // what stands up behind the leaf: water and slime as one low wave out of the page that curls over and breaks to the left; its foot is behind the leaf (EP: was an arch with its foot in the air)
  const wave = cs => { M.light(C, cs, [pR[0], pR[1] - 80], 260, 0.7); Z.clip(C, 'M-20,-20H1140V384H-20Z', () => N22.curlWave23(C, cs, [pR[0] + 4, 396], 262, 176, { dir: -1, seed: 5 })); };
  if (['water', 'toxin'].includes(course)) wave(course); else { const c0 = B.Q(-1, 1, 1), c1 = B.Q(-1, 0, 1), c2 = B.Q(-1, 0, 0), c3 = B.Q(-1, 1, 0); Z.clip(C, PL([[-20, -60], [1140, -60], [1140, 640], [c0[0], 640], c0, c1, c2, c3, [c3[0], 640], [-20, 640]]), () => course === 'void' ? N22.shadowBank23(C, 270, 640, 380, 120, { seed: 5 }) : up(course, pR, 250, 4)); } // EP: his far hand has the leaf by its corner: fingers behind it, thumb in front
  const HF = E6.hand6(C, wF, haF, 0.4, { course, side: 1, fg: { thumb: { d: 0, x: 10, y: 20, seg: [24, 20], b: [0] }, index: { d: -6, seg: [40, 24, 18], b: [6, 6] }, middle: { d: 0, seg: [44, 26, 20], b: [4, 4] }, ring: { d: 5, seg: [40, 24, 18], b: [2, 2] }, little: { d: 12, seg: [30, 18, 14], b: [0, 0] } } }), SF = E6.sleeve6(C, m.el_f, wF, haF, 34 * 0.4, { from: 0.62 });
  E9.graded(C, () => { SF.back(); HF.draw(); SF.front(); }); lf.draw(cl, M.CC[pv][3]); if (course === 'void') N22.overEdge23(C, [[292, 373], [312, 371], [340, 369], [372, 367], [412, 365], [452, 364], [492, 364], [526, 365]], [2, 15, 25, 17, 30, 21, 10, 2]); up(pv, pL, 62, 6);
  E9.graded(C, () => N22.thumbOver23(C, HF, 0.4));
  const wr = [palm[0] + 34, palm[1] - 12], ha = 165, H = E6.hand6(C, wr, ha, 0.46, { course, side: -1, fg: { thumb: { d: -44, b: [16] }, index: { d: -8, b: [4, 4] }, middle: { d: 0, b: [2, 4] }, ring: { d: 7, b: [0, 0] }, little: { d: 16, b: [-2, -2] } } }), S = E6.sleeve6(C, m.el_n, wr, ha, 34 * 0.46, {});
  C.raw(`<ellipse cx="${G(wr[0] - 36)}" cy="${G(wr[1] + 12)}" rx="46" ry="9" fill="#1a0f08" opacity="0.5" ${SOFT}/>`); m.top('n', ['mouth', 'fore', 'sleeve'], true); E9.graded(C, () => { S.back(); H.draw(); S.front(); }); m.top('n', ['sleeve']);
  return C.svg();
});
module.exports.courses = true;
