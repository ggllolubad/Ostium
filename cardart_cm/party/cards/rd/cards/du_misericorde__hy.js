'use strict';
// Misericorde (hybrid): the hooded executioner over a kneeling foe drives the thin mercy-dagger down through the gap at
// its collar. A small, quick blow: the blade runs on from the forearm, the weight on the front foot, the point in.
const hy = require('../hy');
const P = require('../parts');
module.exports = () => {
  const C = hy.card('du_misericorde', { land: [700, 330] });
  const pose = { torso: 20, head: 24, upperarm_n: -64, forearm_n: 74, hand_n: 4, upperarm_f: 14, forearm_f: -30, thigh_n: -26, shin_n: 24, thigh_f: 24, shin_f: 0, cape: -30 };
  const BL = 140, opts = { scale: 0.88, rot: 4, hide: ['rapier', 'dagger'], hand: 'hand_n', act: 'thrust' };
  const tipOf = R => { const el = R.J('forearm_n'), wr = R.J('hand_n'), d = [wr[0] - el[0], wr[1] - el[1]], L = Math.hypot(d[0], d[1]), u = [d[0] / L, d[1] / L]; return { wr, u, tip: [wr[0] + u[0] * BL, wr[1] + u[1] * BL] }; };
  // the hero stands as tall as the frame allows (the hood's top just inside it), so the blow comes down from above
  let R = hy.heroProbe(C, 'duelist_executioner', pose, Object.assign({ at: [330, 330] }, opts));
  R = hy.heroProbe(C, 'duelist_executioner', pose, Object.assign({ at: [300, 330 + 60 - R.bbox('head')[1]] }, opts));
  const { wr, u, tip } = tipOf(R), n = [-u[1], u[0]], at = k => [wr[0] + u[0] * k, wr[1] + u[1] * k];
  // the kneeling foe sized and placed so its collar, the gap between the hood and the shoulders, takes the point
  const m = hy.foe(C, 'kneel', { at: [0, 0], h: 500, measure: true }), FH = Math.round(500 * (610 - tip[1]) / -m.collar[1]);
  const F = hy.foe(C, 'kneel', { at: [tip[0] - m.collar[0] * FH / 500 + 4, 610], h: FH });
  C.streaks({ from: [wr[0] - u[0] * 150, wr[1] - u[1] * 150], dir: u, n: 7, len: 150, spread: 70, col: C.pal[3], op: 0.35 });
  R.draw();
  // the misericorde: a long, thin, square blade, a small round guard, a wheel pommel showing behind the fist
  const q = (k, w) => [at(k)[0] + n[0] * w, at(k)[1] + n[1] * w], pt = a => a.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' L');
  C.cel(`M${pt([q(-26, -9), q(-46, -11), q(-50, 0), q(-46, 11), q(-26, 9)])}Z`, P.STEEL_D, { w: 3.5 });
  C.cel(`M${pt([q(30, -7), q(BL - 5, -2), tip, q(BL - 5, 2), q(30, 7)])}Z`, P.STEEL, { w: 3.5, light: `M${pt([q(30, -7), q(BL - 5, -2), tip, q(BL - 5, 0), q(30, 0)])}Z` });
  C.cel(`M${pt([q(20, -20), q(30, -20), q(30, 20), q(20, 20)])}Z`, P.STEEL_M, { w: 3.5 });
  hy.hit(C, [tip[0] - u[0] * 6, tip[1] - u[1] * 6], 90, u, { on: F });
  return C.svg();
};
