'use strict';
// Gall Ink. Leaning in, the jar held up and tipped in both hands.
// Chain: the elementalist tips the gall-ink jar over, its neck in his far fist and its belly on his near palm -> the
// sick-green ink leaves the mouth and falls in one stream (out along the neck, then down) -> it lands high on the iron
// plate the foe wears -> it runs down beside the plate's ridge and round its side, gathers in the waist seam and drips
// onto the tassets, and the rivets it reaches bubble and fume where it eats the iron (Toxin, more for each Armor).
// Anchors: the plate hangs from the foe's collar along its body; the jar is placed FROM his two hands; the stream runs
// from the jar's own mouth (its image point through the jar's placement) to a point of the plate's own image; every
// run and rivet is given in the plate's pixels (read off el_work/grid_el_strip_the_plate.jpg) and mapped through the
// plate's placement, so the ink follows the ridge, the seam and the rivets as drawn.
// Layers: foe; plate; hero; jar; his two hands over it; the stream; the runs, pool and bubbles on the plate; fume.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), S = require('../surf'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_gall_ink', C = hy.card(id, { land: [780, 260], course: 'toxin' });
  P.inkDefs(C);
  const F = hy.foe(C, 'stand', { at: [912, 608], h: 500 });
  const hip = [912, 608 - 200 * F.s], axv = [hip[0] - F.collar[0], hip[1] - F.collar[1]], prot = Math.atan2(-axv[0], axv[1]) * 180 / Math.PI;
  const pip = [387, 60], pcp = [F.collar[0] - 2, F.collar[1] + 6], ps = Math.hypot(axv[0], axv[1]) * 1.05 / 980, PA = q => P.pinAt(pip, pcp, prot, ps, q);
  EL.pin(C, 'el_strip_the_plate', pip, pcp, prot, ps, { filter: 'url(#fig)' });
  const land = PA([300, 600]);
  // the hero: the far arm up and forward with the jar's neck in its fist, the near palm under the jar's belly
  const sc = 1.35, at = [470, 640], o = { hide: ['sign', 'book'], hand: 'hand_f' };
  let pose = { torso: 0, head: 6, thigh_n: -22, shin_n: 26, thigh_f: 20, hand_f: -30, hand_n: 30 };
  const rf = EL.reachPt(C, pose, at, sc, o, '_f', R0 => R0.grip(), [land[0] - 128, land[1] - 104], { sh: [-150, -60], el: [0, 60] });
  const rn = EL.reachPt(C, rf.pose, at, sc, o, '_n', R0 => R0.palm(), [rf.q[0] - 24, rf.q[1] + 76], { sh: [-90, 0], el: [10, 120] });
  pose = rn.pose;
  const R = EL.hero(C, pose, at, sc, o), g = R.grip(), pm = R.palm();
  // the jar from his hands: neck in the fist, the underside of its belly on the palm (so it is tipped well over)
  const nI = [462, 140], uI = [770, 690], js = Math.hypot(pm[0] - g[0], pm[1] - g[1]) / Math.hypot(uI[0] - nI[0], uI[1] - nI[1]), ja = (Math.atan2(pm[1] - g[1], pm[0] - g[0]) - Math.atan2(uI[1] - nI[1], uI[0] - nI[0])) * 180 / Math.PI;
  const J = q => P.pinAt(nI, g, ja, js, q), lip = J([566, 52]), m1 = J([520, 60]), ml = Math.hypot(lip[0] - m1[0], lip[1] - m1[1]), d0 = [(lip[0] - m1[0]) / ml, (lip[1] - m1[1]) / ml];
  P.ground(C, 430, 190, 606);
  R.put();
  EL.pin(C, id, nI, g, ja, js, { filter: 'url(#fig)' });
  R.over(['hand_f', 'hand_n']);
  // the stream: over the mouth's lower lip, out a little and down onto the plate
  const G = { body: '#7a9a2a', lit: '#d8e88a', dark: '#26360a' };
  EL.glow(C, land, 90, 'toxin', 0.6);
  EL.pour(C, lip, land, Math.max(9, 60 * js), G, { d0: [Math.max(0.5, d0[0]), Math.max(0.1, d0[1])], splash: false, drops: 3, seed: 2 });
  // on the plate: the splash where it lands, one run down beside the ridge into the waist seam, the seam filling
  // toward the side, two drips off it onto the tassets
  const run = (pts, w0, w1, seed) => EL.ribbon(C, pts.map(PA), t => (w0 + (w1 - w0) * t) * ps / 0.24, G, { seed, streaks: 2, twist: [] });
  run([[300, 600], [330, 690], [366, 770], [392, 836]], 8, 5, 1);
  run([[398, 840], [320, 856], [230, 846], [160, 812]], 6.5, 4, 5);
  run([[196, 838], [192, 872], [188, 896]], 4.5, 3, 2); run([[330, 852], [336, 892], [332, 922]], 4, 2.5, 4);
  EL.crown(C, land, 24, G, [-0.6, -0.8], 3);
  // the rivets it has reached: bubbles of different sizes crowding each, fume lifting off
  for (const [q, n] of [[[188, 889], 5], [[163, 950], 3]]) { const p = PA(q); EL.glow(C, p, 30, 'toxin', 0.7);
    for (let i = 0; i < n; i++) { const r = [6.5, 4, 2.8, 5, 3.4][i], a = i * 2.3 + q[0], b = [p[0] + Math.cos(a) * (4 + i * 3), p[1] + Math.sin(a) * (3 + i * 2) - 2]; C.raw(`<circle cx="${f(b[0])}" cy="${f(b[1])}" r="${f(r)}" fill="#b8cc5a" fill-opacity="0.85" stroke="#1e2a08" stroke-width="1.4"/><path d="M${f(b[0] - r * 0.55)},${f(b[1] - r * 0.1)}a${f(r * 0.6)},${f(r * 0.6)} 0 0,1 ${f(r * 0.5)},${f(-r * 0.5)}" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.85"/>`); }
    P.puffs(C, [p[0] - 6, p[1] - 10], 70, { w: 16, n: 4, drift: -0.3, col: '#d8dcb0', shade: '#4a5020', op: 0.5, curls: 0 }); }
  return C.svg();
};
