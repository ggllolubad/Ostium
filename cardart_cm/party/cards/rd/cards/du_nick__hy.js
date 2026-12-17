'use strict';
// Nick (hybrid): slipping past under the foe's raised cleaver, the bloodletter flicks the rapier's edge backhand across
// the forearm that holds it; the edge ends its arc on the arm and a short fan of drops flies off along the arc.
const hy = require('../hy');
module.exports = () => {
  const C = hy.card('du_nick', { land: [800, 190] });
  const pose = { torso: 22, head: -18, upperarm_n: -100, forearm_n: 12, hand_n: -10, upperarm_f: 0, forearm_f: -10, thigh_n: -66, shin_n: 76, thigh_f: 44, shin_f: 0, cape: -60 };
  const FX = 900, FH = 480, opts = { scale: 0.9, hide: ['dagger'], hand: 'hand_n', act: 'strike', weapon: 'rapier' };
  const m = hy.foe(C, 'raise', { at: [FX, 610], h: FH, measure: true });
  const edgeOf = R => { const h = R.J('hand_n'), t = R.tip('rapier'); return [h[0] + (t[0] - h[0]) * 0.78, h[1] + (t[1] - h[1]) * 0.78]; };
  let R = hy.heroProbe(C, 'duelist_bloodletter', pose, Object.assign({ at: [400, 450] }, opts)), e0 = edgeOf(R);
  R = hy.heroProbe(C, 'duelist_bloodletter', pose, Object.assign({ at: [400 + m.fore[0] - e0[0], 450 + m.fore[1] - e0[1]] }, opts));
  const hand = R.J('hand_n'), tip = R.tip('rapier'), edge = edgeOf(R), d = [tip[0] - hand[0], tip[1] - hand[1]], L = Math.hypot(d[0], d[1]), u = [d[0] / L, d[1] / L];
  hy.foe(C, 'raise', { at: [FX, 610], h: FH });
  R.draw();
  // the nick: a short red line across the forearm where the edge lies, and the drops leaving along the arc's last turn
  const fa = [m.hand[0] - m.elbow[0], m.hand[1] - m.elbow[1]], fl = Math.hypot(fa[0], fa[1]), fu = [fa[0] / fl, fa[1] / fl], fn = [-fu[1], fu[0]];
  C.line(`M${edge[0] + fn[0] * 11},${edge[1] + fn[1] * 11}L${edge[0] - fn[0] * 11},${edge[1] - fn[1] * 11}`, { w: 5, col: '#a01810' });
  // the edge travels round the wrist, a quarter turn on from the blade, and has turned to the right by the end of the
  // arc: the drops leave in a short fan that way and fall as they go
  
  for (let i = 0; i < 8; i++) { const a = -0.14 + ((i * 7) % 5 - 2) * 0.15, r = 44 + i * 28; C.drops([[edge[0] + Math.cos(a) * r, edge[1] + Math.sin(a) * r + i * i * 1.5, 1.2 - i * 0.08]], '#9a160e', { r: 9, dir: [Math.cos(a), Math.sin(a) + i * 0.05] }); }
  return C.svg();
};
