'use strict';
// Hot Iron (exhaust set; Kindled). Chain: the brazier is already burning: live coals, a low flame on them -> the
// duelist has had his point in it and now draws the rapier out: the last span of the blade comes away glowing, dull
// orange where the heat stops and yellow at the point, a cinder or two dropping back off it -> he looks along it:
// the iron is hot (a thing lit from a fire that already burns; plays only after a card has burnt).
// Anchor: the brazier's coal bed, traced from its own picture (trace/ex__al_cauterize.json). The sword arm is solved
// so the rapier's point is just clear of the bed; coals, flame and glow sit inside the traced bed; the cinders fall
// from the point to the bed.
// Layers: glow -> the brazier -> coals and flame in its bed -> him (close, cut at the thigh), his blade crossing the
// brazier's rim -> the heat on the blade -> cinders off the point.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), CK = require('../../card_kit'), { hy, f, poly } = K;
const TR = require('/home/claude/cardart_cm/trace/ex__al_cauterize.json');
module.exports = () => {
  const C = hy.card('du_hot_iron', { land: [760, 330] }); P.inkDefs(C); const r = C.r;
  const id = 'al_cauterize', pl = { at: [806, 548], h: 420, rot: 0 };
  const bed = S.map(id, pl, TR.regions.coals), bc = X.cen(bed), bx = bed.map(q => q[0]), by = bed.map(q => q[1]), rx = (Math.max(...bx) - Math.min(...bx)) / 2, ry = (Math.max(...by) - Math.min(...by)) / 2;
  C.glow(bc[0], bc[1] - 30, 330, '#ffb050', 0.5);
  // him, close: leaning to the brazier, looking down the blade; the sword arm solved so the point is just clear of the coals
  const o = { at: [318, 598], scale: 1.36, rot: 0, hide: ['dagger'] }, base = { torso: 8, head: 16, upperarm_f: -78, forearm_f: -96, hand_f: 0, thigh_n: 10, thigh_f: -10, cape: 8 };
  const target = [bc[0] + rx * 0.34, bc[1] - 236];   // the point, lifted clear of the bed it came out of
  let pose = null, bd = 1e9; for (let ua = -80; ua <= -10; ua += 2) for (let fa = -30; fa <= 40; fa += 2) { const p2 = Object.assign({}, base, { upperarm_n: ua, forearm_n: fa }), t = X.fig(C, 'duelist', p2, o), tip = t.tip('rapier'), g = t.J('rapier'), d = Math.hypot(tip[0] - target[0], tip[1] - target[1]) + Math.abs(fa - 0) * 0.3; if (d < bd) { bd = d; pose = p2; } }
  const R = X.fig(C, 'duelist', pose, o);
  // the brazier, then its fire: live coals lying in the traced bed, a low flame standing on them
  K.obj(C, id, pl);
  const cid = 'bd' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${poly(bed)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cid})"><ellipse cx="${f(bc[0])}" cy="${f(bc[1])}" rx="${f(rx)}" ry="${f(ry)}" fill="${X.EMBER}" opacity="0.35"/></g>`);
  X.fire(C, [bc[0] - rx * 0.1, bc[1] + ry * 0.2], rx * 0.9, ry * 1.5, { n: 4, smoke: 0, drift: 0.1, bare: true });
  for (const [u, v, z] of [[-0.62, 0.1, 11], [-0.34, -0.3, 9], [-0.12, 0.34, 12], [0.14, -0.1, 10], [0.36, 0.38, 11], [0.56, -0.2, 9], [0.74, 0.16, 10], [-0.74, -0.2, 8], [-0.4, 0.5, 9], [0.02, 0.62, 10]]) S.ember(C, [bc[0] + u * rx * 0.9, bc[1] + v * ry * 0.8], z);
  // him and his blade, nearer than the brazier: the blade crosses its rim
  R.draw();
  const H = X.hotBlade(C, R, 'duelist', 'rapier', 0.42); C.glow(H.tip[0] - H.u[0] * 30, H.tip[1] - H.u[1] * 30, 110, '#ffb050', 0.5);
  // cinders dropping back off the hot span into the bed it came out of, and the heat's smoke off the point
  const tip = H.tip;
  for (const [t, k, z] of [[0.3, 0.18, 3.2], [0.52, 0.5, 4.4], [0.8, 0.82, 3.6]]) { const from = [tip[0] - H.u[0] * H.L * 0.36 * t, tip[1] - H.u[1] * H.L * 0.36 * t], land = [from[0] - 6, bc[1] - ry * 0.3]; S.ember(C, [from[0] + (land[0] - from[0]) * k * 0.3, from[1] + 16 + (land[1] - from[1] - 16) * k], z); }
  S.smoke(C, [[tip[0] + 2, tip[1] - 8], [tip[0] + 22, tip[1] - 56], [tip[0] + 4, tip[1] - 110], [tip[0] + 34, tip[1] - 170]], 15, { op: 0.42 });
  console.error('  hot iron: tip err', bd.toFixed(1), JSON.stringify(pose), 'tip', tip.map(Math.round), 'bed', bc.map(Math.round), Math.round(rx), Math.round(ry));
  C._R = R; return C.svg();
};
