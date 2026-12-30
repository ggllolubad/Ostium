'use strict';
// Tinderbox (repair 2026-12-22; repaired by EI, 2026-12-23). Night, a storm over the moor: he has crept in under a great leaning rock and knelt with his back to the rain's side of it -> on a flat stone before him stands an open
// tinderbox, a course new-born in the tinder -> he holds both hands round it against the wind, the far one cupped behind it, the near one before it; it is the only light, and it lights his face from below.
// Anchor: the box's mouth. Layers: sky, moor, thorn -> rock -> floor -> him -> far cuff, far hand -> stone, box -> what burns in it -> near hand -> rain.
const N = require('../parts_el24'), Z = require('../parts_el15'),   // EV1: water and slime fill the box and run over its rim; thin lightning
  { E9, PV, M, E, E4, E6, hy, f, smooth } = Z;
const N9 = require('../parts_el29'); // VD, 23 Dec: effects by course
module.exports = (course = 'fire') => {
  const C = hy.card('el_tinderbox', { land: [560, 430], course }), cl = M.CC[course][3], S = E4.rockShelter(C, {}), p = [556, 440];
  M.light(C, course, [p[0], p[1] - 40], 420, course === 'void' ? 0.9 : 0.6);
  const wf = [p[0] + 6, p[1] - 74], wn = [p[0] + 142, p[1] + 22], R = M.mage(C, { torso: 26, head: 6 }, { at: [812, 446], scale: 1.12, mirror: true, course, legs: { n: { a: [950, 566], k: [812, 566] }, f: { a: [690, 566] } } }, { n: { to: wn, open: true, bend: 1, len: 1.1 }, f: { to: wf, open: true, bend: 1, len: 1.02 } });
  R.shadow(820, 598, 190); const dr = () => R.draw({ near: false, far: false }); R.top('f', ['mouth', 'fore', 'sleeve'], true); dr(); E4.onFig(C, dr, () => PV.halo(C, p, 420, 1, cl), { op: 0.95, edge: [22, -18] }); R.eye();
  // the far hand: over and round behind the fire, its palm to it
  const H2 = E6.hand6(C, wf, 182, 0.45, { course, side: 1, palm: true, fg: { thumb: { d: -48, b: [20] }, index: { d: -10, b: [-20, -30] }, middle: { d: -4, b: [-20, -30] }, ring: { d: 2, b: [-20, -30] }, little: { d: 8, b: [-20, -30] } } }), S2 = E6.sleeve6(C, R.el_f, wf, 182, 32 * 0.5, {});
  E9.graded(C, () => { S2.back(); H2.draw(); S2.front(); });
  { const q = [[-122, 74], [-108, 50], [-84, 36], [-30, 30], [40, 33], [86, 40], [116, 58], [128, 92], [118, 136], [-112, 140], [-132, 108]].map(e => [p[0] + e[0], p[1] + e[1]]), t = [...q.slice(0, 7), [p[0] + 60, p[1] + 72], [p[0] - 40, p[1] + 80]]; C.raw(`<path d="${smooth(q, true, 0.45)}" fill="#3e362e" stroke="#0a0807" stroke-width="5" stroke-linejoin="round"/><path d="${smooth(t, true, 0.45)}" fill="#8a7862" stroke="#0a0807" stroke-width="2.4"/><path d="M${f(p[0] - 40)},${f(p[1] + 82)}l12,26 -10,30M${f(p[0] + 66)},${f(p[1] + 74)}l-8,44M${f(p[0] - 90)},${f(p[1] + 84)}l-10,24" stroke="#14100c" stroke-width="3" fill="none"/>`); }
  E4.tinderBox(C, p, 46); if (course === 'void') N9.voidFlame29(C, [p[0] - 2, p[1] + 2], 122, 21, { seed: 6, lean: 0.07 }); else if (course === 'water' || course === 'toxin') N.boxSpill24(C, course, [p[0], p[1] + 1], 46); else if (course === 'lightning') { const b = (x, y) => [p[0] + x, p[1] + y]; for (const [q, w, s] of [[[b(-6, 4), b(-22, -34), b(4, -70), b(-10, -118)], 6, 3], [[b(14, 4), b(26, -28), b(16, -52), b(34, -84)], 4, 7], [[b(-24, 2), b(-40, -14), b(-46, -36)], 3.2, 11], [[b(-30, 6), b(-4, -8), b(28, 4)], 3, 14]]) N.bolt24(C, q, w, { seed: s, w0: 0.8, step: 12, forks: w > 3.4 ? [[0.3, s % 2 ? -1 : 1, 0.24], [0.56, 1, 0.18]] : [] }); } else if (course === 'frost') { const x = p[0], y = p[1] + 2; N9.spikes29(C, [[[x - 14, y], -128, 44, 12], [[x + 14, y], -54, 40, 11], [[x + 7, y], -70, 68, 15], [[x - 7, y], -106, 60, 14], [[x, y], -91, 98, 20], [[x - 22, y], -112, 26, 8], [[x + 22, y], -80, 28, 8]]); N9.crust29(C, [[x - 36, y + 3], [x - 12, y - 1], [x + 14, y], [x + 36, y + 3]], 8, { seed: 4, side: 1, size: 0.7, dense: 1, light: 0.3 }); } else M.lick(C, course, [p[0], p[1] - 6], 92, { seed: 4 }); if (course !== 'void') PV.halo(C, [p[0], p[1] - 34], 90, 0.55, M.CC[course][1]);
  // the near hand: cupped round the box's near side
  const H1 = E6.hand6(C, wn, 186, 0.45, { course, side: -1, fg: { thumb: { d: -62, b: [24] }, index: { d: -14, b: [10, 16] }, middle: { d: -4, b: [10, 16] }, ring: { d: 5, b: [10, 16] }, little: { d: 14, b: [10, 16] } } }), S1 = E6.sleeve6(C, R.el_n, wn, 186, 32 * 0.5, {});
  R.top('n', ['mouth', 'fore', 'sleeve'], true); E9.graded(C, () => { S1.back(); H1.draw(); S1.front(); }); R.top('n', ['sleeve']); S.rain();
  return C.svg();
};
module.exports.courses = true;
