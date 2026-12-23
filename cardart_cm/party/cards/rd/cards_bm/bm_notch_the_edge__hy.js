'use strict';
// Notch the Edge (bm-i, 2026-12-22). The open front of a smithy at sundown. The bill's head lies across an anvil, beak up -> he holds it down by the socket and draws a file through the beak -> three fresh notches shine in it, and the filings fall glinting on the iron.
// Anchor: the bright beak with the file in it. Light: the sun, left; the forge behind him. Layers: sunset -> him -> anvil -> bill -> notches -> file -> fists -> filings.
const K = require('../r2kit'), BM = require('../parts_bm'), B5 = require('../parts_bm5'), PV = require('../parts_pv'), { hy } = K;
module.exports = () => { const C = hy.card('bm_notch_the_edge', { land: [400, 330] }), lit = '#ffd8a0'; B5.forgeStep(C, {});
  const b = BM.bill(C, [1440, 500], [150, 404], { side: -1, k: 1.7, hk: 1.32, beak: 2.4, clean: true, shine: true }), m = b.at(97, -67), fa = [m[0] + 262, m[1] + 40], fb = [m[0] - 206, m[1] - 26];
  const P = BM.man(C, { at: [1010, 790], scale: 1.72, mirror: true, pose: { torso: -2, head: 20 }, free: { n: fa, f: b.haft(0.9) }, gripA: { n: 98, f: b.a }, lit, dx: 6, bright: 1.16, el: { n: 1, f: 1 } }); P.put();
  require('../parts_bw4').anvilTop(C, 120, 760, 512); C.raw('<path d="M160,486L730,502V526L160,512Z" fill="#000" opacity="0.6" filter="url(#soft)"/>'); b.put();
  B5.filedBeak(C, b.at, 86, [[14, 3.6, 10], [31, 5.4, 14], [52, 3.2, 8]]);
  B5.fileTool(C, fa.map((v, i) => v + (fa[i] - fb[i]) * 0.08), fb, 40, {}); P.over(['fist_f', 'arm_n', 'fist_n']); PV.halo(C, m, 90, 0.7, '#fff0c0'); B5.glints(C, [m[0] - 20, m[1] + 24], 130, 180, 40); return C.svg(); };
