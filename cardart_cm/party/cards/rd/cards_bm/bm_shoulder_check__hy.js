'use strict';
// Shoulder Check (bm-c, 2026-12-22). A chapel's west door at nightfall. The Vessel was in front, a foe on them -> the Billman has run past, bill across his breast, and put his whole weight behind his shoulder -> it takes the foe in the chest: both its feet have left the ground, its sword is gone.
// Anchor: shoulder in the breast. Light: the lit door, middle. Layers: porch -> vessel -> foe's legs, foe -> him, bill -> knock, dust.
const K = require('../r2kit'), LV = require('../parts_lvm'), BM = require('../parts_bm'), B2 = require('../parts_bm2'), PV = require('../parts_pv'), X = require('../parts_x1'), Y = require('../parts_x2'), W = require('../parts_bw'), V2 = require('../parts_vs2'), D4 = require('../parts_du4'), { hy } = K;
module.exports = () => { const C = hy.card('bm_shoulder_check', { land: [560, 150] }), lit = '#ffd090', L = [430, 260]; X.chapelPorch(C, { dx: 0.35 });
  BM.shade(C, 140, 584, 100); BM.shade(C, 440, 590, 190); BM.shade(C, 730, 596, 130, 0.6); const F = { L, lit, glow: 0.12, rimW: 4, shadow: false }, M0 = B2.F0(C, F);
  const v = V2.monk(C, { torso: -6, head: 6 }, { at: [130, 392], scale: 0.76, lit: { dx: -2, rim: '#b89a70' }, legs: { n: { a: [80, 560] }, f: { a: [176, 560] } } }, { n: { to: [150, 330], open: true, bend: 1, spread: 0.3 }, f: { to: [236, 300], open: true, bend: 1, spread: 0.3 } }); LV.calm(C, () => { v.draw(); v.top('n'); }, 0.3);
  // his glow lies behind the foe; he himself again after it, without glow, so its boot and hem stay whole
  const b = BM.bill(C, [594, 388], [298, 10], { side: 1, k: 0.8, hk: 1.45 }); const P = BM.man(C, { at: [454, 388], scale: 0.88, pose: { torso: 40, head: -22 }, feet: { n: [256, 556], f: [588, 562] }, bill: b, n: 0.85, f: 0.2, lit, dx: -5, noBill: true, el: { n: -1, f: -1 } }); b.put(); P.put();
  C.raw('<g transform="translate(-34,4)">');
  BM.foeLeg(C, M0, [742, 420], [706, 494], [690, 566], 196, 0.86); BM.foeLeg(C, M0, [790, 426], [778, 500], [768, 576], 196, 0.86);
  { const h = B2.backArm(C, [800, 290], [764, 196], [724, 110], 0.9, '#d8a468', -62); W.sword(C, [724, 110], [780, 6], { w: 12 }); BM.hilt(C, [724, 110], -62, 0.8); h.fist(); }
  const M = Y.foe(C, [[736, 474], [742, 402], [768, 334], [818, 280], [860, 250]], 0.9, -1, { ...F, eyes: 'wide', seed: 5, head: 12, w: [84, 90, 96, 88, 42] }); B2.tails(C, M, [684, 458], [816, 476], 72, 84, { n: 5, seed: 6, bend: -0.3 }); 
  M.arm([830, 330], [912, 398], [966, 318], 'fist'); BM.onRobe(C, M, () => B2.dent(C, [668, 306], 56, 0, M.rim)); PV.halo(C, [664, 306], 70, 0.7, '#ffe8c0'); for (const [x, y, s] of [[660, 262, 4], [676, 246, 3], [650, 344, 3.4], [668, 364, 2.6], [690, 262, 2.4], [682, 352, 3]]) C.raw(`<circle cx="${x}" cy="${y}" r="${s}" fill="#ffe8c0" opacity="0.8"/>`); C.raw('</g>');
  b.put(); LV.calm(C, () => LV.again(C, () => P.put()), 0.4);
  { const q = [b.haft(-0.2), b.haft(1)], n = [-b.u[1] * 200, b.u[0] * 200], z = [b.tip[0] + b.u[0] * 60, b.tip[1] + b.u[1] * 60]; C.def(`<clipPath id="sck"><path d="M${[q[0][0] + n[0], q[0][1] + n[1]]}L${[z[0] + n[0], z[1] + n[1]]}L${[z[0] - n[0], z[1] - n[1]]}L${[q[0][0] - n[0], q[0][1] - n[1]]}Z"/></clipPath>`); C.raw('<g clip-path="url(#sck)">'); b.put(); C.raw('</g>'); } LV.top(C, P, LV.ALL); return C.svg(); };
module.exports = require('../parts_mx').livingSkin(module.exports);
