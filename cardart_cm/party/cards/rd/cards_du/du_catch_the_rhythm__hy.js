'use strict';
// Cadence (redrawn in its old staging, 2026-12-22). He is half a step off the ground, light, one knee up, and beats a tall field drum that stands on the grass before him -> the stick's head is on the skin: the skin gives, dust jumps, rings of sound go out from the blow.
// Anchor: the stick's head on the skin. Place: a muster field before a camp. Layers: sky, tents, grass -> rings -> drum -> him -> stick, fist.
const K = require('../r2kit'), LV = require('../parts_lvd'), U = require('../parts_du2'), F1 = require('../parts_fix1'), F3 = require('../parts_fix3'), F6 = require('../parts_fix6'), F7 = require('../parts_fix7'), { hy } = K;
module.exports = () => {
  const C = hy.card('du_catch_the_rhythm', { land: [720, 330] }), lit = '#ffdca0', c = [772, 330], hit = [724, 326]; F6.musterField(C);
  F3.arcs(C, hit, [[150, -62, -22, 0.8], [150, -128, -86, 0.8], [212, -58, -18, 0.55], [212, -124, -84, 0.55], [276, -54, -16, 0.34], [276, -118, -82, 0.34]], { w: 8 });
  C.raw('<ellipse cx="780" cy="574" rx="190" ry="20" fill="#000" opacity="0.6" filter="url(#soft)"/>'); F3.warDrum(C, c, 146, 212); F1.drumBeat(C, hit, 104);
  const R = U.fit(C, 'duelist', { torso: 10, head: 2, cape: 22, sash: 22 }, { at: [330, 330], scale: 1.0, hide: ['rapier', 'dagger'] }, { n: [492, 178], f: [172, 108], aimN: U.ang([492, 178], hit), feet: { n: [446, 522], f: [286, 555] }, knee: {}, heel: { f: 16, n: -8 } }); U.feetShadow(C, [300, 446], 596);
  F6.him(C, R, { dx: 6, dy: 5, rim: lit });
  // the fist closes ACROSS the stick: the wrist comes up from below, the four fingers lie over its front, the butt stands out behind
  { const g = R.J('hand_n'), a = U.ang(g, hit), b = [g[0] - Math.cos(a * U.D2) * 46, g[1] - Math.sin(a * U.D2) * 46]; F1.drumStick(C, b, hit, 1.1); K.lit(C, () => require('../parts_du8').foreLight(C, R, 'n', ['hand_n']), { dx: 0, dy: 0 }); }
  return C.svg();
};
