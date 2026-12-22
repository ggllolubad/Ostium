'use strict';
// Crib Notes (redraw 2026-12-22). A school's stone corridor at night. He has slipped into a recess, back flat to the corner, sleeve pushed up over the elbow -> his whole forearm is written over in a cramped hand, the sign of the course in the middle of it; he reads, the sign wakes, and its letters go up into his eye -> round the corner a foe goes by with a lantern and a cleaver, looking the other way.
// Anchor: the forearm. Layers: corridor -> foe -> recess wall -> him -> corner -> forearm, hand -> script, sign, what it does -> letters -> sleeve.
const K = require('../r2kit'), PV = require('../parts_pv'), M = require('../parts_el2'), E = require('../parts_el3'), E4 = require('../parts_el4'), E6 = require('../parts_el6'), EL = require('../parts_el'), Y = require('../parts_x2'), V = require('../parts_ve3'), { hy, f } = K;
module.exports = (course = 'fire') => {
  const C = hy.card('el_crib_notes', { land: [330, 400], course }), cl = M.CC[course][3], c = V.schoolCorridor(C, {}), ln = [1046, 372];
  PV.halo(C, ln, 330, 0.7, '#ffc070'); const F = Y.foe(C, [[900, 596], [900, 496], [896, 406], [894, 330], [906, 280]], 0.9, 1, { L: ln, lit: '#ffd090', eyes: 'open', seed: 5, head: 6, rimW: 4, glow: 0.2 });
  F.cleaver([866, 346], [812, 430], [838, 512], 64, 1, 0.9); F.arm([930, 346], [972, 410], [1040, 316], 'fist'); V.handLantern(C, [1042, 322], 1);
  c.recess(); PV.halo(C, [330, 380], 420, course === 'void' ? 0.4 : 0.6, cl);
  const wr = [236, 262];
  const m = M.mage(C, { torso: -4, head: 12 }, { at: [526, 728], scale: 1.72, mirror: true, course, legs: null, bag: false }, { n: { to: wr, open: true, bend: 1, len: 1.36, roll: 0.02 }, f: { to: [470, 560], bend: 1, len: 1 } }); m.draw({ near: false }); m.eye(); c.pier();
  const H = E6.hand6(C, wr, -98, 0.92, { side: 1, palm: true, sk: '#c9a88c', course, light: 0.3, spread: 0.7, curl: [0.1, 0.1, 0.05, 0.1, 0.2] }); H.draw(); const a = V.bareArm(C, m.el_n, wr, 70, 28, { sk: '#c9a88c' });
  const sg = EL.runePts(course, a.at(0, 0.36), 84, { a: 4 }); if (course === 'fire') { const q = sg[1], m = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2 + 2]; sg[1] = q.map(e => [m[0] + (e[0] - m[0]) * 0.9, m[1] + (e[1] - m[1]) * 0.62]); } const again = V.skinScript(C, M, E4, a, course, sg, { W: course === 'fire' ? 6.5 : 9 }); V.scriptAlive(C, M, E4, a, course, sg); if (course !== 'water' && course !== 'toxin' && course !== 'lightning') again();
  const r = PV.rng11(6), eye = [386, 262]; for (const [x, y, z] of [[310, 330, 13], [334, 300, 10], [354, 280, 7]]) E.letter(C, [x, y], z, (x % 3 - 1) * 14, course, r); PV.halo(C, eye, 40, 0.5, cl);
  m.top('n', ['sleeve']);
  return C.svg();
};
module.exports.courses = true;
