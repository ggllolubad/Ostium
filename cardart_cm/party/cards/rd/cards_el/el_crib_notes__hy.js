'use strict';
// Crib Notes (redraw 2026-12-22; his arms and the lantern redrawn by EG 2026-12-23). A school's stone corridor at night. He has slipped into a recess, back flat to the corner, one sleeve rolled up over the elbow, the other hand under it -> his whole forearm is written over in a cramped hand, the sign of the course in the middle of it; he reads, and the sign wakes
// -> round the corner a foe goes by with a lantern hanging from its fingers and a cleaver, looking the other way.
// Anchor: the forearm. Layers: corridor -> foe, lantern -> recess wall -> him -> corner -> far hand -> bare arm, hand -> script, sign, what it does -> rolled sleeve.
const X = require('../parts_el13'), { K, A, PV, M, E3, E4, E6, EL, X2, V3, hy, f, foe10, lerp } = X, R_ = require('../parts_el');
module.exports = (course = 'fire') => {
  const C = hy.card('el_crib_notes', { land: [330, 400], course }), cl = M.CC[course][3], c = V3.schoolCorridor(C, {}), ln = [1050, 372];
  PV.halo(C, ln, 330, 0.7, '#ffc070'); const F = X2.foe(C, [[900, 596], [900, 496], [896, 406], [894, 330], [906, 280]], 0.9, 1, { L: ln, lit: '#ffd090', eyes: 'open', seed: 5, head: 6, rimW: 4, glow: 0.2 });
  F.cleaver([866, 346], [812, 430], [838, 512], 64, 1, 0.9); { const w = [1032, 300]; V3.handLantern(C, [1050, 326], 1); F.arm([930, 346], [982, 402], w, null); X.fist9(C, [1048, 322], 0, 17, F.rim || '#a8845a', { side: 1 }); }
  c.recess(); PV.halo(C, [330, 380], 420, course === 'void' ? 0.4 : 0.6, cl);
  const wr = [236, 262];
  const m = M.mage(C, { torso: -4, head: 12 }, { at: [526, 728], scale: 1.72, mirror: true, course, legs: null, bag: false, lit: { solid: 1 } }, { n: { to: wr, open: true, bend: 1, len: 1.36, roll: 0.02 }, f: { to: [322, 584], open: true, spread: 0.3, curl: 0.5, wrist: 30, bend: 1, len: 1.12, hand: 27 } }); m.draw({ near: false }); m.eye(); c.pier(); m.top('f', ['mouth', 'fore', 'hand']);
  const el = m.el_n; // the bare arm: from the rolled sleeve to the elbow, and up
  const s0 = m.sh_n, sk = '#c9a88c'; { const d = A.ribD([lerp(s0, el, 0.45), lerp(s0, el, 0.75), el], [56, 58, 60], 24, 0.03, 4); C.raw(`<path d="${d}" fill="#0a0605" stroke="#0a0605" stroke-width="12" stroke-linejoin="round"/><path d="${d}" fill="${sk}"/>`); X.clip(C, d, () => { X.ln(C, [lerp(s0, el, 0.4), lerp(s0, el, 0.8), el].map(p => [p[0] + 18, p[1] + 40]), 44, '#4a3428', 0.55); }); }
  const H = E6.hand6(C, wr, -98, 0.92, { side: 1, palm: true, sk, course, light: 0.3, spread: 0.7, curl: [0.1, 0.1, 0.05, 0.1, 0.2] }); H.draw(); const a = V3.bareArm(C, el, wr, 68, 28, { sk });
  // the signs of water, lightning and poison are drawn round: three soft waves, a coil, a drop (the straight ones looked like other people's runes)
  const c0 = a.at(0, 0.36), at = q => q.map(([x, y]) => [c0[0] + x * 84, c0[1] + y * 84]), N = (n, fn) => at(Array.from({ length: n + 1 }, (_, i) => fn(i / n))), sg = course === 'water' ? [-0.34, 0, 0.34].map(y => N(20, u => [(u - 0.5) * 1.02, y + 0.09 * Math.sin(u * 4 * Math.PI)])) : course === 'lightning' ? [N(40, u => { const g = u * 5.2 * Math.PI, r = 0.06 + 0.44 * u; return [Math.cos(g) * r, Math.sin(g) * r]; })] : course === 'toxin' ? [N(24, u => { const g = u * 6.2832 - Math.PI / 2, k = 0.34 * Math.pow(Math.abs(Math.sin(u * Math.PI)), 0.6); return [Math.cos(g) * k * 1.05, u === 0 || u === 1 ? -0.56 : 0.12 + Math.sin(g) * 0.4 - (Math.abs(u - 0.5) > 0.38 ? (Math.abs(u - 0.5) - 0.38) * 2.2 : 0)]; }), N(12, u => [Math.cos(u * 6.2832) * 0.1, 0.2 + Math.sin(u * 6.2832) * 0.1])] : R_.runePts(course, c0, 84, { a: 4 }); if (course === 'fire') { const q = sg[1], b = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2 + 2]; sg[1] = q.map(e => [b[0] + (e[0] - b[0]) * 0.9, b[1] + (e[1] - b[1]) * 0.62]); } const again = V3.skinScript(C, M, E4, a, course, sg, { W: course === 'fire' ? 6.5 : 9 }); V3.scriptAlive(C, M, E4, a, course, sg); if (course !== 'water' && course !== 'toxin' && course !== 'lightning') again();
  X.rolledSleeve(C, m, 0.6, 72); m.top('f', ['hand']); PV.halo(C, [386, 262], 40, 0.4, cl);
  return C.svg();
};
module.exports.courses = true;
