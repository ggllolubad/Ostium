'use strict';
// Notch the Edge (bm-i, 2026-12-22). The open front of a smithy at sundown. The bill's head lies on an anvil, edge up -> he holds it by the socket and lays the file on the main edge -> three small round notches shine in it, and the filings fall glinting on the iron.
// Anchor: the bright edge with the file on it. Light: the sun, left; the forge behind him. Layers: sunset -> him -> anvil -> bill -> notches -> file -> fists -> filings.
const K = require('../r2kit'), LV = require('../parts_lvm'), BM = require('../parts_bm'), B5 = require('../parts_bm5'), PV = require('../parts_pv'), { hy } = K;
module.exports = () => { const C = hy.card('bm_notch_the_edge', { land: [400, 330] }), lit = '#ffd8a0'; B5.forgeStep(C, {});
  const b = BM.bill(C, [1440, 556], [150, 452], { side: 1, k: 1.7, hk: 1.32, beak: 1, clean: true, shine: true }), m = b.at(46, 41), fa = [m[0] + 212, m[1] - 78], fb = [m[0] - 128, m[1] + 47];
  const P = BM.man(C, { at: [1010, 800], scale: 1.72, mirror: true, pose: { torso: -2, head: 20 }, free: { n: fa, f: b.haft(0.87) }, gripA: { n: 70, f: b.a - 16 }, lit, dx: 6, bright: 1.16, el: { n: 1, f: 1 } }); P.put();
  require('../parts_bw4').anvilTop(C, 120, 760, 518); C.raw('<path d="M160,492L730,520V534L160,506Z" fill="#000" opacity="0.6" filter="url(#soft)"/>'); b.put();
  B5.roundNicks(C, b.at, [[80, 51.5, 11, 88], [124, 66.5, 8, 104], [147, 66.5, 10, 88]]);
  B5.fileTool(C, fa.map((v, i) => v + (fa[i] - fb[i]) * 0.08), fb, 40, {}); require('../parts_fix8').foreOver(C, P, 'f', 1.72); LV.top(C, P, ['fist_f', 'arm_n', 'spaulder', 'fist_n']); PV.halo(C, m, 80, 0.6, '#fff0c0'); B5.glints(C, [m[0] - 10, m[1] + 26], 110, 120, 34); return C.svg(); };
