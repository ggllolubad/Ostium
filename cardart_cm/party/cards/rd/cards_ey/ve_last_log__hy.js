'use strict';
// Last Log (exhaust set, Vessel, Hearth). Chain: the fire has burnt down to ash; one log was left on it -> the Hearth
// Vessel has pulled that last log off the fire by its unburnt end and brings it down two-handed -> its burning end
// lands on a foe's hood, embers streaming off it along the swing and bursting where it strikes (a hit that grows
// steeply with the exhausted pile: the ash heap is what the rest of the fire became).
// Anchor: the log (its own line). Both her fists are solved onto it; the foe is placed from the log's burning end
// (its hood under the end); the ember trail follows the arc the end has travelled round her fists.
// Layers: the ash heap behind her -> the foe -> the ember trail -> her -> the log -> her fists again over the log ->
// flame on the burnt end -> the strike: sparks and coals thrown off, the fire's light on the foe.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), Y = require('../parts_ey'), { hy, f } = K;
const DBG = process.env.EY_DBG;
module.exports = () => {
  const C = hy.card('ve_last_log', { land: [760, 220] }); P.inkDefs(C); Y.defs(C);
  const a = [440, 372], b = [764, 262], lg = { w0: 34, w1: 56, burn: 0.46, seed: 3 }, onL = t => Y.lerp(a, b, t), ld = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
  const cd = 1, grip = { view: 'back', sq: 0.72, curls: [1.0, 1.05, 1.1, 1.1], spread: 0, thumb: [0.3, 0.7], cdir: cd }, uv = [0.6, 0.12 * cd];
  const o = { at: [318, 402], scale: 1.0, rot: 0, hide: ['nimbus', 'sleeve_f', 'sleeve_n', 'stack_water', 'stack_toxin', 'stack_fire', 'stack_frost', 'stack_lightning', 'stack_void'], hands: { n: grip, f: grip } };
  const bf = Y.reachAim({ torso: 12, head: 8 }, o, 'f', onL(0.31), ld + 90, { uv, sh: [-120, 30], el: [-150, 150] });
  const bn = Y.reachAim(bf.pose, o, 'n', onL(0.09), ld + 90, { uv, sh: [-120, 30], el: [-150, 150] });
  const pose = bn.pose, tip = Y.log(Y.blank(), a, b, lg).tip;
  if (DBG) console.warn('  HY x: ' + JSON.stringify({ pose, df: bf.d, dn: bn.d, ld, tip }));
  // what is left of the fire, behind her
  S.ashBank(C, -60, 250, 612, 74, { live: 3, peak: 0.45 });
  const F = hy.foeAt(C, 'recoil', 'top', [tip[0] + 34, tip[1] + 6], { h: 450, fit: true, feet: 610 });
  // the arc the burning end has come down: embers and thin smoke left along it
  const arc = hy.swingArc(onL(0.2), tip, 82, 10);
  Y.smoke(C, arc.map(q => [q[0], q[1] - 6]), 22, { op: 0.3 });
  arc.slice(1, -1).forEach((q, i) => { if (i % 2 === 0) S.ember(C, [q[0] + (C.r() - 0.5) * 16, q[1] + (C.r() - 0.5) * 14], 3.5 + i * 0.45, { glow: i > 3 }); else Y.spark(C, [q[0] + (C.r() - 0.5) * 18, q[1] + (C.r() - 0.5) * 14], [(arc[i + 2][0] - q[0]) * 0.3, (arc[i + 2][1] - q[1]) * 0.3], 1.8); });
  P.ground(C, 330, 170, 602, 0.4);
  const R = Y.draw(C, pose, o);
  const Lg = Y.log(C, a, b, lg);
  Y.draw(C, pose, o, { only: ['hand_f'] }); Y.draw(C, pose, o, { only: ['hand_n'] });
  // the burnt end is alight: flames torn back along the swing; the fire's light on the foe's hood
  const cidf = 'll' + C.id_(); C.def(`<clipPath id="${cidf}"><path d="${K.smooth(F.outline, true, 0.75)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cidf})"><circle cx="${f(tip[0] + 24)}" cy="${f(tip[1] + 14)}" r="64" fill="${S.EMBER_HOT}" opacity="0.55" filter="url(#eyb14)"/></g>`);
  for (const [t, W, H] of [[0.66, 44, 62], [0.82, 54, 84], [0.95, 46, 70]]) { const q = Lg.top(t); Y.fire(C, [q[0], q[1] + 12], W, H, { n: 3, drift: -0.75, bare: t < 0.9 }); }
  // the strike: coals and sparks knocked off the end against the hood
  for (const [an, d, rad] of [[-70, 44, 6], [-28, 62, 5], [12, 54, 6.5], [-104, 58, 4.5], [40, 36, 4]]) { const q = [tip[0] + 12 + Math.cos(an * Math.PI / 180) * d, tip[1] + Math.sin(an * Math.PI / 180) * d]; S.ember(C, q, rad, { glow: true }); }
  for (const [an, d, l] of [[-52, 34, 20], [-12, 46, 22], [-88, 40, 18], [26, 56, 16], [-34, 78, 14], [-120, 66, 14], [4, 84, 12]]) { const u = [Math.cos(an * Math.PI / 180), Math.sin(an * Math.PI / 180)]; Y.spark(C, [tip[0] + 12 + u[0] * (d + l), tip[1] + u[1] * (d + l)], [u[0] * l, u[1] * l], 2.2); }
  if (DBG) for (const q of [a, b, tip, onL(0.1), onL(0.34), F.top, F.head]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="3" fill="#0ff"/>`);
  return C.svg();
};
