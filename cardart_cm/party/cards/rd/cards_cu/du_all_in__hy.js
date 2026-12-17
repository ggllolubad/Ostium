'use strict';
// All In (Duelist; Deal 10, adds an Overreach). Chain: a foe raises its cleaver -> under the raised arm its guard is
// gone -> the duelist throws everything into one flying lunge: body stretched flat, rear foot off the floor, his
// other arm flung back and his own side wide open -> the rapier goes in under the arm and its point stands out of
// the foe's back. Wide.
// Anchor: the rapier (solved level at the foe's middle); the foe is placed FROM the blade (its front edge at the
// blade's height a set distance short of the point), so the point comes out of its back.
// Layers: floor -> him (blade included) -> the foe over the blade's middle -> the wound and a glint at the exit.
const K = require('../r2kit'), P = require('../r2parts'), Du = require('../parts_du'), { hy, f } = K;
const FL = 586;
module.exports = () => {
  const C = hy.card('du_all_in', { land: [760, 330] });
  const base = { torso: 58, head: -44, thigh_n: -60, shin_n: 60, thigh_f: 50, shin_f: 10, upperarm_f: -90, forearm_f: -100, cape: -50 };
  let o = { at: [380, 360], scale: 0.98, hide: ['dagger'] };
  const pr = hy.heroProbe(C, 'duelist', base, o);
  o = Object.assign({}, o, { at: [o.at[0], o.at[1] + FL - (pr.J('foot_n')[1] + 22)] });
  // the sword arm: blade level and straight on from the shoulder, at the foe's middle
  let best = null;
  for (let u = -110; u <= 10; u += 3) for (let a = -40; a <= 40; a += 3) { const p = Object.assign({}, base, { upperarm_n: u, forearm_n: a }), R = hy.heroProbe(C, 'duelist', p, o), t = R.tip('rapier'), g = R.J('rapier');
    const d = Math.abs(t[1] - 372) + Math.abs(Math.atan2(t[1] - g[1], t[0] - g[0]) * 180 / Math.PI - 6) * 2 + Math.abs(a) * 0.4 - (t[0] - g[0]) * 0.05; if (!best || d < best.d) best = { d, p }; }
  const R = hy.heroProbe(C, 'duelist', best.p, o), tip = R.tip('rapier'), hilt = R.J('rapier');
  const u = [(tip[0] - hilt[0]), (tip[1] - hilt[1])], L = Math.hypot(...u);
  const entry = [tip[0] - u[0] / L * 118, tip[1] - u[1] / L * 118];
  // floor
  C.raw(`<path d="M0,${FL}L1120,${FL}L1120,612L0,612z" fill="#4a3826" opacity="0.7"/><path d="M0,${FL}L1120,${FL}" stroke="#a08460" stroke-width="3" opacity="0.6"/>`);
  P.ground(C, o.at[0] + 20, 380, FL + 3, 0.5);
  K.lit(C, () => R.draw());
  // the foe, its cleaver up, its front edge where the blade goes in
  const F = Du.foeEdgeAt(C, 'raise', entry[0], entry[1], { h: 470, feet: FL + 8 });
  P.ground(C, entry[0] + 90, 200, FL + 3, 0.45);
  // the wound where the blade goes in: a dark wet mark and a bead running
  P.blood(C, [entry[0] + 6, entry[1] + 4], 11, { runs: 1, run: 40, fleck: 2 });
  console.error('  all in: tip', tip.map(Math.round), 'hilt', hilt.map(Math.round), 'entry', entry.map(Math.round), JSON.stringify(best.p), 'head', R.bbox('head').map(Math.round), 'feet', R.J('foot_n').map(Math.round), R.J('foot_f').map(Math.round), 'foe x', Math.round(Math.min(...F.outline.map(q => q[0]))), Math.round(Math.max(...F.outline.map(q => q[0]))));
  return C.svg();
};
