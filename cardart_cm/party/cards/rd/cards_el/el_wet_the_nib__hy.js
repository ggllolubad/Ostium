'use strict';
// Inking (el-p2, 2026-12-22). A grinder's yard. Close: he holds the course cupped in his bare palm, and the duelist's blade is drawn through it, from the guard to where his hand is now -> from guard to hand it is coated and alive,
// past the hand to its point the steel is still bare.
// Anchor: the palm on the blade. Layers: yard, wheel -> duelist, him -> open palm, cuff -> pool -> the flat of the blade across the palm, its coat -> hilt -> duelist's fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), U = require('../parts_du2'), E6 = require('../parts_el6'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_wet_the_nib', { land: [560, 380], course }), cl = M.CC[course][3]; E6.grinderYard(C, { wx: 560, wy: 262, R: 158 });
  const g = [846, 372], a = 172, l = 440, w = 46, ca = Math.cos(a / 57.3), sa = Math.sin(a / 57.3), on = t => [g[0] + ca * l * t, g[1] + sa * l * t], p = on(0.53), k = 1.34, ha = -50, fs = [g[0] - ca * 52, g[1] - sa * 52], wr = [p[0] - 74 * k * Math.cos(ha / 57.3), p[1] - 74 * k * Math.sin(ha / 57.3)];
  const d = U.fit(C, 'duelist', { torso: 4, head: 6 }, { at: [978, 604], scale: 1.5, mirror: true, hide: ['rapier', 'dagger'] }, { n: fs, f: [890, 540] }), m = M.mage(C, { torso: 18, head: 6 }, { at: [96, 690], scale: 1.6, course }, { n: { to: wr, open: true, bend: 1, len: 1.2 }, f: { to: [280, 700], open: true } });
  PV.halo(C, [980, 300], 300, 0.3, '#14120e'); PV.halo(C, [170, 320], 300, 0.35, '#14120e'); K.lit(C, () => d.draw(), { dx: 7, dy: 3, rim: '#fff4dc' }); E4.onFig(C, () => d.draw(), () => PV.halo(C, p, 560, 1, cl), { op: 0.7, edge: [14, -4] }); const dr = () => m.draw({ near: false }); dr(); E4.onFig(C, dr, () => PV.halo(C, p, 520, 1, cl), { op: 0.95, edge: [-22, -6] }); m.eye();
  const H = E6.hand6(C, wr, ha, k, { course, side: -1, palm: true, fg: { thumb: { d: -58, b: [16] }, index: { d: -12, b: [4, 6] }, middle: { d: -2, b: [2, 4] }, ring: { d: 7, b: [-2, -4] }, little: { d: 18, b: [-4, -6] } } }), S = E6.sleeve6(C, m.el_n, wr, ha, 27 * k); M.light(C, course, p, 190, 0.6); S.back(); H.draw(); S.front(); m.top('n', ['sleeve']);
  // the course in the hollow of the palm, the blade's shadow on the hand, the flat of the blade across it
  E6.poolIn(C, course, [p[0], p[1] + 2], 50); C.def(`<clipPath id="hnp">${H.paths.map(e => `<path d="${e}"/>`).join('')}</clipPath>`); C.raw(`<g clip-path="url(#hnp)"><path d="M${on(0.3).map((v, i) => f(v + (i ? 24 : 0))).join(',')}L${on(0.8).map((v, i) => f(v + (i ? 24 : 0))).join(',')}" stroke="#1a100a" stroke-width="22" opacity="0.6" filter="url(#soft)"/></g>`);
  const B = E6.broadBlade(C, g, a, l, w); E6.coat6(C, course, B, l, w, 0.03, 0.56); E6.plainHilt(C, g, a); d.top(['hand_n']);
  return C.svg();
};
module.exports.courses = true;
