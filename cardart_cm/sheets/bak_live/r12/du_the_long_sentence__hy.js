'use strict';
// The Long Sentence. Chain: the duelist sets the great hourglass (the card's own) down on the floor before the foe and
// turns it, his fist still on its top plate -> the sand runs (the cut-out's own thread and heap) -> the foe's time is
// measured out before its eyes: it shrinks from the glass (Mark for 3 rounds; every card played on it after adds Doom).
// Anchor: his fist (rig hand box). The hourglass is placed FROM it: the middle of its traced top edge lies under the
// fist, its traced base stands level on the floor line, and its size follows from those two
// (trace/du_the_long_sentence.json: lines 'top' and 'bottom'). Layers: foe, floor shadows, hourglass, hero.
const K = require('../r2kit'), P = require('../r2parts'), D = require('../parts_du'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('du_the_long_sentence', { land: [620, 380] });
  const pose = { torso: 24, head: 22, upperarm_n: -40, forearm_n: -30, hand_n: 0, upperarm_f: -100, forearm_f: 0, thigh_n: -14, shin_n: 22, thigh_f: 34, shin_f: 12, cape: -20 };
  const R = hy.heroProbe(C, 'duelist', pose, { at: [420, 460], scale: 1.04, hide: ['rapier', 'dagger', 'upperarm_f', 'forearm_f', 'hand_f'], hand: 'hand_n' });
  const hb = R.bbox('hand_n'), under = [(hb[0] + hb[2]) / 2 + 4, hb[3] - 5], floor = 598;
  const id = 'du_the_long_sentence', T = D.feats(id), tl = T.lines.top, bl = T.lines.bottom, topI = tl[Math.floor(tl.length * 0.42)], b0 = bl[0], b1 = bl[bl.length - 1], botI = [(b0[0] + b1[0]) / 2, (b0[1] + b1[1]) / 2];
  // turned so its base lies level, sized so the base is on the floor when the top plate is under his fist
  const a = -D.deg([b1[0] - b0[0], b1[1] - b0[1]]), ar = a * Math.PI / 180, v = [botI[0] - topI[0], botI[1] - topI[1]], vy = v[0] * Math.sin(ar) + v[1] * Math.cos(ar), s = (floor - under[1]) / vy;
  const toC = q => P.pinAt(topI, under, a, s, q), base = toC(botI);
  const F = hy.foe(C, 'cower', { at: [Math.max(930, base[0] + 300), 612], h: 460 });
  P.ground(C, base[0], 150, 598, 0.5); P.ground(C, 330, 190); P.ground(C, F.outline[0][0] + 90, 150);
  K.lit(C, () => D.pin(C, id, topI, under, a, s, { filter: 'url(#fig)' }));
  K.lit(C, () => R.draw());
  return C.svg();
};
