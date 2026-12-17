'use strict';
// Sulphur Match. Stooping, the arm out low. Chain: the slow match lies in a loose heap on the floor, its tail rising to the
// elementalist's fist, its end smouldering -> he holds the lit end to the foe, whose cloak sweats green poison (toxin ink
// oozing down it) -> where the match touches the poison it goes up in one bright bloom of flame (Combust: fire on
// toxin, more damage, and Volatile Fire).
// Anchor: the match's lit end, measured from his fist. Layers: foe, its sweat (clipped to it), hero, cord heap and tail,
// his fist over the cord, the bloom.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), FX = require('../../element_fx'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_sulphur_match', C = hy.card(id, { land: [700, 380], course: 'fire' });
  P.inkDefs(C);
  const pose = Object.assign({ torso: 22, head: -10, upperarm_f: -50, forearm_f: 6, thigh_n: -44, shin_n: 56, thigh_f: 34, shin_f: 10 }, EL.HANG);
  const o = { hide: ['sign', 'book'], hand: 'hand_f' }, ps = EL.aimFar(C, pose, [230, 500], 1.0, -10, o);
  const R = EL.hero(C, ps, [230, 500], 1.0, o), g = R.grip(), ax = R.gripAxis(0);
  // the match: the coil lying on the floor at his feet (the cut-out's coil), its tail carried up as cord into his fist and
  // out past his thumb to the smouldering end
  const ax0 = R.gripAxis(0), tip = [g[0] + ax0[0] * 70, g[1] + ax0[1] * 70], cs = 0.3, coilAt = [g[0] - 150, 520];
  const Ci = q => P.pinAt([790, 580], coilAt, 0, cs, q);
  // the foe, its cloak sweating poison: green ooze running down it; the lit end touching it
  // (the foe is placed FROM the lit end: the ember lies just inside its front edge; the sweat is set on its measured body
  // and clipped to its cloak)
  const F = EL.foeOn(C, 'recoil', [tip[0] + 8, tip[1] + 4], 0.05, { h: 480 });
  EL.inFoe(C, F, () => { for (const [v, u, r] of [[0.74, 0.3, 12], [0.6, 0.55, 14], [0.5, 0.2, 11], [0.36, 0.42, 15], [0.24, 0.24, 12]]) EL.inkBlot(C, EL.onFoe(F, v, u), r, 'toxin', { runs: 1 + (r % 2) }); });
  P.ground(C, 280, 150, 600);
  R.put();
  // the heap of slow match on the floor: loose, overlapping loops of twisted cord, each its own size and tilt, one
  // length running off behind his foot; from the heap the cord rises into his fist and out past his thumb to the lit end
  const heap = [], hc = [coilAt[0] + 30, 566]; let ang = 0;
  heap.push([hc[0] - 210, 600]); heap.push([hc[0] - 120, 590]);
  for (let i = 0; i < 26; i++) { ang += 0.62 + C.r() * 0.25; const rx = 70 + Math.sin(i * 0.9) * 22 + C.r() * 14, ry = 18 + C.r() * 8; heap.push([hc[0] + Math.cos(ang) * rx + i * 1.5, hc[1] + Math.sin(ang) * ry - (i % 7 === 0 ? 6 : 0)]); }
  const hEnd = heap[heap.length - 1];
  K.lit(C, () => EL.cord(C, [...heap, [hEnd[0] + 30, hEnd[1] - 60], [g[0] - ax0[0] * 60 + 10, g[1] - ax0[1] * 60 + 20], [g[0] - ax0[0] * 20, g[1] - ax0[1] * 20], g, tip], 7));
  R.over(['hand_f']);
  // the bloom: the poison catching where the ember touched it, one bright burst of flame with green at its root
  EL.glow(C, tip, 160, 'fire', 0.95);
  C.raw(FX.impact(C.r, 'fire', [tip[0] + 60, tip[1] - 40], 76, { dir: [0.6, -1] }));
  EL.glow(C, [tip[0] + 20, tip[1] + 10], 60, 'toxin', 0.7);
  EL.ember(C, tip, 7);
  return C.svg();
};
