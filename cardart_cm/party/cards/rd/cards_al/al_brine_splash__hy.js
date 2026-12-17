'use strict';
// Brine Splash. Chain: the alchemist swings the long ladle forward underarm, brimming -> as the bowl comes up the brine
// goes on out of it over its far rim in one body -> it arcs over and comes down on the chest of the foe in front, which
// is burning: where brine meets fire it hisses up in steam and the fire is out there (Deal 5 to a target that carries a
// course; 2 Water) -> the crown of the splash carries over its hood onto the foe beside it (1 Water).
// Anchors: the brine leaves the ladle at the far end of its bowl's traced rim (trace/al_brine_splash.json) and ends on a
// point of the struck foe's own outline; the ladle is pinned by its handle in the rig's measured fist.
// Layers: far foe -> struck foe -> its fire -> the wet on both (clipped to each) -> steam -> the body of brine and its
// crown -> the alchemist -> the ladle -> his fist over the handle.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_brine_splash', { land: [790, 280] });
  P.inkDefs(C);
  const FB = hy.foe(C, 'stand', { at: [1000, 612], h: 384, back: true });
  const F = hy.foe(C, 'stand', { at: [812, 612], h: 446 }), hit = A.lerp2(F.shoulder, F.front, 0.3);
  // the alchemist at the end of the underarm swing: fist forward at the waist, the ladle running on down and ahead of it
  const scale = 0.9, at = [176, 598 - 262 * scale], base = { torso: 12, head: -4, thigh_f: -24, shin_f: 20, thigh_n: 18, shin_n: 6, upperarm_n: 34, forearm_n: 16 }, o = { at, scale, hide: ['flask'], hand: 'hand_f' };
  const best = A.reach(C, base, 'f', [at[0] + 190, at[1] - 26], o, { ua: [-180, 180, 5], fa: [-150, 60, 5] });
  const R = A.hero(C, best.pose, o), fist = R.fist('f');
  const id = 'al_brine_splash', H = A.hold(C, id, [478, 60], [164, 781], fist, 33, 214, { skip: true, flip: true });
  const rim = A.tracedAt(id, 'water', H), far = rim.reduce((b, q) => (q[0] > b[0] ? q : b)), bc = A.cen(rim);
  // the struck foe is already burning: fire up its front to the chest and a lick of it on the back of its shoulder
  A.fire(C, [F.front[0] + 30, F.front[1] + 196], 112, 210, { n: 4, smoke: 0, drift: 0.15, embers: 8, bare: true });
  A.fire(C, [F.outline[12][0] - 6, F.outline[12][1] + 30], 44, 90, { n: 2, smoke: 0, drift: 0.3, embers: 3, bare: true });
  A.drench(C, F, [hit[0] + 40, hit[1] - 30], 110, { runs: 3, drips: 1, wide: 0.9 });
  A.drench(C, FB, [FB.top[0], FB.top[1]], 56, { runs: 3, drips: 1 });
  // the hiss: steam bursting off the fire where the brine strikes it, rolling up and back toward him, clear of its hood
  P.puffs(C, [hit[0] - 34, hit[1] + 30], 200, { w: 50, n: 6, drift: -0.62, curls: 0, op: 0.85 });
  P.puffs(C, [hit[0] - 10, hit[1] + 84], 110, { w: 38, n: 4, drift: -0.8, curls: 0, op: 0.75 });
  A.foeEyes(C, F);
  // the body of brine: out over the far rim of the bowl, up and over, down onto the foe's chest
  const S1 = A.slosh(C, [A.lerp2(bc, far, 0.7), ...A.arc(far, [hit[0] - 6, hit[1] - 4], 150).slice(1)], 54, { fingers: 5, drops: 2, head: 0.58, fan: 1.5, start: 0.2, flen: 1.1, sag: 0.5 });
  // it breaks on the chest: its own tongues spread there, a few drops thrown back off it
  A.bead(C, [hit[0] - 58, hit[1] - 40], 5, [-0.8, -0.6]); A.bead(C, [hit[0] - 84, hit[1] + 6], 3.2, [-1, 0.1]); A.bead(C, [hit[0] - 40, hit[1] - 74], 2.6, [-0.4, -1]);
  // the crown carries over its hood and comes down on the foe beside it: one short heavy gout and the drops with it
  A.slosh(C, A.arc([hit[0] + 20, hit[1] - 96], [FB.top[0] - 10, FB.top[1] + 4], 96), 40, { fingers: 3, drops: 3, head: 0.42, fan: 0.9, tear: 1, start: 0.26, flen: 1.0 });
  P.ground(C, at[0] + 10, 150, 600, 0.45);
  // the swing: the arc the bowl came up along, behind it
  { const a1 = Math.atan2(bc[1] - fist[1], bc[0] - fist[0]), rr = Math.hypot(bc[0] - fist[0], bc[1] - fist[1]) + 14, sw = []; for (let i = 0; i <= 7; i++) { const a = a1 + 1.25 * (1 - i / 7) + 0.12; sw.push([fist[0] + Math.cos(a) * rr, fist[1] + Math.sin(a) * rr]); }
    P.dry(C, sw, 12, C.pal[3], { dry: 0.9, body: false, op: 0.34, bristles: 5, profile: t => 0.25 + t * 0.75 }); }
  R.put();
  A.pin(C, id, H.ip, H.cp, H.a, H.s, { flip: true });
  // what is left in the bowl: it has gone to the far rim, the near side of the bowl bare and wet
  const cid = 'bw' + C.id_(); C.def(`<clipPath id="${cid}"><path d="${A.DL(rim, true)}"/></clipPath>`);
  C.raw(`<g clip-path="url(#${cid})"><path d="${A.DL(rim, true)}" fill="#55595c"/><path d="${A.DL(rim.map(q => A.lerp2(q, far, 0.55)), true)}" fill="${A.WATER.body}" stroke="${INK}" stroke-width="1.6"/><path d="${A.DL(rim.map(q => A.lerp2(q, far, 0.8)), true)}" fill="${A.WATER.foam}" opacity="0.6"/></g><path d="${A.DL(rim, true)}" fill="none" stroke="${INK}" stroke-width="2.2"/>`);
  R.over(['hand_f']);
  return C.svg();
};
