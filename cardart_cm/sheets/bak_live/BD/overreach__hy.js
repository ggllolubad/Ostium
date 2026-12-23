'use strict';
// Overreach (curse token, Duelist). Chain: he has lunged too far -> his front knee has run out past his toe and his
// weight has gone over it, the rear foot dragged off its mark -> the point, driven past where the foe stood, has stuck
// in a floorboard: his sword arm is locked straight down to it -> his other arm flails up behind for balance and his
// whole flank hangs open. No foe: the price is his own exposure. Wide, low.
// Anchor: the floor (y FL); the figure is set so its lower foot stands on it, and the sword arm is solved so the point
// lands on the floor ahead of the front foot. Layers: floor shadow -> crack at the point -> him -> skid dust.
const K = require('../r2kit'), P = require('../r2parts'), Du = require('../parts_du'), U = require('../parts_cu'), { hy, f } = K;
const FL = 562;
module.exports = () => {
  const C = hy.card('overreach', { land: [700, 330] });
  const base = { torso: 44, head: -10, thigh_n: -64, shin_n: 92, thigh_f: 52, upperarm_f: -24, forearm_f: -96, shin_f: 20, cape: -30 };
  let o = { at: [520, 380], scale: 1.0, hide: ['dagger'] };
  // stand him on the floor: the lower of his two feet touches FL
  const pr = hy.heroProbe(C, 'duelist', base, o), lowY = Math.max(pr.J('foot_n')[1], pr.J('foot_f')[1]) + 22;   // the rig's feet have no polygons of their own: the ankle joint, plus the boot
  o = Object.assign({}, o, { at: [o.at[0], o.at[1] + FL - lowY] });
  const pr2 = hy.heroProbe(C, 'duelist', base, o), toe = [pr2.J('foot_n')[0] + 44, FL];
  // the point stuck in the floor ahead of the front foot: solve the sword arm so the rapier's tip lands there
  const want = [toe[0] + 140, FL + 4];
  let best = null;
  for (let u = -60; u <= 60; u += 3) for (let a = -60; a <= 60; a += 3) { const p = Object.assign({}, base, { upperarm_n: u, forearm_n: a }), R = hy.heroProbe(C, 'duelist', p, o), t = R.tip('rapier');
    const d = Math.hypot(t[0] - want[0], t[1] - want[1]) + Math.abs(a) * 0.6; if (!best || d < best.d) best = { d, p, t }; }
  const R = hy.heroProbe(C, 'duelist', best.p, o), tip = R.tip('rapier');
  
  // the floorboards: a plank floor seen low, its boards running away from us, worn pale along the top edge
  const FM = require('../surf').floorFade(C, FL, { col: '#4a3826', op: 0.85, band: 46 }); C.raw(`<g mask="url(#${FM})">`);   // no ruled horizon (Cole, 2026-12-17)
  for (const [y, op] of [[FL + 14, 0.5], [FL + 31, 0.45]]) C.raw(`<path d="M0,${y}L1120,${y + 1}" stroke="#1a120c" stroke-width="2" opacity="${op}"/>`);
  for (const x of [120, 340, 610, 930]) C.raw(`<path d="M${x},${FL + 1}L${x - 8},${FL + 14}M${x + 70},${FL + 15}L${x + 60},${FL + 31}" stroke="#1a120c" stroke-width="2" opacity="0.45"/>`); C.raw('</g>');
  P.crack(C, [tip[0] - 2, tip[1] + 2], [1, 0.08], 70, { w: 5 }); P.crack(C, [tip[0] + 2, tip[1] + 2], [-1, 0.1], 40, { w: 4 });
  P.ground(C, (toe[0] + o.at[0]) / 2, 420, FL + 4, 0.5);
  K.lit(C, () => R.draw());
  // dust off the skidding front foot (the rear one has left the floor)
  const rf = R.J('foot_f'), ff = R.J('foot_n');
  Du.dust(C, [ff[0] + 30, FL - 2], [1, -0.1], { w: 50, h: 40 });
  Du.glint(C, [tip[0], tip[1] - 6], 18, -30);
  console.error('  overreach: tip', tip.map(Math.round), 'want', want, 'err', best.d.toFixed(1), JSON.stringify(best.p), 'at', o.at.map(Math.round), 'head', R.bbox('head').map(Math.round), 'feet', rf.map(Math.round), ff.map(Math.round));
  return C.svg();
};
