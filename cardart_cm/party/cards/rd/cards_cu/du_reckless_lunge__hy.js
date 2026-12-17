'use strict';
// Reckless Lunge (Duelist; Deal 6, Momentum, adds an Overreach). Chain: he lunged and did not stop -> he has run on
// past the foe, mid-stride, still going -> his sword arm trails straight back behind him and the rapier is still
// through the foe, its point standing out of the far side -> the foe still faces where he was; his cape streams back
// and his balance is all forward (nothing covers him now). Wide.
// Anchor: the rapier (his trailing arm solved so the blade runs level back at the foe's middle); the foe is placed FROM
// the blade so the point stands out of its far side. Layers: floor -> foe -> him (blade over the foe) -> the foe's near
// half again over the blade's middle -> the wound and a glint on the point.
const K = require('../r2kit'), P = require('../r2parts'), Du = require('../parts_du'), { hy, f } = K;
const FL = 586;
module.exports = () => {
  const C = hy.card('du_reckless_lunge', { land: [420, 320] });
  const base = { torso: 26, head: -10, thigh_n: -50, shin_n: 40, thigh_f: 10, shin_f: 60, upperarm_f: -70, forearm_f: -60, cape: -60 };
  let o = { at: [720, 360], scale: 0.98, hide: ['dagger'] };
  const pr = hy.heroProbe(C, 'duelist', base, o);
  o = Object.assign({}, o, { at: [o.at[0], o.at[1] + FL - (pr.J('foot_n')[1] + 22)] });
  // the trailing sword arm: blade level, pointing straight back, at the foe's middle
  let best = null;
  for (let u = 0; u <= 120; u += 3) for (let a = -60; a <= 60; a += 3) { const p = Object.assign({}, base, { upperarm_n: u, forearm_n: a }), R = hy.heroProbe(C, 'duelist', p, o), t = R.tip('rapier'), g = R.J('rapier');
    const ang = Math.atan2(t[1] - g[1], t[0] - g[0]) * 180 / Math.PI, d = Math.abs(t[1] - 380) + Math.abs(Math.abs(ang) - 176) * 2 + Math.abs(a) * 0.3 + t[0] * 0.05; if (!best || d < best.d) best = { d, p }; }
  const R = hy.heroProbe(C, 'duelist', best.p, o), tip = R.tip('rapier'), hilt = R.J('rapier');
  C.raw(`<path d="M0,${FL}L1120,${FL}L1120,612L0,612z" fill="#4a3826" opacity="0.7"/><path d="M0,${FL}L1120,${FL}" stroke="#a08460" stroke-width="3" opacity="0.6"/>`);
  P.ground(C, o.at[0], 300, FL + 3, 0.5);
  K.lit(C, () => R.draw());
  // the foe, still facing where he came from, drawn over the blade's middle so the blade runs INTO it: its near (left)
  // edge a little short of the point, its back edge short of his fist
  const F = Du.foeEdgeAt(C, 'doubled', tip[0] + 40, tip[1], { h: 450, feet: FL + 8 });
  P.ground(C, tip[0] + 110, 190, FL + 3, 0.45);
  const fx = F.outline.map(q => q[0]), x0 = Math.min(...fx), x1 = Math.max(...fx);
  P.blood(C, [x1 - 20, tip[1] + 6], 10, { runs: 1, run: 34, fleck: 2 });
  P.blood(C, [x0 + 20, tip[1] + 4], 8, { runs: 1, run: 28, fleck: 1 });
  Du.glint(C, tip, 22, -20);
  // the rush of his run streaking back along the floor and his back
  C.streaks({ from: [o.at[0] + 40, 330], dir: [1, -0.02], n: 7, len: 160, spread: 200, col: C.pal[3], op: 0.35 });
  console.error('  reckless: tip', tip.map(Math.round), 'hilt', hilt.map(Math.round), JSON.stringify(best.p), 'foe', Math.round(x0), Math.round(x1), 'head', R.bbox('head').map(Math.round), 'feet', R.J('foot_n').map(Math.round), R.J('foot_f').map(Math.round));
  return C.svg();
};
