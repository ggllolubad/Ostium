'use strict';
// Wax Tablet (el-p2, 2026-12-22; repaired by EI, 2026-12-23: smooth columns, the writing and the sign turned to HIM, who sits at its left end). A schoolroom under an open colonnade, late sun. Bent over a big double tablet of black wax he cuts the ward sign with a bronze stylus -> the cut lines fill with the course
// -> the sign stands up off the wax as a thin shield, and there it is again, full size, before the duelist and the oracle, who stand behind it.
// Anchor: the sign cut in the right leaf. Layers: colonnade -> companions -> their shields -> him -> desk -> tablet -> cut sign -> small shield rising -> stylus -> fist.
const Z = require('../parts_el21'), { K, PV, M, E4, EL, E6, hy, f } = Z, O = require('../parts_or2'), U = require('../parts_du2');
const N22 = require('../parts_el22');
const N9 = require('../parts_el29'); // VD, 23 Dec: rims of the shields
module.exports = (course = 'fire') => {
  const C = hy.card('el_sigils_on_the_skin', { land: [560, 340], course }), cl = M.CC[course][3], c = Z.smoothColumns15(() => Z.meadow21(C, () => E6.stoa(C)));
  const oc = O.orac(C, 'oracle', { torso: 2, head: 4 }, { at: [1062, 322], scale: 0.7, mirror: true }, { n: [1010, 354], f: [1012, 356] }), du = U.fit(C, 'duelist', { torso: 2, head: 4 }, { at: [866, 322], scale: 0.72, mirror: true, hide: ['dagger'] }, { n: [830, 350], f: [844, 336], feet: { n: [838, 520], f: [892, 516] }, aimN: 118 });
  U.feetShadow(C, [866, 1062], 540); for (const h of [oc, du]) K.lit(C, () => h.draw(), { dx: 5, dy: 3, rim: '#ffe8b8' });
  N9.pane29(C, course, [1008, 330], 268, { sx: 0.8, seed: 9, k: 0.9 }); N9.pane29(C, course, [806, 338], 284, { sx: 0.8, seed: 4 });
  const T0 = [500, 496], SG = Z.tabletSign15([500, 496], 196, 110), tip = SG[0][1], a = -128, L = 150, g = [tip[0] + Math.cos(a / 57.3) * L * 0.6, tip[1] + Math.sin(a / 57.3) * L * 0.6];
  const m = M.mage(C, { torso: 30, head: 0 }, { at: [172, 566], scale: 1.3, course, bag: false }, { n: { to: g, grip: a, bend: 1, len: 1.12 }, f: { to: [330, 470], open: true, spread: 0.5, curl: 0.3, wrist: 20, bend: 1, len: 1 } }), dr = () => m.draw({ near: false, far: false }); PV.halo(C, [300, 300], 300, 0.4, '#0a0808'); dr(); E4.onFig(C, dr, () => PV.halo(C, [600, 440], 460, 1, cl), { op: 0.9, edge: [-18, -6] }); m.eye();
  E6.stoneBlock(C, [238, 700, 430], [180, 752, 566]); const T = E6.waxTablet(C, T0, 196, 110, 0);
  // writing already cut in the left leaf; the sign in the right one, its strokes full of the course
  { let s = ''; const r = PV.rng11(6); for (let i = 0; i < 7; i++) { let v = 0.1; const u = 0.86 - i * 0.115; while (v < 0.88) { const l = 0.08 + r() * 0.14, e = Math.min(0.92, v + l); s += 'M' + [0, 0.33, 0.66, 1].map(t => T.Q(-1, u + (r() - 0.5) * 0.016, v + (e - v) * t).map(f).join(',')).join('L'); v = e + 0.06; } } C.raw(`<path d="${s}" stroke="#b08a6c" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.75"/>`); }
  const st = SG, sg = [T.Q(1, 0.5, 0.5)[0] + 6, T.Q(1, 0.5, 0.5)[1]]; E4.cutGlyph(C, st, 8, course, { k: 0.9 }); M.light(C, course, sg, 130, 0.7);
  // the sign lifting off the wax toward them
  C.raw(`<path d="M${sg[0] - 40},${sg[1] - 4}L${sg[0] + 46},${sg[1] - 6}L706,424L622,418Z" fill="${cl}" opacity="0.14" filter="url(#soft)"/>`);
  const S = E6.stylus(C, tip, a, L); m.top('n'); m.veins('n');
  return C.svg();
};
module.exports.courses = true;
