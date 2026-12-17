'use strict';
// Find the Gap. Chain: a foe lifts its cleaver high to strike -> lifting it opens a gap under its arm -> the duelist is
// already darting in low and fast (the rush of his lunge streaks out behind him: Momentum) -> the point of his
// stiletto, the card's own ring-hilted blade in his fist, slips into that gap and rests on the foe's side under the arm,
// a glint where it touches: the place is found and marked (Mark), no blow struck yet.
// Anchor: the stiletto's point (from his fist along the hand's axis). The foe is placed FROM the point (D.foeTo: its
// side under the raised arm meets it). Layers: rush streaks, foe, stiletto, hero (fist over the grip), catch-light.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_find_the_gap', { land: [700, 300] });
  const pose = { torso: 30, head: -24, thigh_n: -70, shin_n: 75, thigh_f: 40, shin_f: 0, upperarm_n: -62, forearm_n: -4, hand_n: -22, upperarm_f: -20, forearm_f: -150, cape: -40 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [320, 506], scale: 1.04, hide: ['rapier'], hand: 'hand_n' });
  const G = D.grip(R), L = 250, gI = [452, 176], tI = [10, 850], tip = [G.g[0] + G.u[0] * L, G.g[1] + G.u[1] * L];
  // the gap: the armpit, where the raised upper arm leaves the body
  const gap = m => [m.shoulder[0] + 6, m.shoulder[1] + 10];
  P.ground(C, 330, 200);
  // the lunge's rush behind him, low along the floor and the line of his back
  C.streaks({ from: [150, 380], dir: [-1, 0.05], n: 9, len: 220, spread: 220, col: C.pal[3], op: 0.4 });
  // (its cleaver arm a little lower than the pose's own, so the whole blade stays inside the frame)
  const F = D.foeTo(C, 'raise', gap, [tip[0] + 4, tip[1] + 2], { o: { F: [[-126, -484], [-182, -572]] } });
  P.ground(C, F.outline[0][0] + 90, 150);
  K.lit(C, () => { D.hold(C, R, 'n', 'du_find_the_gap', gI, tI, L); R.draw(); });
  // the glint where the point touches
  D.glint(C, tip, 22, -16);
  return C.svg();
};
