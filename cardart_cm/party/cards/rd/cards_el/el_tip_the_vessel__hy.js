'use strict';
// Sluice. Close on the hands and the tap (his head at the frame's upper corner): the tap held on end between his two hands.
// Chain: the elementalist holds his brass sluice tipped over, its feed pipe's end in his near palm, and turns its
// T-handle with his far fist -> the tap opens and its two stored inks leave the spout in one gush, water with a strand
// of lightning ink wound round it -> the gush falls across onto the foe's breast -> where the two inks meet on the
// soaked cloak they go off together, forks skating out over the wet (Conjoin 2: Electrocute).
// Anchors: the tap is placed FROM his hands (T-handle in the far fist, feed pipe's end on the near palm); the gush runs
// from the spout's own mouth (image point through that placement) along the spout's own direction; the foe is placed
// FROM where the gush comes down (EL.foeOn), and the wet and the forks are clipped to its cloak.
// Layers: foe; the wet on it; hero; tap; his hands over it; the gush (water, then the lightning strand); the flash.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), FX = require('../../element_fx'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_tip_the_vessel', C = hy.card(id, { land: [800, 380], course: 'lightning' });
  P.inkDefs(C);
  const sc = 2.3, at = [-196, 830], o = { hide: ['sign', 'book'], hand: 'hand_f' };
  let pose = { torso: 12, head: -4, thigh_n: -20, shin_n: 22, thigh_f: 18, hand_f: 0, hand_n: 30 };
  const rf = EL.reachPt(C, pose, at, sc, o, '_f', R0 => R0.grip(), [318, 150], { sh: [-150, -60], el: [0, 110] });
  const rn = EL.reachPt(C, rf.pose, at, sc, o, '_n', R0 => R0.palm(), [rf.q[0] - 10, rf.q[1] + 232], { sh: [-100, 0], el: [0, 130] });
  pose = rn.pose;
  const R = EL.hero(C, pose, at, sc, o), g = R.grip(), pm = R.palm();
  // the tap from his hands: the near end of the T-handle's bar (image 446,50) in the fist, so the bar and stem show beyond it, the feed pipe's end (image 26,372) on the palm
  const tI = [446, 50], eI = [26, 372], vs = Math.hypot(pm[0] - g[0], pm[1] - g[1]) / Math.hypot(eI[0] - tI[0], eI[1] - tI[1]), va = (Math.atan2(pm[1] - g[1], pm[0] - g[0]) - Math.atan2(eI[1] - tI[1], eI[0] - tI[0])) * 180 / Math.PI;
  const V = q => P.pinAt(tI, g, va, vs, q), sp = V([890, 1004]), s1 = V([900, 880]), sl = Math.hypot(sp[0] - s1[0], sp[1] - s1[1]), d0 = [(sp[0] - s1[0]) / sl, (sp[1] - s1[1]) / sl];
  // where the gush comes down: out along the spout, then falling
  const land = [sp[0] + d0[0] * 150 + 10, sp[1] + d0[1] * 150 + 60];
  const F = EL.foeOn(C, 'recoil', land, 0.2, { h: 540 });
  EL.inFoe(C, F, () => { EL.inkBlot(C, [land[0] + 14, land[1] + 10], 30, 'water', { runs: 2 }); EL.inkBlot(C, [land[0] + 34, land[1] + 70], 16, 'water', { runs: 1 }); });
  R.put();
  EL.pin(C, id, tI, g, va, vs, { filter: 'url(#fig)' });
  R.over(['hand_f', 'hand_n']);
  // the gush: water leaving the spout as wide as its mouth, turning over once and striking in a crown; the lightning
  // ink a thinner strand wound round it, crossing it twice
  const path = EL.fallPath(sp, land, d0, 9), wv = 110 * vs;
  EL.sling(C, path, wv, 'water', { seed: 4, fingers: 3, twist: [0.44], tail: 0.55 });
  const strand = path.map((q, i) => { const t = i / (path.length - 1), nx = -(path[Math.min(path.length - 1, i + 1)][1] - path[Math.max(0, i - 1)][1]), ny = path[Math.min(path.length - 1, i + 1)][0] - path[Math.max(0, i - 1)][0], l = Math.hypot(nx, ny) || 1, k = Math.sin(t * Math.PI * 2.4 + 0.6) * wv * 0.75; return [q[0] + nx / l * k, q[1] + ny / l * k]; });
  EL.ribbon(C, strand, t => wv * 0.3 * (0.6 + 0.4 * Math.sin(t * 9 + 1)), 'lightning', { seed: 2, streaks: 2, twist: [0.3, 0.72], ends: 'none' });
  // where they meet on the foe: the soaked breast crackling, forks skating out over the wet and the cloak
  EL.glow(C, land, 110, 'lightning', 0.9);
  EL.inFoe(C, F, () => { for (const [an, Lb] of [[-70, 86], [-20, 70], [25, 96], [70, 74], [120, 58], [165, 40]]) { const a = an * Math.PI / 180, h0 = [land[0] + 12, land[1] + 8]; C.raw(FX.bolt(C.r, [h0, [h0[0] + Math.cos(a + 0.3) * Lb * 0.5, h0[1] + Math.sin(a + 0.3) * Lb * 0.5], [h0[0] + Math.cos(a) * Lb, h0[1] + Math.sin(a) * Lb]], 3.5, FX.COL.lightning)); } }, 14);
  return C.svg();
};
