'use strict';
// Reed Pen. Close on the hand: only his forearm, closed far fist and the pen enter from the left (his head and body
// are wholly out of the frame: the camera is pulled in past them).
// Chain: the elementalist holds the reed pen in his fist, close above the nib, nib on the foe's breast -> across the
// fire ink already brushed there he draws a fresh stroke of water ink -> where the two strokes cross the inks meet
// (Conjoin): fire and water scald, and steam boils up off the crossing alone (Scald).
// Anchors: the pen lies along his far fist's own axis, the fist closed on it a hand's breadth above the nib (the pen's
// image points through that placement give the nib); the foe is placed FROM the nib; both strokes are clipped to its
// cloak. Layers: foe; strokes; hero; pen; his fist over it; flash and steam.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const id = 'el_conjoin', C = hy.card(id, { land: [640, 280], course: 'water' });
  P.inkDefs(C);
  const sc = 3.0, o = { hide: ['sign', 'book'], hand: 'hand_f', hmin: -150, hmax: 150 }, base = Object.assign({ torso: 0, head: 0, upperarm_f: -70, forearm_f: 60, thigh_n: 6, shin_n: 8, thigh_f: 20 }, EL.HANG);
  // the fist set at a chosen point; the body out of the frame to the left
  const g0 = EL.hero(C, base, [0, 0], sc, o).grip(), at = [332 - g0[0], 392 - g0[1]], pose = EL.aimFar(C, base, at, sc, -152, o, 0);
  const R = EL.hero(C, pose, at, sc, o), g = R.grip(), ax = R.gripAxis(0), d = [-ax[0], -ax[1]];
  // the pen: image grip point a little above the nib, its nib on along the fist's axis
  const gI = [236, 524], nI = [12, 738], s = 0.27 * sc / 2.4, a = Math.atan2(d[1], d[0]) * 180 / Math.PI - Math.atan2(nI[1] - gI[1], nI[0] - gI[0]) * 180 / Math.PI, T = q => P.pinAt(gI, g, a, s, q), nib = T(nI);
  const F = EL.foeOn(C, 'stand', [nib[0] + 8, nib[1]], 0.04, { h: 560 });   // the foe is placed FROM the nib: it rests just inside its front edge
  const cr = [nib[0] + 74, nib[1] - 30];
  EL.inFoe(C, F, () => { EL.inkStroke(C, [[cr[0] - 50, cr[1] - 104], [cr[0] - 24, cr[1] - 46], [cr[0] + 2, cr[1] + 6], [cr[0] + 20, cr[1] + 70], [cr[0] + 50, cr[1] + 112]], 30, 'fire', { drips: 1 });
    // the fresh water stroke, drawn from up and right down to the nib, crossing it
    EL.inkStroke(C, [[cr[0] + 100, cr[1] - 66], [cr[0] + 54, cr[1] - 26], [cr[0] + 4, cr[1] + 4], [nib[0] + 6, nib[1] + 2]], 28, 'water', { tail: false, drips: 1 }); });
  R.put();
  EL.pin(C, id, gI, g, a, s, { filter: 'url(#fig)' });
  R.over(['hand_f']);
  // the meeting: a hot flash at the crossing and steam boiling up off it (kept clear of the foe's eyes)
  C.glow(cr[0], cr[1], 60, '#ffd8a0', 0.6);
  P.puffs(C, [cr[0] + 14, cr[1] - 18], 190, { w: 50, n: 6, drift: 0.75, col: '#eef0ec', shade: '#7a8a96', op: 0.85, curls: 0 });
  return C.svg();
};
