'use strict';
// Inking (el-p2, 2026-12-22). A grinder's yard. Close: he holds the course cupped in his bare palm, and the duelist's blade is drawn through it, from the guard to where his hand is now -> behind the hand it comes out coated and alive,
// before it the steel is still bare.
// Anchor: the palm on the blade. Layers: yard, wheel -> duelist, him -> far fingers -> pool -> blade, its coat -> palm and thumb -> hilt -> duelist's fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), U = require('../parts_du2'), E6 = require('../parts_el6'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_wet_the_nib', { land: [560, 380], course }), cl = M.CC[course][3]; E6.grinderYard(C, { wx: 560, wy: 262, R: 158 });
  const g = [776, 186], a = 117, l = 470, w = 46, ca = Math.cos(a / 57.3), sa = Math.sin(a / 57.3), on = t => [g[0] + ca * l * t, g[1] + sa * l * t], p = on(0.6), k = 1.36, fs = [g[0] - ca * 52, g[1] - sa * 52], wr = [p[0] - 84 * k, p[1] + 26 * k];
  const d = U.fit(C, 'duelist', { torso: 4, head: 6 }, { at: [964, 604], scale: 1.5, mirror: true, hide: ['rapier', 'dagger'] }, { n: fs, f: [880, 520] }), m = M.mage(C, { torso: 18, head: 6 }, { at: [150, 690], scale: 1.6, course }, { n: { to: wr, open: true, bend: 1, len: 1.12 }, f: { to: [330, 700], open: true } });
  PV.halo(C, [980, 300], 300, 0.3, '#14120e'); PV.halo(C, [220, 320], 300, 0.35, '#14120e'); K.lit(C, () => d.draw(), { dx: 7, dy: 3, rim: '#fff4dc' }); E4.onFig(C, () => d.draw(), () => PV.halo(C, p, 560, 1, cl), { op: 0.7, edge: [14, -4] }); const dr = () => m.draw({ near: false }); dr(); E4.onFig(C, dr, () => PV.halo(C, p, 520, 1, cl), { op: 0.95, edge: [-22, -6] }); m.eye();
  const H = E.handCup(C, wr, 0, k, { course }); H.draw('far'); const pool = [p[0] - 6, p[1] + 8]; M.light(C, course, pool, 170, 0.7);
  PV.halo(C, on(0.3), 190, 0.4, '#14120e'); const B = E6.broadBlade(C, g, a, l, w); E6.coat6(C, course, B, l, w, 0.03, 0.62); E6.poolIn(C, course, pool, 62);
  m.top('n', ['mouth', 'fore', 'sleeve']); H.draw('near'); m.veins('n');
  E6.plainHilt(C, g, a); d.top(['hand_n']);
  return C.svg();
};
module.exports.courses = true;
