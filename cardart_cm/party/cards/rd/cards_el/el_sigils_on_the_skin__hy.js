'use strict';
// Wax Tablet (el-p2, 2026-12-22). A schoolroom under an open colonnade, late sun. Bent over a big double tablet of black wax he cuts the ward sign with a bronze stylus -> the cut lines fill with the course
// -> the sign stands up off the wax as a thin shield, and there it is again, full size, before the duelist and the oracle, who stand behind it.
// Anchor: the sign cut in the right leaf. Layers: colonnade -> companions -> their shields -> him -> desk -> tablet -> cut sign -> small shield rising -> stylus -> fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), M = require('../parts_el2'), E4 = require('../parts_el4'), EL = require('../parts_el'), O = require('../parts_or2'), U = require('../parts_du2'), E6 = require('../parts_el6'), { hy, f, smooth } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_sigils_on_the_skin', { land: [560, 340], course }), cl = M.CC[course][3], c = E6.stoa(C);
  const oc = O.orac(C, 'oracle', { torso: 2, head: 4 }, { at: [1062, 322], scale: 0.7, mirror: true }, { n: [1010, 354], f: [1012, 356] }), du = U.fit(C, 'duelist', { torso: 2, head: 4 }, { at: [866, 322], scale: 0.72, mirror: true, hide: ['dagger'] }, { n: [830, 350], f: [844, 336], feet: { n: [838, 520], f: [892, 516] }, aimN: 118 });
  U.feetShadow(C, [866, 1062], 540); for (const h of [oc, du]) K.lit(C, () => h.draw(), { dx: 5, dy: 3, rim: '#ffe8b8' });
  E6.wardPane(C, course, [1008, 330], 268, { sx: 0.8, seed: 9, k: 0.9 }); E6.wardPane(C, course, [806, 338], 284, { sx: 0.8, seed: 4 });
  const T0 = [500, 496], gd = [], tip = [578, 474], a = -128, L = 150, g = [tip[0] + Math.cos(a / 57.3) * L * 0.6, tip[1] + Math.sin(a / 57.3) * L * 0.6];
  const m = M.mage(C, { torso: 30, head: 0 }, { at: [172, 560], scale: 1.3, course }, { n: { to: g, grip: a, bend: 1, len: 1.12 }, f: { to: [330, 470], open: true, spread: 0.5, curl: 0.3, wrist: 20, bend: 1, len: 1 } }), dr = () => m.draw({ near: false }); PV.halo(C, [300, 300], 300, 0.4, '#0a0808'); dr(); E4.onFig(C, dr, () => PV.halo(C, [600, 440], 460, 1, cl), { op: 0.9, edge: [-18, -6] }); m.eye();
  E6.stoneBlock(C, [238, 700, 430], [180, 752, 566]); const T = E6.waxTablet(C, T0, 196, 110, 0); m.top('f', ['hand']);
  // writing already cut in the left leaf; the sign in the right one, its strokes full of the course
  { let s = ''; for (let j = 0; j < 4; j++) for (let i = 0; i < 13; i++) { const p = T.Q(-1, 0.94 - i * 0.068, 0.16 + j * 0.22); if ((i * 7 + j * 5) % 9 === 0) continue; s += `M${p.map(f).join(',')}q3,${(i * 5 + j) % 7 - 9} 8,${(i * 3 + j) % 5 - 2}`; } C.raw(`<path d="${s}" stroke="#b08a6c" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="0.75"/>`); }
  const sg = [T.Q(1, 0.5, 0.5)[0] + 8, T.Q(1, 0.5, 0.5)[1]], st = EL.runePts('ward', sg, 82, { sx: 1.7 }); E4.cutGlyph(C, st, 9, course, { k: 0.9 }); M.light(C, course, sg, 130, 0.7);
  // the sign lifting off the wax toward them
  C.raw(`<path d="M${sg[0] - 40},${sg[1] - 4}L${sg[0] + 46},${sg[1] - 6}L706,424L622,418Z" fill="${cl}" opacity="0.2" filter="url(#soft)"/>`); E6.wardPane(C, course, [662, 372], 124, { sx: 0.86, seed: 14, k: 0.9, sign: 0.46 });
  const S = E6.stylus(C, tip, a, L); m.top('n'); m.veins('n');
  return C.svg();
};
module.exports.courses = true;
