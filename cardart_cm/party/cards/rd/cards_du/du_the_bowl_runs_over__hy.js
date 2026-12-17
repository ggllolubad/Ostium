'use strict';
// Brimful. Chain: the bleeding of every foe has filled the stone chalice (the card's own) to the brim -> the duelist
// raises it high in a toast, his fist round its stem -> it runs over: blood spills over the near lip, runs down the
// outside of the bowl and hangs in beads from its underside, one run goes on down the stem and over his fist, and
// the drops fall to a pool on the floor (the most wounded hero heals by the foes' Bleed, now and at the end of every
// round: Rite).
// Anchor: his fist (rig hand box) on the chalice's stem. The blood fills the chalice's traced liquid face; every run
// starts on that face's near rim and ends where an upright line from there leaves the chalice's traced silhouette
// (trace/du_the_bowl_runs_over.json), or on his fist. Layers: hero, chalice, blood face, hand again over the stem,
// runs, beads and drops, floor pool.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), S = require('../surf'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_the_bowl_runs_over', { land: [600, 200] });
  const pose = { torso: -8, head: -18, upperarm_n: -44, forearm_n: -40, hand_n: -60, upperarm_f: -100, forearm_f: 0, thigh_n: -26, shin_n: 20, thigh_f: 22, shin_f: 6, cape: -16 };
  const O = { at: [380, 480], scale: 1.08, hide: ['rapier', 'dagger'] }, R = hy.heroProbe(C, 'duelist', pose, Object.assign({ hand: 'hand_n' }, O));
  P.ground(C, 430, 200);
  const hb = R.bbox('hand_n'), hc = [(hb[0] + hb[2]) / 2, (hb[1] + hb[3]) / 2];
  const id = 'du_the_bowl_runs_over', T = D.feats(id), stemI = [305, 640], topI = [308, 60], CL = 108;
  let pin; K.lit(C, () => { R.draw(); pin = D.pinAlong(C, id, stemI, topI, hc, -90, CL); });
  const face = T.regions.liquid.map(q => pin.at(q)), sil = T.regions.sil.map(q => pin.at(q)), near = S.chainOf(face, 'near');
  D.bloodFace(C, face);
  K.lit(C, () => D.only(C, 'duelist', pose, O, ['hand_n']));
  // the overflow: from the near lip straight down the outside of the bowl to where the bowl turns under
  const rimAt = t => near[Math.round(t * (near.length - 1))], under = p => { const ys = D.crossX(sil, p[0]).filter(y => y > p[1] + 6); return ys.length ? ys[0] : p[1] + 60; };
  const drip = [];
  for (const [t, w, k] of [[0.1, 9, 1], [0.8, 8, 0.86], [0.93, 6, 0.6]]) { const p = rimAt(t), yu = p[1] + (under(p) - p[1]) * k;
    P.blood(C, [p[0], p[1] + 1], w * 0.62, { runs: 0, fleck: 0 });
    D.bloodRun(C, [[p[0], p[1] + 2], [p[0] + 1.5, p[1] + (yu - p[1]) * 0.5], [p[0] - 0.5, yu - 3]], w, w * 0.6); drip.push([p[0], yu]); }
  // one run on down the stem, over the top of his fist and down its side, to drip from under it
  { const p = rimAt(0.42), fx = Math.max(hb[0] + 8, Math.min(hb[2] - 8, p[0])); P.blood(C, [p[0], p[1] + 1], 6, { runs: 0, fleck: 0 });
    D.bloodRun(C, [[p[0], p[1] + 2], [p[0] + 2, p[1] + (hb[1] - p[1]) * 0.5], [fx, hb[1] + 3], [fx - 1, hb[1] + (hb[3] - hb[1]) * 0.42]], 10, 6);
    D.bloodRun(C, [[fx - 4, hb[3] - 9], [fx - 5, hb[3] + 8]], 6, 4.4); drip.push([fx - 5, hb[3] + 12]); }
  P.bloodDrop(C, [drip[0][0], drip[0][1] + 34], 5); P.bloodDrop(C, [drip[0][0] + 1, drip[0][1] + 120], 4);
  P.bloodDrop(C, [drip[1][0], drip[1][1] + 46], 4.5);
  P.bloodDrop(C, [drip[3][0], drip[3][1] + 40], 5); P.bloodDrop(C, [drip[3][0] - 1, drip[3][1] + 150], 4.2);
  D.pool(C, [drip[3][0] - 2, 598], 34, 7);
  return C.svg();
};
