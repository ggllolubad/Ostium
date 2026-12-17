'use strict';
// Master's Eye (seen close, head and shoulders). Chain: the duelist's eye goes over the foes' line, one after another
// (his gaze drawn as fine dry-brush lines out from his eye) -> on each foe it finds the weak place and fixes it: a
// glint at the gap under each one's arm or at its throat (Mark every foe) -> where a foe already bleeds, the eye finds
// the wound itself and holds it open (Vulnerable); and his weight is already shifting forward (Momentum).
// Anchor: his eye (rig head box) and each foe's own outline. Layers: foes, wound, hero, gaze lines, catch-lights.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_duellists_eye', { land: [760, 260] });
  const F2 = hy.foe(C, 'stand', { at: [700, 560], h: 360, back: true });
  const F3 = hy.foe(C, 'stand', { at: [1000, 556], h: 330, back: true });
  const F1 = hy.foe(C, 'stand', { at: [860, 612], h: 430 });
  // the near foe bleeds: its wound is what the eye holds
  const w1 = D.onFoe(F1, F1.chest[1] + 20, 0.36); D.gash(C, [[w1[0] - 16, w1[1] - 14], w1, [w1[0] + 12, w1[1] + 16]], 9, { well: false }); D.bloodRun(C, [[w1[0] + 10, w1[1] + 15], [w1[0] + 11, w1[1] + 66]], 7, 4.5);
  const pose = { torso: 8, head: 4, upperarm_n: 14, forearm_n: -30, hand_n: 0, upperarm_f: -100, forearm_f: 0, cape: -10 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [210, 880], scale: 2.6, hide: ['dagger', 'upperarm_f', 'forearm_f', 'hand_f'] });
  K.lit(C, () => R.draw());
  const hb = R.bbox('head'), eye = [hb[0] + (hb[2] - hb[0]) * 0.74, hb[1] + (hb[3] - hb[1]) * 0.42];
  // the weak places, each ON its foe (D.onFoe): the far one's throat, the bleeding one's wound, the last one's side
  // under the arm; a fine line of his gaze runs from his eye to each and a catch-light sits on it
  const marks = [D.onFoe(F2, F2.collar[1] + 8, 0.3), [w1[0] - 2, w1[1]], D.onFoe(F3, F3.shoulder[1] + 26, 0.14)];
  for (const m of marks) { P.dry(C, [[eye[0] + 40, eye[1] + 4], [(eye[0] + m[0]) / 2, (eye[1] + m[1]) / 2 - 6], [m[0] - 10, m[1]]], 3, C.pal[3], { dry: 1, op: 0.45, bristles: 2, body: false, profile: t => 1 - 0.6 * t });
    D.glint(C, m, 17, -14); }
  return C.svg();
};
