'use strict';
// Drain the Bowl. Chain: the foe reels with its chest cut open -> the duelist holds the bleeding bowl (the card's
// own) out under the cut by its handle -> the foe's blood drains out of it in one stream into the bowl,
// which brims red (Consume its Bleed) -> emptied, the foe reels (Damage per stack), and the full bowl is the
// blood the hurt hero will have back (Heal per stack).
// Anchor: his fist (rig grip) on the bowl's near handle. The foe is placed FROM the bowl (D.foeTo: its chest over the
// bowl's middle); the wound is ON its body (D.onFoe); the blood fills the bowl's traced inside face and the stream
// lands on it. Layers: foe, wound, bowl, blood face, hero (fist over the handle), stream, landing.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f, poly } = K;
module.exports = () => {
  const C = hy.card('du_drain_the_bowl', { land: [700, 380] });
  const pose = { torso: 10, head: 10, upperarm_n: 0, forearm_n: -30, hand_n: 0, upperarm_f: -100, forearm_f: 0, thigh_n: -80, shin_n: 110, thigh_f: 30, shin_f: 30, cape: -40 };
  const O = { at: [300, 490], scale: 1.02, hide: ['rapier', 'dagger'] }, R = hy.heroProbe(C, 'duelist', pose, Object.assign({ hand: 'hand_n' }, O));
  const G = D.grip(R);
  // the bowl: its near handle in his fist, the bowl held level out in front of him
  const id = 'du_drain_the_bowl', gI = [250, 150], eI = [500, 190], s = 0.15, Lh = Math.hypot(eI[0] - gI[0], eI[1] - gI[1]) * s;
  const off = -G.ang - 2 + 0;   // the handle's line run level
  const at = q => P.pinAt(gI, G.g, G.ang + off - D.deg([eI[0] - gI[0], eI[1] - gI[1]]), s, q);
  const face = D.feats(id).regions.inside.map(at), rimC = at([1160, 215]);
  // the foe reeling, the deep cut across its chest above the bowl
  const F = D.foeTo(C, 'recoil', m => [m.chest[0] - 8, m.chest[1]], [rimC[0] - 10, rimC[1] - 98]);
  P.ground(C, 290, 190); P.ground(C, F.outline[0][0] + 90, 160);
  const wound = D.onFoe(F, F.chest[1], 0.4);   // on its body
  D.gash(C, [[wound[0] - 26, wound[1] - 10], wound, [wound[0] + 30, wound[1] + 6]], 14, { well: false });
  K.lit(C, () => { D.hold(C, R, 'n', id, gI, eI, Lh, { off });
    // the bowl's inside brimming with the drained blood: the blood fills the bowl's own traced inside face
    // (trace/du_drain_the_bowl.json), so it lies in the rim and tilts with it
    D.bloodFace(C, face);
    R.draw(); });
  // the stream: from the wound straight down into the bowl, one unbroken thread, and its ripples where it lands
  const ys = D.crossX(face, wound[0] - 4), land = [wound[0] - 4, ys.length > 1 ? (ys[0] + ys[ys.length - 1]) / 2 : rimC[1] - 4];   // on the blood, under the wound
  D.pour(C, [[wound[0] - 4, wound[1] + 4], [wound[0] - 6, wound[1] + 40], [land[0] + 1, (wound[1] + land[1]) / 2 + 20], land], 13, 7, { drops: 2 });
  D.landing(C, land, { w: 32 });
  for (const [dx, dy, r] of [[-16, -14, 4], [18, -18, 3.5], [-26, -4, 3]]) P.bloodDrop(C, [land[0] + dx, land[1] + dy], r);
  return C.svg();
};
