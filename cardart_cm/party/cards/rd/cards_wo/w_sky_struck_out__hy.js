'use strict';
// Struck Out (WE, 2026-12-23). The writing hall of the recording angels, afloat in the storm. The Duelist has taken up an angel's quill as long as a spear and pulls one stroke with it, as a clerk strikes out a name -> the line runs bright gold through the air from the far side of a foe, straight through its breast, to the wet nib -> the foe comes apart along it.
// Anchor: the line in the foe. Layers: storm, isles -> hall -> foe -> line -> quill's vane -> Duelist -> shaft -> fists.
const K = require('../r2kit'), PV = require('../parts_pv'), U = require('../parts_du2'), A5 = require('../parts_al5'), G = require('../parts_wo1'), H = require('../parts_wo2'), J = require('../parts_wo5'), { hy } = K;
module.exports = () => { const C = hy.card('w_sky_struck_out', { land: [320, 330], course: 'lightning' }), lit = '#ffe8a8';
  J.scriptorium5(C, { v: [600, 268], desks: [[-4.3, 5.2, 1]], columns: [[-2.5, 6.3, 3.2, false], [-0.55, 6.4, 1.1, true], [4.0, 6.0, 3.4, false], [2.2, 6.5, 2.2, true]], bolts: [[[[560, -10], [534, 50], [554, 110], [520, 176]], 5]] });
  for (const [x, y, k, a, t] of [[48, 84, 0.9, -18, 0], [520, 226, 0.62, 24, 1], [604, 92, 0.8, 38, 1], [1060, 262, 0.8, -24, 0], [430, 60, 0.56, 12, 0]]) J.page5(C, [x, y], k, a, { struck: !!t, seed: x });
  const nib = [630, 306], L0 = [64, 352], at = t => [L0[0] + (nib[0] - L0[0]) * t, L0[1] + (nib[1] - L0[1]) * t - 12 * Math.sin(Math.PI * t)];
  // the foe, twice: what is over the line and what is under it, drawn a little apart, light between
  const cut = Array.from({ length: 13 }, (_, i) => at(-0.15 + i / 12 * 1.3)), foe = () => { H.armed(C, { rim: lit }, [252, 250], [150, 262], [118, 180], 0.84, -92, { kind: 'axe', L: 92, back: 60, W: 72, side: 1 }); return A5.foeTall(C, [306, 602], 496, { k: 0.8, face: 1, bend: [4, 2, -2, -8, -14], head: -8, L: [600, 300], lit, glow: 0.16, eyes: 'wide', seed: 5, armN: [[372, 372], [446, 404], { hand: 'open' }], shadow: true }); };
  G.clip(C, G.PL([...cut.map(p => [p[0], p[1] + 5]), [1200, 700], [-80, 700]]), foe);
  G.clip(C, G.PL([...cut.map(p => [p[0] - 16, p[1] - 20]), [1200, -80], [-80, -80]]), () => { C.raw('<g transform="translate(-16,-14)">'); foe(); C.raw('</g>'); });
  J.goldStroke(C, [0, 0.17, 0.34, 0.5, 0.67, 0.84, 1].map(at), 21, { prof: [0.12, 0.5, 1, 0.8, 0.95, 0.6, 0.2], drips: [[0.28, 34, 5], [0.56, 24, 4], [0.7, 44, 5]] });
  // the quill and the hand that pulls it
  const end = [1108, 204], ln = Math.hypot(end[0] - nib[0], end[1] - nib[1]), q = t => { const p = G.lerp(nib, end, t), b = -ln * 0.035 * Math.sin(Math.PI * t); return [p[0] - (end[1] - nib[1]) / ln * b, p[1] + (end[0] - nib[0]) / ln * b]; }, g1 = q(0.33), g2 = q(0.47), a = Math.atan2(end[1] - nib[1], end[0] - nib[0]) / G.D2;
  const R = U.fit(C, 'duelist', { torso: 0, head: 2, cape: 14, sash: 16 }, { at: [882, 366], scale: 0.9, mirror: true, rot: 2, hide: ['rapier', 'dagger'] }, { n: [g2[0], g2[1] + 1], f: [g1[0], g1[1] + 1], feet: { n: [790, 580], f: [990, 584] } });
  U.feetShadow(C, [790, 990], 606); K.lit(C, () => R.draw(), { dx: -6, dy: 4, rim: lit, solid: 1 }); J.quill5(C, nib, end, 74, { part: 'vane', t0: 0.56 }); J.quill5(C, nib, end, 74, { part: 'shaft', t0: 0.42 }); R.top(['hand_f']); R.top(['hand_n']);
  return C.svg(); void PV; void U; void A5; void G; void H; void a; };
