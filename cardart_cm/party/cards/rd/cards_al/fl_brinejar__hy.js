'use strict';
// Brine Jar. Chain: the alchemist, bent into the follow-through of an overarm throw (arm down and across, back foot
// trailing), has flung the waxed jar of boiled brine -> it has burst on the front of the middle foe's hood: its glazed
// sherds fly out of the burst -> the brine goes up in a crown and comes down over the struck foe (3 Water: it stands
// drenched, the sheet running down its cloak) -> two bodies of it sling out to either side and come down on the hoods of
// the foes beside it (1 Water each).
// Anchor: the burst is on the middle foe's own hood outline; each slung body ends on a neighbour's measured crown.
// Layers, back to front: the two neighbours -> the struck foe -> the wet lying on all three (clipped to each foe) ->
// the slung bodies and the crown -> the sherds -> the alchemist.
const K = require('../r2kit'), P = require('../r2parts'), A = require('../parts_al'), { hy, f, poly, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('fl_brinejar', { land: [770, 200] });
  P.inkDefs(C);
  const FL = hy.foe(C, 'cower', { at: [530, 612], h: 372, back: true });
  const FR = hy.foe(C, 'stand', { at: [1016, 612], h: 384, back: true });
  const F = hy.foe(C, 'recoil', { at: [776, 612], h: 430 });
  const mid = (a, b, t = 0.5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const hit = mid(F.outline[6], F.outline[7], 0.55);          // the upper front of its hood, measured from its outline
  // the wet lying on them
  A.drench(C, F, [F.top[0], F.top[1] - 4], 150, { runs: 6, drips: 2 });
  A.drench(C, FL, [FL.top[0], FL.top[1] - 2], 60, { runs: 3, drips: 1 });
  A.drench(C, FR, [FR.top[0], FR.top[1] - 2], 64, { runs: 3, drips: 1 });
  // the two bodies slung out sideways off the burst, each ending on a neighbour's crown
  const arc = (p, b, h, n = 6) => { const pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([p[0] + (b[0] - p[0]) * t, p[1] + (b[1] - p[1]) * t - Math.sin(Math.PI * t) * h]); } return pts; };
  A.slosh(C, arc([hit[0] - 26, hit[1] - 30], [FL.top[0] + 8, FL.top[1] + 14], 120), 50, { fingers: 4, drops: 3, head: 0.55, fan: 0.9 });
  A.slosh(C, arc([hit[0] + 40, hit[1] - 34], [FR.top[0] + 16, FR.top[1] + 2], 130), 46, { fingers: 3, drops: 2, head: 0.6, fan: 0.8, flen: 0.9 });
  // the crown of the burst, up and a little on along the throw
  A.burst(C, [hit[0] + 4, hit[1] - 6], 128, { dir: -Math.PI / 2 + 0.12, spread: 3.3, n: 8, drops: 4 });
  // the jar's sherds flying out of the burst: its neck, rim and one handle whole (so it reads as the jar), thrown up and
  // back; pieces of its glazed belly out to the sides, each a different shape
  const id = 'fl_brinejar';
  A.shard(C, id, [[330, -10], [700, -10], [860, 150], [900, 300], [700, 330], [640, 250], [520, 300], [400, 240], [300, 260], [280, 100]], [560, 150], [hit[0] - 70, hit[1] - 108], -38, 0.15, { body: '#d8c8a8', band: 18, filter: null });
  for (const [dx, dy, a, k, v] of [[-112, 8, -30, 1.0, 0], [104, -96, 40, 0.9, 1], [34, -152, 160, 0.72, 2], [-30, 64, 100, 0.6, 1]]) A.sherd(C, [hit[0] + dx, hit[1] + dy], a, k, { v });
  // the alchemist in the follow-through: bent forward over his front leg, the throwing arm down and across, the other back
  const hs = 0.9, hat = [200, 598 - 262 * hs], hb = { torso: 32, head: -24, thigh_f: -30, shin_f: 26, thigh_n: 16, shin_n: 4, upperarm_n: 52, forearm_n: 10 }, ho = { at: hat, scale: hs, hide: ['flask'], hand: 'hand_f' };
  const hbest = A.reach(C, hb, 'f', [hat[0] + 226, hat[1] + 64], ho, { ua: [-180, 180, 5], fa: [-150, 60, 5] });
  const RH = A.hero(C, hbest.pose, ho), fist = RH.fist('f'), shd = RH.J('upperarm_f');
  P.ground(C, hat[0] + 10, 150, 600, 0.45);
  // the line the jar took: from where his hand let go, high in front of him, over the near foe and down onto the hood
  P.dry(C, arc([shd[0] + 70, shd[1] - 96], [hit[0] - 74, hit[1] - 40], 84, 8), 5, C.pal[3], { dry: 1, body: false, op: 0.42, bristles: 3 });
  RH.put();
  RH.over(['upperarm_f', 'forearm_f', 'hand_f']);   // the throwing arm comes down across the front of his coat
  return C.svg();
};
