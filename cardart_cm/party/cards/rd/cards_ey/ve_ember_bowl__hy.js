'use strict';
// Ember Bowl (exhaust set, Vessel). Chain: what has burnt lies as live coals in a clay bowl -> the Vessel holds the bowl
// out in her far hand and tips it -> the coals pour off its lip and fall on a foe that cowers under them -> the course
// she holds (the lit band on that forearm) goes with them: its colour burns in the bowl, runs in the pour and smokes off
// the foe where the coals land (gives her held stacks to the foe, more with the exhausted pile).
// Anchor: her far hand (measured palm). The bowl is set on the palm, the pour starts at the bowl's lip, and the foe is
// placed from where the pour comes down (its raised hand under the last coal). Layers: foe -> her -> bowl -> her far
// hand again over the bowl's foot -> the lit band -> the falling coals -> coals lying on the foe's arms, their smoke.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), Y = require('../parts_ey'), CK = require('../../card_kit'), { hy, f } = K;
const DBG = process.env.EY_DBG;
module.exports = () => {
  const C = hy.card('ve_ember_bowl', { land: [720, 260] }); P.inkDefs(C); Y.defs(C);
  const hands = { f: { view: 'back', sq: 0.84, curls: [0.2, 0.22, 0.25, 0.3], cdir: 1, spread: 0.07, thumb: [-0.7, 0.3] }, n: { view: 'back', sq: 0.62, curls: [0.16, 0.2, 0.24, 0.28], spread: 0.02 } };
  const base = { torso: 5, head: 3, upperarm_n: 8, forearm_n: -118, hand_n: -34 };
  const o = { at: [310, 474], scale: 1.22, rot: 0, hide: ['nimbus', 'stack_water', 'stack_toxin', 'stack_fire', 'stack_frost', 'stack_lightning', 'stack_void'], hands };
  const tip = 42, best = Y.reachAim(base, o, 'f', [566, 178], tip - 90 + 6, { uv: [0.2, 0], sh: [-110, -30] });
  const pose = best.pose; pose.sleeve_n = -(pose.upperarm_n + pose.forearm_n + pose.torso); pose.sleeve_f = -(pose.upperarm_f + pose.forearm_f + pose.torso);
  const R0 = Y.probe(pose, o), palm = R0.Hd('f', [0.2, 0]);
  // the bowl on the palm, tipped; the pour from its lip: thrown a little forward, then falling
  const bs = 0.86, B0 = { hold: [0, 100] };
  const a = tip * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), bo = [palm[0] - (B0.hold[0] * ca - B0.hold[1] * sa) * bs, palm[1] - (B0.hold[0] * sa + B0.hold[1] * ca) * bs], lip = [bo[0] + (98 * ca - 6 * sa) * bs, bo[1] + (98 * sa + 6 * ca) * bs];
  const fall = t => [lip[0] + 100 * t, lip[1] + 22 * t + 70 * t * t], land = fall(1);
  if (DBG) console.warn('  HY x: ' + JSON.stringify({ pose, d: best.d, palm, lip, land }));
  // the foe, cowering, its raised near hand under the end of the pour
  const F = hy.foeAt(C, 'cower', 'hand', [land[0] + 6, land[1] + 16], { h: 420, fit: true, feet: 610 });
    const R = Y.draw(C, pose, o);
  C.glow(bo[0], bo[1] - 10, 150, '#ffa040', 0.5);
  const B = Y.emberBowl(C, palm, tip, bs, B0);
  Y.draw(C, pose, o, { only: ['hand_f'] });
  Y.band(C, R, 'f', 'toxin');
  // the course in the bowl: its colour burning low over the coals
  S.smoke(C, [[B.mouth[0] - 10, B.mouth[1] - 6], [B.mouth[0] + 14, B.mouth[1] - 40], [B.mouth[0] + 2, B.mouth[1] - 86]], 16, { col: Y.GLOW.toxin, shade: '#3a4a1c', op: 0.5 });
  // the pour: the course's colour as a thin smoke along it, then the coals, big at the lip and breaking up as they fall
  const path = [0, 0.2, 0.42, 0.64, 0.84, 1].map(fall);
  S.smoke(C, path.map(q => [q[0] - 6, q[1] - 10]), 15, { col: Y.GLOW.toxin, shade: '#3a4a1c', op: 0.6 });
  const r = C.r;
  [[0.06, 11, 0, 2], [0.22, 12, -7, 4], [0.36, 9, 8, -3], [0.5, 10, -4, 2], [0.64, 7, 9, 6], [0.76, 9, -8, -2], [0.9, 7, 3, 4]].forEach(([t, rad, dx, dy], i) => { const q = fall(t); S.ember(C, [q[0] + dx, q[1] + dy], rad, { glow: i % 2 === 0 }); });
  for (const [t, dx, dy, vx, vy] of [[0.3, 22, -6, 10, -16], [0.5, -20, 4, -8, -14], [0.7, 24, 2, 12, -10], [0.85, -18, -4, -12, -12], [0.15, 16, -14, 6, -14]]) { const q = fall(t); Y.spark(C, [q[0] + dx, q[1] + dy], [vx, vy], 2); }
  // where they land: the coals' light on the foe's hood and arms, a coal come to rest on its raised hand and one in
  // the crook between its arms, the course's colour smoking off them; one coal glancing off and falling on
  const cid = 'eb' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${K.smooth(F.outline, true, 0.75)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cid})"><circle cx="${f(F.top[0] - 6)}" cy="${f(F.top[1] + 6)}" r="${f(90 * F.s)}" fill="${S.EMBER_HOT}" opacity="0.4" filter="url(#eyb14)"/></g>`);
  const hd = F.hand, lands = [[hd[0] + 2, hd[1] - 15 * F.s - 5], [F.top[0] + 4, F.top[1] - 4]];
  lands.forEach((q, i) => { S.smoke(C, [[q[0], q[1] - 8], [q[0] + 12, q[1] - 46], [q[0] - 4 + i * 10, q[1] - 100], [q[0] + 22, q[1] - 150 - i * 20]], 19, { col: Y.GLOW.toxin, shade: '#3a4a1c', op: 0.62 }); S.ember(C, q, 9 - i, { glow: true }); });
  for (const [dx, dy, rad, vx, vy] of [[-30, 34, 6.5, 8, -16], [-46, 72, 5, 5, -15]]) { S.ember(C, [hd[0] + dx, hd[1] + dy], rad, { glow: false }); Y.spark(C, [hd[0] + dx + 5, hd[1] + dy - 12], [vx, vy], 1.8); }
  if (DBG) for (const q of [palm, B.lip, B.foot, land, F.hand, F.elbow, F.top]) C.raw(`<circle cx="${f(q[0])}" cy="${f(q[1])}" r="4" fill="#0ff"/>`);
  return C.svg();
};
