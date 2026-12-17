'use strict';
// Bright Margin. Mid shot: the elementalist stoops low at the left, the ink pot on his near palm at his hip, his far arm
// reaching down to the foe's hem with the brush.
// Chain (the flavour: "Brother Lucan illuminates the margins. This scholar illuminates foes."): the foe is his page ->
// high on its breast he has painted an illuminated capital (a square frame of the four inks, interlaced, his course's
// rune inside it, no gold: not holy) -> from it a margin border runs down the cloak's front edge in four lengths, one
// under another (fire, toxin, void, water), with curling tendrils thrown off it -> he lays the last length's last
// stroke at the hem with the brush loaded from the pot -> with the fourth course the whole margin blazes bright and
// sears the cloak (Deal 3; four courses on the target: vigour next round): smoke lifts off the strokes, the foe flinches.
// Anchors: the foe is placed first; the capital and margin are points of its own silhouette (EL.onFoe / foeFront, inside
// it, clipped to it with EL.inFoe); the brush's point is the foot of the margin; the far arm is solved so the brush
// runs along the fist's axis to that point (EL.holdTo); the pot sits on his measured palm; the margin's light falls on
// his face and arm from the margin's own points.
// Layers: foe; scorch and glow on the cloak; margin strokes (clipped to the cloak); capital; tendrils; smoke; hero; his
// light; pot; brush; his fist over the brush.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), S = require('../surf'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const id = 'el_bright_margin', C = hy.card(id, { land: [700, 300], course: 'water' });
  P.inkDefs(C);
  const floor = 596;
  const F = hy.foe(C, 'stand', { at: [760, floor], h: 500 });
  const mg = EL.foeFront(F, 0.66, 0.06, 14, 0.12), tipP = mg[mg.length - 1];
  console.warn('margin ' + JSON.stringify(mg.map(q => q.map(Math.round))));
  // the hero stooping
  const o = { hide: ['sign', 'book'] }, sc = 1.1, at = [300, 420], ang = 70, Lb = 100;
  let pose = { torso: 36, head: 16, thigh_n: -6, shin_n: 6, thigh_f: 8, hand_n: 40 };
  pose = EL.reachFine(C, pose, at, sc, o, '_n', R0 => R0.palm(), [at[0] + 40, at[1] + 10], { sh: [-80, 40], el: [0, 130] }).pose;
  const H = EL.holdTo(C, pose, at, sc, o, tipP, Lb, ang); pose = H.pose;
  const R = H.R, g = H.g, Lg = Math.hypot(tipP[0] - g[0], tipP[1] - g[1]);
  console.warn('brush aim off ' + Math.round(H.aimOff) + ' deg, grip off ' + Math.round(H.off) + ' shin ' + R.bbox('shin_n').map(Math.round) + ' pose ' + JSON.stringify(pose));
  R.put();
  const axT = [(tipP[0] - g[0]) / Lg, (tipP[1] - g[1]) / Lg];
  EL.brush(C, g, axT, Lg - 38, { back: 40, w: 4.8, hair: 28, ink: 'water' });
  R.over(['hand_f']);
  C.raw(`<path d="${CK.pathD(mg, false)}" stroke="#ff0" stroke-width="3" fill="none"/>`);
  return C.svg();
};
