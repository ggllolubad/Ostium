'use strict';
// Final Judgment. Chain: the foe lies felled at the duelist's feet, in front of him -> he stands over it and drives his
// rapier point straight down into its back, both his weight and his gathered speed behind it (Finisher: Execute, more for each
// Momentum spent) -> the bell (the card's own) hanging from its beam above tolls for it: its clapper swung, rings of
// sound going out from its mouth.
// Anchor: the rapier in his fist (rig grip and tip) and the fallen foe's own outline (D.foePoly, measured before it is
// drawn). The foe is placed FROM the blade: its under side on the floor line, the middle of its back under the point.
// Layers: bell and its sound, floor shadows, hero, fallen foe (in front of his feet), his fist and the blade above the
// body again, blood at the entry.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_final_judgment', { land: [620, 420] });
  // the bell on its beam, top right
  const id = 'du_final_judgment', M = K.meta(id), bh = 230, bs = bh / M.h, bat = [830, bh / 2 + 14];
  const mouth = P.pinAt([M.w / 2, M.h / 2], bat, 0, bs, [700, 880]);
  for (const [r, op, w] of [[110, 0.7, 9], [160, 0.48, 7], [212, 0.3, 5]]) for (let k = 0; k < 2; k++) { const a0 = 0.35 + k * 1.55 + C.r() * 0.15, a1 = a0 + 0.7, pts = []; for (let i = 0; i <= 8; i++) { const t = a0 + (a1 - a0) * i / 8; pts.push([mouth[0] + Math.cos(t) * r * 1.3, mouth[1] + Math.sin(t) * r * 0.5]); } P.dry(C, pts, w, C.pal[3], { dry: 0.9, op, bristles: 4, body: false }); }
  K.lit(C, () => D.pin(C, id, [M.w / 2, M.h / 2], bat, 0, bs, { filter: 'url(#fig)' }));
  // the felled foe lies flat on the floor in front of his feet, hood toward the bell, one arm flung out past its head;
  // its own outline is measured first (drawn at the origin): it is set down with its under side on the floor line and
  // the middle of its back under his blade
  const pose = { torso: 16, head: 26, upperarm_n: -50, forearm_n: 4, hand_n: 70, upperarm_f: -100, forearm_f: 0, thigh_n: -40, shin_n: 50, thigh_f: 10, shin_f: 20, cape: -20 };
  const fo = { h: 470, flip: true }, m = hy.foe(C, 'fallen', Object.assign({ at: [0, 0], measure: true }, fo)), pg0 = D.foePoly(m), floor = 604, fy = floor - Math.max(...pg0.map(q => q[1]));
  const O0 = { at: [400, 420], scale: 1.0, hide: ['dagger', 'upperarm_f', 'forearm_f', 'hand_f'] }, R0 = hy.heroProbe(C, 'duelist', pose, Object.assign({ hand: 'hand_n' }, O0)), g0 = R0.J('rapier'), t0 = R0.tip('rapier');
  // the blade goes in at the middle of its back: the foe is slid along the floor until its chest is under the blade,
  // and he stands just far enough down the card that his point is a hand's breadth inside its back
  const backY = x => D.crossX(pg0, x)[0] + fy, cx = m.chest[0], ey = backY(cx), dy = Math.max(0, ey + 22 - t0[1]);
  const O = Object.assign({}, O0, { at: [O0.at[0], O0.at[1] + dy] }), R = hy.heroProbe(C, 'duelist', pose, Object.assign({ hand: 'hand_n' }, O)), g = R.J('rapier'), tip = R.tip('rapier');
  const t = (ey - g[1]) / (tip[1] - g[1]), entry = [g[0] + (tip[0] - g[0]) * t, ey], fx = entry[0] - cx;
  P.ground(C, 390, 170); P.ground(C, fx + (Math.min(...pg0.map(q => q[0])) + Math.max(...pg0.map(q => q[0]))) / 2, 300, 606, 0.5);
  K.lit(C, () => R.draw());
  const F = hy.foe(C, 'fallen', Object.assign({ at: [fx, fy] }, fo));
  // his fist, forearm and the blade above the body again, in front of it; the blade ends where it enters the back
  const cid = 'fj' + C.id_(); C.def(`<clipPath id="${cid}"><path d="M0,0L1120,0L1120,${f(ey + 5)}L0,${f(ey + 5)}Z"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cid})">`); K.lit(C, () => D.only(C, 'duelist', pose, O, ['rapier', 'hand_n', 'forearm_n'])); C.raw('</g>');
  // the blood where it goes in: welling round the blade and running down over the curve of its back
  P.blood(C, [entry[0] + 3, ey + 9], 11, { runs: 0, fleck: 3 });
  D.bloodRun(C, [[entry[0] + 9, ey + 12], [entry[0] + 16, ey + 30], [entry[0] + 17, ey + 54]], 7, 4.4); D.bloodRun(C, [[entry[0] - 7, ey + 13], [entry[0] - 12, ey + 28], [entry[0] - 12, ey + 40]], 5.5, 3.6);
  return C.svg();
};
