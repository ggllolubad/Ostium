'use strict';
// Riptide. Leaning back, hauling hand over hand, one fist high on the rope and the other at his waist. Chain: a pulley block hangs from its hook on a beam -> a rope soaked
// dark with water ink runs over its wheel: one end looped round a back-rank foe's waist, the other end in the
// elementalist's fists -> he hauls, leaning back on it -> the foe is dragged forward off its feet, stumbling, the ink
// running off the rope onto it and dripping (Water, and pulled forward 1).
// Anchors: the block hangs from the beam's hook; the rope's two ends leave the block's own legs (its image points) to his
// fists and to the foe's measured waist; the loop runs from the foe's front edge to its back.
// Layers: beam; block; foe; slack; hero; rope; loop; his hands over the rope; drips; the wet (in the foe).
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_draw_the_tide', C = hy.card(id, { land: [600, 240], course: 'water' });
  P.inkDefs(C);
  // the beam overhead, the block hanging from its hook
  C.cel(poly([[-30, 22], [1150, 8], [1150, 50], [-30, 64]]), '#5a3e24', { w: 4.5, shadow: poly([[-30, 44], [1150, 30], [1150, 64], [-30, 66]]), hatch: 0.3, light: poly([[-30, 24], [1150, 10], [1150, 20], [-30, 34]]) });   // the beam runs out of the frame at both ends
  for (let i = -2; i < 6; i++) C.line(`M${310 + i * 140},${28 + C.r() * 14}C${380 + i * 140},${24 + C.r() * 10} ${430 + i * 140},${34 + C.r() * 10} ${470 + i * 140},${30 + C.r() * 10}`, { w: 1.4, col: '#2a180c', op: 0.55 });
  const s = 0.34, hk = [600, 46], Pb = q => P.pinAt([230, 0], hk, 0, s, q);
  EL.pinPart(C, 'el_draw_the_tide', [230, 0], hk, 0, s, [[0, 0], [454, 0], [454, 772], [0, 772]]);
  const lEnd = Pb([115, 772]), rEnd = Pb([335, 772]);
  // the foe, dragged off its feet toward the pull
  const F = hy.foe(C, 'pulled', { at: [880, 606], h: 470 });
  const wv = 0.4, waist = EL.onFoe(F, wv, 0), wback = EL.onFoe(F, wv - 0.03, 1);   // the loop bites at its waist: from its measured front edge round to its back
  C.streaks({ from: [F.chest[0] + 140, F.chest[1] + 40], dir: [1, 0], n: 5, len: 140, spread: 160, col: C.pal[3], op: 0.4 });
  // the hero, leaning back on the rope, both hands on it
  const o = { hide: ['sign', 'book'], hand: 'hand_f' }, base = { torso: -18, head: -14, upperarm_f: -110, forearm_f: 10, upperarm_n: 0, forearm_n: 70, hand_n: 10, thigh_n: -44, shin_n: 40, thigh_f: 34, shin_f: 10 };
  const pose = EL.aimFar(C, base, [250, 490], 1.0, -60, o), R = EL.hero(C, pose, [250, 490], 1.0, o), g = R.grip(), pm = R.palm();
  P.ground(C, 270, 160, 600);
  const wet = { col: '#2e4e78', dark: '#0a1424' };
  // the same soaked rope where it runs over the wheel: laid along the block's own rope (its centre line read off the
  // cut-out's pixels), so the rope is one colour from his fists to the foe
  EL.cord(C, [[115, 772], [115, 620], [116, 520], [120, 470], [137, 400], [172, 356], [225, 341], [280, 356], [314, 400], [332, 470], [335, 520], [335, 620], [335, 772]].map(Pb), 26 * s, wet);
  // the hauled end's slack: from his hands down behind him to the floor (drawn before him, so his body covers it)
  EL.cord(C, [pm, [pm[0] - 40, pm[1] + 60], [pm[0] - 120, 420], [pm[0] - 170, 590], [pm[0] - 260, 598]], 8, wet);
  R.put();
  // the hauled end from the wheel down to his fists
  EL.cord(C, [lEnd, [(lEnd[0] + g[0]) / 2, (lEnd[1] + g[1]) / 2], g, pm], 8, wet);
  // the other end, taut down to the foe, a loop of it round the foe's waist
  (() => { EL.cord(C, [rEnd, [(rEnd[0] + waist[0]) / 2, (rEnd[1] + waist[1]) / 2], waist], 8, wet);
    EL.cord(C, [[waist[0] - 4, waist[1] - 3], [waist[0] + (wback[0] - waist[0]) * 0.3, waist[1] + 12], [waist[0] + (wback[0] - waist[0]) * 0.7, wback[1] + 14], [wback[0] + 4, wback[1] - 2]], 8, wet); })();
  R.over(['hand_f', 'hand_n']);
  // the ink running off the rope: drips off its belly, and soaking into the foe where the loop bites
  for (const t of [0.3, 0.6]) { const q = [rEnd[0] + (waist[0] - rEnd[0]) * t, rEnd[1] + (waist[1] - rEnd[1]) * t]; C.drops([[q[0], q[1] + 20, 0.5]], '#2a62a4', { r: 6, dir: [0, 1] }); }
  EL.inFoe(C, F, () => { EL.inkBlot(C, EL.onFoe(F, wv - 0.07, 0.3), 20, 'water', { runs: 2 }); EL.inkBlot(C, EL.onFoe(F, wv - 0.06, 0.72), 14, 'water', { runs: 1 }); });
  return C.svg();
};
