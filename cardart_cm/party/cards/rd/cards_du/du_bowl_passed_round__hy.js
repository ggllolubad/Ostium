'use strict';
// Leechcraft. Chain: the duelist squats by the bowl (the card's own), which brims with the blood his leeches have
// drawn from the foes -> he lifts one gorged leech out of it, hanging fat and wet from his raised fist over the bowl,
// a drop falling from its tail -> two more lie on the bowl's rim, suckers clamped on the lip, their tails still in
// the blood (every hero heals by the foes' Bleed).
// Anchor: his raised fist (rig hand box). The bowl is placed FROM it: its traced blood face lies under the fist, its
// foot on the floor line (trace/du_bowl_passed_round.json: blood ellipse, bowl outline; the cut-out is clipped to the
// bowl's own outline and its ladle is covered by the blood, so the leeches are the subject). The hanging leech starts
// in the fist; the rim leeches start on the traced lip and end inside the traced blood.
// Layers: floor shadows, bowl, blood face, far-rim leech, hero, hanging leech, his hand again over its head, the
// near-rim leech, the falling drop.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), S = require('../surf'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_bowl_passed_round', { land: [700, 420] });
  const pose = { torso: 30, head: 24, thigh_n: -80, shin_n: 140, thigh_f: -60, shin_f: 150, upperarm_n: -50, forearm_n: -30, hand_n: 0, upperarm_f: -100, forearm_f: 0, cape: -10 };
  const O = { at: [300, 456], scale: 1.1, hide: ['rapier', 'dagger'] }, R = hy.heroProbe(C, 'duelist', pose, Object.assign({ hand: 'hand_n' }, O));
  const hb = R.bbox('hand_n'), fist = [(hb[0] + hb[2]) / 2, (hb[1] + hb[3]) / 2];
  const id = 'du_bowl_passed_round', T = D.feats(id), bI = T.regions.blood, bcI = [bI.reduce((t, q) => t + q[0], 0) / bI.length, bI.reduce((t, q) => t + q[1], 0) / bI.length];
  const bot = [845, 1086], floor = 592, s = 0.235, at = [fist[0] + 104 - (bcI[0] - bot[0]) * s, floor], pt = q => P.pinAt(bot, at, 0, s, q);
  P.ground(C, at[0], 240, 594, 0.5); P.ground(C, 300, 200);
  const blood = bI.map(pt), near = S.chainOf(blood, 'near'), far = S.chainOf(blood, 'far'), on = (ch, t) => ch[Math.round(t * (ch.length - 1))];
  K.lit(C, () => D.pinClip(C, id, bot, at, 0, s, T.regions.bowl));
  D.bloodFace(C, blood);
  // on the far lip: sucker on the rim, body lying down into the blood, tail under
  const p3 = on(far, 0.7); D.leech(C, [[p3[0] + 2, p3[1] - 9], [p3[0] + 4, p3[1] + 8], [p3[0] + 14, p3[1] + 30], [p3[0] - 22, p3[1] + 44]], 28, { tailIn: true });
  K.lit(C, () => R.draw());
  // the one he has lifted: its head in his fist, its body hanging straight down, swollen, over the bowl
  const top = [fist[0] + 2, hb[3] - 14], Lh = 118;
  D.leech(C, [top, [top[0] + 1, top[1] + Lh * 0.2], [top[0] + 7, top[1] + Lh * 0.5], [top[0] - 4, top[1] + Lh * 0.8], [top[0] + 2, top[1] + Lh]], 34);
  K.lit(C, () => D.only(C, 'duelist', pose, O, ['hand_n']));
  // on the near lip: sucker on the rim, body up over the lip into the blood, tail under
  const p2 = on(near, 0.4); D.leech(C, [[p2[0], p2[1] + 8], [p2[0] + 3, p2[1] - 10], [p2[0] + 26, p2[1] - 36], [p2[0] + 58, p2[1] - 50]], 32, { tailIn: true });
  // a drop falls from the hanging one's tail into the blood under it
  const ys = D.crossX(blood, top[0] + 2), by = ys.length > 1 ? ys[0] + (ys[ys.length - 1] - ys[0]) * 0.62 : top[1] + Lh + 40;
  P.bloodDrop(C, [top[0] + 2, Math.min(by - 12, top[1] + Lh + 22)], 5); D.landing(C, [top[0] + 2, by], { w: 16 });
  return C.svg();
};
