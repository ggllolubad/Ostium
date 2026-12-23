'use strict';
// Stop the Watch (WD, 2026-12-23). The instrument gallery of the college, green night in its windows. The Oracle has a great frosted watch open in her palm and lets its lid snap to -> behind it a foe has stopped in the middle of a step, a boot in the air, its axe up -> and with it everything that was falling: ice from the beam, a glass and what it held.
// Close. Anchor: the watch. Layers: gallery, armillary, spyglass -> foe -> hanging things -> her -> palm, watch.
const K = require('../r2kit'), PV = require('../parts_pv'), A5 = require('../parts_al5'), BM = require('../parts_bm'), W = require('../parts_bw'), Q = require('../parts_or4'), V = require('../parts_pv5'), G = require('../parts_wo1'), I = require('../parts_wo3'), D = require('../parts_wo4'), FX = require('../parts_fxd'), { hy } = K;
module.exports = () => { const C = hy.card('w_spire_stop_the_watch', { land: [560, 330], course: 'frost' }), lit = '#b8f8dc';
  D.gallery(C, { win: [[0.1, 0.78], [2.2, 0.78], [-2.1, 0.78]], seed: 5 }); D.armillary(C, [1036, 520], 84, 150, { k: 0.8 });
  const F = { L: [700, 200], lit, glow: 0.12, eyes: 'wide', seed: 5 }, k = 0.86, ft = [866, 590]; G.shade(C, 868, 592, 120, 11, 0.7, '#02060a'); G.shade(C, 700, 584, 60, 7, 0.45, '#02060a');
  V.armed(C, [862, 266], [998, 238], [1016, 150], k, -80, { kind: 'axe', L: 90, side: -1, rim: lit }); BM.foeLeg(C, { rim: lit }, [812, 404], [708, 416], [690, 512], 192, 0.86, { top: 0.3 });
  const M = A5.foeTall(C, ft, 486, { ...F, k, face: -1, bend: [22, 8, -6, -18, -24], head: 8, shadow: false, armN: [[786, 330], [716, 286], { hand: 'open', flip: true }] });
  // the robe's front rides up over the lifted thigh and hangs from the knee
  FX.thighCloth(C, [[812, 334], [776, 362], [730, 376], [690, 386], [674, 402]], [[674, 402], [668, 432], [676, 458], [704, 462], [732, 458], [756, 486], [784, 520], [806, 566]], [[[[690, 396], [740, 398], [800, 380]], 0.4], [[[684, 412], [724, 424], [768, 432], [812, 424]], 0.45], [[[688, 430], [730, 446], [776, 478], [812, 500]], 0.4], [[[694, 404], [700, 428], [706, 452]], 0.3]], { rim: lit });
  // the hour has stopped on it: hoar on every upper edge
  I.hoarOn(C, [M.H(-60, -150), M.H(-34, -174), M.H(0, -160), M.H(34, -134)], 13, { seed: 3 }); I.hoarOn(C, [[932, 226], [966, 216], [1000, 214]], 10, { seed: 5 }); I.hoarOn(C, [[684, 392], [726, 380], [770, 366]], 11, { seed: 6 }); I.hoarOn(C, [[728, 278], [752, 290], [778, 304]], 8, { seed: 7 }); I.hoarOn(C, [[624, 513], [640, 511], [656, 507], [670, 499]], 6, { seed: 8 });
  for (const [x, y, l, a] of [[646, 116, 62, 8], [700, 178, 40, -14], [600, 190, 34, 20], [1080, 130, 54, 10], [752, 60, 44, -6]]) W.icicle(C, [x, y], l, l * 0.11, { seed: x, a, off: 1 });
  const s = 1.5, W0 = [430, 446], R = Q.seer(C, { at: [196, 560], scale: s, torso: 8, head: 8, lit: { dx: 6, dy: 4, rim: '#c8ffe4' } }, { n: { to: W0, hand: 'none', draw: z => { Q.palmUp(C, z.W, -6, 0.98, { sq: 0.62, fn: q => { const p = q(104, 6); D.watch(C, [p[0] - 2, p[1] - 8], 80, { a: -6 }); } }); } }, f: { to: [330, 540], hand: 'fist' } });
  R.draw(); return C.svg(); };
