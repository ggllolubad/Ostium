'use strict';
// Crib Notes (redraw 2026-12-22; his arms and the lantern redrawn by EG 2026-12-23; EK, 23 Dec: one bent bare arm, all of it written; the sign wakes in the air, not on the skin; foe smaller, wrist and cleaver clear). A school's stone corridor at night. He has slipped into a recess, back flat to the corner, one sleeve rolled up over the elbow, the other hand under it -> his whole forearm is written over in a cramped hand, over and over; he reads, and the sign he reads wakes in the air above his hand
// -> round the corner a foe goes by with a lantern hanging from its fingers and a cleaver, looking the other way.
// Anchor: the forearm. Layers: corridor -> foe, lantern -> recess wall -> him -> corner -> far hand -> bare arm, hand -> script, sign, what it does -> rolled sleeve.
const X = require('../parts_el19'), { K, A, PV, M, E3, E4, E6, EL, X2, V3, hy, f, foe10, lerp } = X, R_ = require('../parts_el');
module.exports = (course = 'fire') => {
  const C = hy.card('el_crib_notes', { land: [330, 400], course }), cl = M.CC[course][3], c = V3.schoolCorridor(C, {}), ln = [1050, 372];
  PV.halo(C, ln, 330, 0.7, '#ffc070'); const F = X2.foe(C, [[912, 598], [912, 510], [908, 428], [906, 356], [916, 308]], 0.8, 1, { L: ln, lit: '#ffd090', eyes: 'open', seed: 5, head: 6, rimW: 4, glow: 0.2 });
  // the cleaver hangs down outside his robe, edge forward; the lantern from a raised fist, the wrist coming out of the cuff
  F.cleaver([876, 372], [806, 424], [796, 494], 100, 1, 0.78); { const e = [984, 424], w = [1038, 344], u = X.U(X.ang(e, w) * (Math.abs(X.ang(e, w)) > 7 ? 1 : 57.2958)), h = [w[0] + u[0] * 30, w[1] + u[1] * 30]; V3.handLantern(C, [h[0] + 1, h[1] + 2], 0.92); C.raw(`<path d="M${w.map(f)}L${h.map(f)}" stroke="#050302" stroke-width="29"/><path d="M${w.map(f)}L${h.map(f)}" stroke="#1a120d" stroke-width="23"/>`); F.arm([938, 372], e, w, null); X.fist9(C, h, 0, 16, F.rim || '#a8845a', { side: 1 }); }
  c.recess(); PV.halo(C, [330, 380], 420, course === 'void' ? 0.4 : 0.6, cl);
  const wr = [236, 262];
  const m = M.mage(C, { torso: -4, head: 12 }, { at: [526, 728], scale: 1.72, mirror: true, course, legs: null, bag: false, lit: { solid: 1 } }, { n: { to: wr, open: true, bend: 1, len: 1.36, roll: 0.02 }, f: { to: [322, 584], open: true, spread: 0.3, curl: 0.5, wrist: 30, bend: 1, len: 1.12, hand: 27 } }); m.draw({ near: false }); m.eye(); c.pier(); m.top('f', ['mouth', 'fore', 'hand']);
  const el = m.el_n; // the bare arm: from the rolled sleeve to the elbow, and up
  const H = E6.hand6(C, wr, -98, 0.92, { side: 1, palm: true, sk: '#c9a88c', course, light: 0.3, spread: 0.7, curl: [0.1, 0.1, 0.05, 0.1, 0.2] }); H.draw(); const a = X.bentArm19(C, lerp(m.sh_n, el, 0.46), el, wr, { sk: '#c9a88c', wu: 47, wf: 53, ww: 27 });
  X.notes19(C, a, v => 2 * Math.abs(a.at(1, v)[0] - a.at(0, v)[0]), { rows: 15 });
  // the signs of water, lightning and poison are drawn round: three soft waves, a coil, a drop (the straight ones looked like other people's runes)
  const c0 = [410, 98], at = q => q.map(([x, y]) => [c0[0] + x * 116, c0[1] + y * 116]), N = (n, fn) => at(Array.from({ length: n + 1 }, (_, i) => fn(i / n))), sg = course === 'water' ? [-0.34, 0, 0.34].map(y => N(20, u => [(u - 0.5) * 1.02, y + 0.09 * Math.sin(u * 4 * Math.PI)])) : course === 'lightning' ? [N(40, u => { const g = u * 5.2 * Math.PI, r = 0.06 + 0.44 * u; return [Math.cos(g) * r, Math.sin(g) * r]; })] : course === 'toxin' ? [N(24, u => { const g = u * 6.2832 - Math.PI / 2, k = 0.34 * Math.pow(Math.abs(Math.sin(u * Math.PI)), 0.6); return [Math.cos(g) * k * 1.05, u === 0 || u === 1 ? -0.56 : 0.12 + Math.sin(g) * 0.4 - (Math.abs(u - 0.5) > 0.38 ? (Math.abs(u - 0.5) - 0.38) * 2.2 : 0)]; }), N(12, u => [Math.cos(u * 6.2832) * 0.1, 0.2 + Math.sin(u * 6.2832) * 0.1])] : R_.runePts(course, c0, 116, { a: 4 }); if (course === 'fire') { const q = sg[1], b = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2 + 2]; sg[1] = q.map(e => [b[0] + (e[0] - b[0]) * 0.9, b[1] + (e[1] - b[1]) * 0.62]); } 
  X.sign19(C, course, sg, course === 'fire' ? 8 : 10.5, c0, 96); { const r = PV.rng11(6); for (let i = 0; i < 13; i++) { const t = i / 12, p = [lerp([268, 130], c0, t)[0] + (r() - 0.5) * 26, lerp([268, 130], c0, t)[1] - Math.sin(t * 3.14) * 26 + (r() - 0.5) * 22]; C.raw(`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(1.4 + r() * 2.6)}" fill="${M.CC[course][course === 'void' ? 3 : 1]}" stroke="${M.CC[course][0]}" stroke-width="1.4"/>`); } }
  X.rolledSleeve(C, m, 0.6, 72); m.top('f', ['hand']);
  return C.svg();
};
module.exports.courses = true;
