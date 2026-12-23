'use strict';
// Spark (repair 2026-12-21; repaired by EI, 2026-12-23). A wine cellar, his hand near us: the forefinger has just snapped off the thumb -> one live grain of the course has left its nail in a rising arc, its tail behind it -> it has
// come down on the shoulder of the foe in the vault and gone off there, small and fierce; the foe rears from it, sword hanging in the far fist.
// Anchor: the fingernail and the foe's shoulder. Layers: cellar -> foe -> hit -> arc and grain -> him -> his flicking hand, cuff, sleeve.
const Z = require('../parts_el15'), { E9, PV, M, E, E6, hy, G, smooth, foe7, solid, SOFT } = Z;
const N = require('../parts_el28'); // VC, 23 Dec: slime and water fly as one drop with a tail, frost as shards, shadow as a wisp; each lands as itself
const { take18: T18 } = require('../parts_el18'); // EJ, 23 Dec: below a hit one crooked bolt or none (was a stick man), no loose frost, long burns
module.exports = (course = 'fire') => {
  const C = hy.card('el_spark', { land: [760, 250], course }), cl = M.CC[course][3], c = E.wineCellar(C, {});
  const pf = c.P(0.66, 0, 2.2); PV.halo(C, [pf[0], pf[1] - 260], 300, 0.5, '#8a6a48'); Z.contact(C, pf, 0.9);
  const F = foe7(C, c, [0.66, 2.2], { bend: [-4, 0, 14, 34, 46], dy: [0, 0, 4, 10, 14], face: -1, head: -12, L: [pf[0] - 120, pf[1] - 260], lit: cl, eyes: 'wide', seed: 4, glow: 0.3 }), k = F.k;
  F.sword([58, -262], [112, -190], [118, -112], 58, 140, 10); F.arm([-14, -266], [-84, -190], [-136, -206], 'open');
  const q = F.at(23.4, 0.86); solid(C, F, () => { if (course === 'toxin' || course === 'water') return N.slimeHit25(C, course, [q[0] + 8, q[1] + 8], 46, { seed: 6, F, a: 14, up: 0.5, runs: [[-0.5, 0.5, 0.08], [-0.12, 1.7, 0.12], [0.26, 0.3, 0.06], [0.56, 0.95, 0.09]] }); if (course === 'frost') return N.rimeHit28(C, [q[0] + 8, q[1] + 6], 46, { seed: 6, g: -112, n: 13 }); if (course === 'lightning') return N.zap28(C, [q[0] + 6, q[1] + 4], 52, { seed: 6, w: 0.075, dirs: [[-150, 0.6], [-30, 0.45], [24, 0.8], [82, 1.9], [140, 0.8]] }); T18(C, course, F, q, 50, () => Z.take11(C, course, F, { c: [q[0] + 20, q[1] + 78], r: 44 }, { seed: 4 }, q, 44), { bolt: false }); Z.hit11(C, course, q, 52, { dir: [0.6, 0.6], avoid: F.keep(34), seed: 5 }); }); F.eyes();
  const at = [104, 720], wr = [368, 486], hk = 0.74, ha = 8, R = M.mage(C, { torso: 8, head: -6 }, { at, scale: 1.75, course, legs: null, bag: false }, { n: { to: wr, open: true, bend: 1, len: 1.1 } }), H = require('../parts_el17').flick17(C, wr, hk, course, { a: -ha });
  R.draw({ near: false }); R.eye();
  // the grain's way: up off the nail and down on the shoulder
  const n = H.nail, way = PV.curve([n, [n[0] + 40, n[1] - 74], [(n[0] + q[0]) / 2 - 4, Math.min(n[1], q[1]) - 84], [q[0] - 50, q[1] - 62], q], 60), tr = way.slice(2, 35);
  C.raw(`<path d="${smooth(tr.filter((_, i) => i % 5 === 0), false)}" stroke="${cl}" stroke-width="18" fill="none" opacity="0.3" ${SOFT}/>`); if (course !== 'lightning') PV.arcStreak(C, tr, 1.2, course === 'frost' ? 2.4 : 6, { col: course === 'void' ? '#a274e0' : M.CC[course][1], op: 0.55 });
  if (course === 'toxin' || course === 'water') N.drop28(C, course, way, 0.57, 13, { seed: 4 }); else if (course === 'frost') { N.shards28(C, way.slice(16, 38), 2, 11, { seed: 6, z: 24, n: 18, fan: 10, haze: 0.7 }); const a = way[35], b = way[39], g = Math.atan2(b[1] - a[1], b[0] - a[0]) * 57.3; for (const [i, l, o, y] of [[34, 20, 16, 6], [35, 22, -14, -6], [37, 42, 0, 0]]) { const p = way[i], F = N.needle28([p[0], p[1] + y], g + o, l, l * 0.17); C.raw(`<path d="${N.pl(F[0])}" fill="#a6d0e4" stroke="#3f7ea2" stroke-width="1.7" stroke-linejoin="round"/><path d="${N.pl(F[1])}" fill="#eefaff"/><path d="${N.pl(F[2])}" fill="#6fa8c6" opacity="0.8"/>`); } } else if (course === 'void') N.nightDrift28(C, way.slice(14, 40).filter((_, i) => i % 5 === 0), 15, { seed: 5, w0: 0.1, stars: 16 }); else if (course === 'lightning') N.bolt24(C, way.slice(3, 37).filter((_, i) => i % 6 === 0).reverse(), 6.5, { seed: 6, w0: 0.12, step: 11, forks: [[0.22, 1, 0.2], [0.42, -1, 0.16]] }); else require('../parts_el23').spark23(C, course, way, 0.56, 21, { seed: 6 }); // EP: a burst with a broken trail (was one long body: caterpillar, tadpole)
  M.light(C, course, n, 60, 0.9); const S = E6.sleeve6(C, R.el_n, wr, -ha, 50 * hk, {}); R.top('n', ['mouth', 'fore', 'sleeve'], true); E9.graded(C, () => { S.back(); H.draw(); S.front(); }); R.top('n', ['sleeve']);
  return C.svg();
};
module.exports.courses = true;
