'use strict';
// Inking (el-p2, 2026-12-22; done anew by EI, 2026-12-23). A grinder's yard. Close: the duelist holds a sword out level, the flat of it up to him; with a round painter's brush in his fist he lays the course along the steel in one stroke, from
// the guard to where the brush is now -> behind the brush the blade is inked and alive, before it to its point the steel is still bare. In his other hand the brass pot he dips it in.
// Anchor: the brush's wet point on the blade. Layers: yard, wheel -> duelist -> him -> pot, far fist -> blade, its coat -> hilt, duelist's fist -> brush -> his near fist.
const Z = require('../parts_el21'), { E9, K, PV, M, E4, E5, E6, hy, f, him7 } = Z, U = require('../parts_du2');
module.exports = (course = 'fire') => {
  const C = hy.card('el_wet_the_nib', { land: [560, 380], course }), cl = M.CC[course][3]; Z.noCrank15(C, () => Z.yard21(C, () => E6.grinderYard(C, { wx: 560, wy: 222, R: 150 }), { wx: 560, wy: 222, R: 150 }), [560, 222]);
  const g = [812, 426], a = 176, l = 404, w = 36, ca = Math.cos(a / 57.3), sa = Math.sin(a / 57.3), on = t => [g[0] + ca * l * t, g[1] + sa * l * t], t1 = 0.62, p = on(t1), fs = [g[0] - ca * 46, g[1] - sa * 46];
  const d = U.fit(C, 'duelist', { torso: 4, head: 6 }, { at: [978, 604], scale: 1.4, mirror: true, hide: ['rapier', 'dagger'] }, { n: fs, f: [900, 560] });
  // the brush: its point on the blade, its handle up and back to his fist
  const ba = 62, bk = 0.62, u = [Math.cos(ba / 57.3), Math.sin(ba / 57.3)], bend = 14, off = [138 * bk, (4 + bend * 1.3) * bk], bp = [p[0] - (off[0] * u[0] - off[1] * u[1]), p[1] - 4 - (off[0] * u[1] + off[1] * u[0])], gp = [bp[0] - u[0] * 120 * bk, bp[1] - u[1] * 120 * bk];
  const m = M.mage(C, { torso: 14, head: 4 }, { at: [104, 640], scale: 1.4, course, bag: false }, { n: { to: gp, grip: ba, bend: 1, len: 1.12 }, f: { to: [372, 540], grip: 90, bend: 1, len: 1.1 } });
  PV.halo(C, [980, 300], 300, 0.3, '#14120e'); PV.halo(C, [190, 320], 300, 0.35, '#14120e'); K.lit(C, () => d.draw(), { dx: 7, dy: 3, rim: '#fff4dc' }); E4.onFig(C, () => d.draw(), () => PV.halo(C, p, 560, 1, cl), { op: 0.7, edge: [14, -4] });
  const dr = () => m.draw({ near: false }); dr(); E4.onFig(C, dr, () => PV.halo(C, p, 520, 1, cl), { op: 0.95, edge: [-22, -6] }); m.eye(); { const q = [m.wr_f[0] + 62, m.wr_f[1] + 44]; Z.inkPot15(C, q, 0.9, course); Z.potHandle21(C, q, 0.9); } m.top('f', ['hand']);
  const B = E6.broadBlade(C, g, a, l, w); if (course === 'frost') { const e = []; for (const s of [-1, 1]) { const q = Array.from({ length: 9 }, (_, i) => B.Q(l * 1.0 * i / 8, s * w * 1.5)); e.push(...(s < 0 ? q : q.reverse())); } M.light(C, course, B.Q(l * t1 / 2, 0), 130, 0.5); require('../parts_el16').hoar16(C, [t1, t1 * 0.66, t1 * 0.33, 0.03].map(t => B.Q(l * t, 0)), w * 1.25, e, { seed: 5 }); } else E6.coat6(C, course, B, l, w, 0.03, t1); E6.plainHilt(C, g, a, { k: 0.9, l: 88 }); d.top(['hand_n']);
  E5.bigBrush(C, bp, ba, bk, course, { bend }); m.top('n'); m.veins('n');
  return C.svg();
};
module.exports.courses = true;
