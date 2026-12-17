'use strict';
// Inkhorn. Close on the hands. Chain: the elementalist holds his inkhorn of water ink up in his fist, its mouth wet -> with two fingers he
// has drawn two strokes down the foe's breast, one after the other -> the first, water, is already laid; the second, fire
// (the course he has just turned to), is wet and glowing and still under his fingertip -> two colours side by side.
// Anchors: the foe is placed FROM his fingertip; both strokes are set from it and clipped to the cloak; the horn lies in his
// far fist along the fist's axis. Layers: foe; strokes; hero; horn; his fist over it; the wet on his fingertips.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_second_ink', C = hy.card(id, { land: [640, 300], course: 'fire' });
  P.inkDefs(C);
  const o = { hide: ['sign', 'book'] }, sc = 2.2, base = { torso: 14, head: -2, upperarm_n: -64, forearm_n: 84, hand_n: 34, upperarm_f: -40, forearm_f: -50, thigh_n: -30, shin_n: 32, thigh_f: 24 };
  // the camera close, chest up: the index fingertip set at a chosen point
  const t0 = EL.hero(C, base, [0, 0], sc, o).tipOf('index'), at = [570 - t0[0], 300 - t0[1]], pose = EL.aimFar(C, base, at, sc, -80, o);
  const R = EL.hero(C, pose, at, sc, o), tip = R.tipOf('index'), mid = R.tipOf('middle');
  const F = EL.foeOn(C, 'stand', [tip[0] + 2, tip[1]], 0.66, { h: 560, feet: 620 });   // placed FROM his fingertip: it lies on the foe's breast, room for the first stroke beside it
  // the two strokes, dragged down the breast: water first (to the left, laid), fire second (right, under the finger)
  EL.inFoe(C, F, () => { EL.inkStroke(C, [[tip[0] - 50, tip[1] - 70], [tip[0] - 58, tip[1] + 20], [tip[0] - 50, tip[1] + 120], [tip[0] - 56, tip[1] + 190]], 34, 'water', { drips: 2 });
    EL.glow(C, [tip[0] + 4, tip[1] + 60], 90, 'fire', 0.75);
    EL.inkStroke(C, [[tip[0] + 10, tip[1] + 200], [tip[0] + 8, tip[1] + 110], [tip[0] + 4, tip[1] + 40], [tip[0] + 2, tip[1] + 6]], 34, 'fire', { tail: false, drips: 1 }); });
  R.put();
  // the inkhorn in his far fist, mouth up, the water ink at its lip
  const ax = R.gripAxis(0), g = R.grip(), gI = [182, 560], mI = [165, 80], s = 0.125 * sc / 1.1, a = Math.atan2(ax[1], ax[0]) * 180 / Math.PI - Math.atan2(mI[1] - gI[1], mI[0] - gI[0]) * 180 / Math.PI;
  EL.pin(C, id, gI, g, a, s, { filter: 'url(#fig)' });
  R.over(['hand_f']);
  // his fingertips wet with the two inks: the middle with water, the index with fire
  EL.inkBlot(C, mid, 7, 'water', { runs: 0 });
  EL.inkBlot(C, tip, 8, 'fire', { runs: 0 });
  return C.svg();
};
