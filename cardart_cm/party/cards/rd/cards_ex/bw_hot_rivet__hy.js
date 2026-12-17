'use strict';
// Hot Rivet (exhaust set, Bulwark; a hit that adds a Weld Burn to his deck). Chain: the Bulwark lunges in with an
// uppercut, his gauntleted near fist driving into a foe's jaw -> the blow lands (a flash and strokes thrown off the chin,
// the foe's head snapping back) -> one rivet on the gauntlet's knuckle plate has gone hot: it glows orange, the steel
// round it blued and straw-coloured with the heat -> the heat is going into him: smoke curls up out of his cuff (the
// Weld Burn he pays for the blow).
// Anchor: his near fist, solved (forearm near upright, the fist up at the height of the foe's chin). The foe is placed
// FROM the fist: its chin (hy.foe's collar point) on the fist's top, feet just below the frame (mid shot). The rivet sits on the
// rig's own knuckle-plate polygon (hand_n's polygon 6), the heat tint clipped to the gauntlet's polygons; the smoke
// starts on the cuff's own upper edge (hand_n's polygon 0).
// Layers: the foe (recoiling) -> him (door, mace and the far arm hidden: the far arm does not exist without the
// door) -> the knock at the chin, just past the knuckles -> the heat tint and the rivet on the knuckle plate -> smoke
// from the cuff, streaming back down the punch's path.
const K = require('../r2kit'), P = require('../r2parts'), S = require('../surf'), X = require('../parts_ex'), CK = require('../../card_kit'), { hy, f, poly, smooth } = K;
module.exports = () => {
  const C = hy.card('bw_hot_rivet', { land: [660, 220] }); P.inkDefs(C); const r = C.r, yF = 600;
  // ---- him: lunging in, coming up into the blow; the near fist solved up and forward of his shoulder, forearm near upright
  const cls = 'bulwark', o = { at: [0, 0], scale: 1.1, hide: ['door', 'mace', 'upperarm_f', 'forearm_f', 'hand_f'] }, base = { torso: 8, head: -4, thigh_n: -34, shin_n: 36, thigh_f: 26 };
  o.at = [330, 488];   // as in Scourged Hand: cut just below the knees
  const R1 = X.fig(C, cls, base, o), sh = R1.J('upperarm_n');
  const up = R => { const a = R.J('forearm_n'), b = R.J('hand_n'); return Math.abs(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI + 72) * 0.6; };
  const bn = X.reach2(cls, base, o, 'n', [sh[0] + 175, sh[1] - 6], { ua: [-170, 90], fa: [-160, 160], score: up }), R = X.fig(C, cls, bn.pose, o);
  const hp = X.polysOf(R, cls, 'hand_n'), knuck = hp[6], cuff = hp[0], fist = R.fist('n'), ftop = hp.flat().reduce((b, q) => (q[1] < b[1] ? q : b));
  console.error('  hot rivet: fist', fist.map(Math.round), 'err', bn.d.toFixed(1), 'top', ftop.map(Math.round));
  // ---- the foe, from the fist: its chin on the top of the fist, its feet on the floor, its head snapped back
  const F = hy.foeAt(C, 'recoil', 'collar', [ftop[0] + 8, ftop[1] - 2], { h: 500, feet: 614, fit: true });
  R.draw();
  // ---- the blow: the burst at the chin, along the punch
  const fu = X.norm([fist[0] - R.J('forearm_n')[0], fist[1] - R.J('forearm_n')[1]]);
  X.knock(C, [ftop[0] + 22, ftop[1] - 4], [1, 0.45], 54, { sp: 40 });
  // ---- the hot rivet on the knuckle plate: the steel round it tinted by the heat (blue outermost, then purple, then
  // straw), clipped to the gauntlet; the rivet's dome glowing orange, hotter at its crown
  const kc = X.cen(knuck), hid = 'hr' + C.id_(); C.def(`<clipPath id="${hid}">${hp.map(pg => `<path d="${X.D(pg, true)}"/>`).join('')}</clipPath>`);
  const sc = o.scale;
  const tint = (rr, col, op, dx, dy) => `<path d="${X.D(CK.blob(r, [kc[0] + dx, kc[1] + dy], rr * sc, 9, 0.35, 0.8), true)}" fill="${col}" opacity="${op}" filter="url(#soft)"/>`;
  C.raw(`<g clip-path="url(#${hid})">${tint(20, '#3e5a9a', 0.7, 3, 2)}${tint(14, '#7a4a8a', 0.7, -2, 1)}${tint(10, '#d0a448', 0.85, 0, -1)}</g>`);
  C.raw(`<circle cx="${f(kc[0])}" cy="${f(kc[1])}" r="${f(34 * sc)}" fill="${X.EMBER_HOT}" opacity="0.6" filter="url(#soft)"/><circle cx="${f(kc[0])}" cy="${f(kc[1])}" r="${f(5.6 * sc)}" fill="${X.EMBER}" stroke="#140a06" stroke-width="1.4"/><circle cx="${f(kc[0] - 1)}" cy="${f(kc[1] - 1.2)}" r="${f(3.2 * sc)}" fill="${X.EMBER_HOT}"/><circle cx="${f(kc[0] - 1.6)}" cy="${f(kc[1] - 2)}" r="${f(1 * sc)}" fill="#fff0c0"/>`);
  // ---- smoke out of his cuff: the fist is going up, so the smoke off the cuff streams back down the punch's path
  // behind it (beside the forearm, over the foe's dark cloak), curling over at its end and thinning
  const cr = cuff.reduce((b, q) => (q[0] > b[0] ? q : b));
  P.dry(C, [[cr[0] - 2, cr[1] - 6], [cr[0] + 10, cr[1] + 14], [cr[0] + 16, cr[1] + 36]], 3.2, '#d0ccc4', { dry: 0.5, body: false, op: 0.8, bristles: 3 });
  S.smoke(C, [[cr[0] + 10, cr[1] + 10], [cr[0] + 26, cr[1] + 52], [cr[0] + 22, cr[1] + 96], [cr[0] + 44, cr[1] + 120], [cr[0] + 58, cr[1] + 102]], 22, { col: '#b8b4ac', shade: '#3a3630', op: 0.85 });
  C.raw(`<path d="${X.D(CK.catmull(cuff.slice().sort((a, b) => a[0] - b[0]), 2))}" fill="none" stroke="${X.EMBER_HOT}" stroke-width="3" opacity="0.35" filter="url(#soft)"/>`);
  C._R = R; return C.svg();
};
