'use strict';
// Make Up the Hours (Oracle, clears Lost Hour). Chain: the great hourglass stands on the floor with its top cap lifted
// off and set down beside it, the upper bulb open -> sand lies spilt round its foot, swept into low drifts -> the
// Oracle kneels at it and lets a fistful of the gathered sand run from her near fist back into the open bulb, grain by
// grain. (Departure from the brief: her rig has fists, not an open hand to sweep with, so the sand is poured back from
// the fist she gathered it in.)
// Anchor: the open bulb's mouth (the cut-out's bulb top, measured); her near fist solved above it while she kneels.
// Layers: the floor shadows and the spilt sand behind -> her (kneeling) -> the hourglass without its cap -> the cap on
// the floor -> the stream into the mouth -> her near hand over the stream's top -> spilt sand in front.
const K = require('../r2kit'), P = require('../r2parts'), O = require('../parts_or'), X = require('../parts_ex'), CV = require('../parts_cv'), { hy, f } = K;
module.exports = () => {
  const C = hy.card('or_make_up_the_hours', { land: [640, 260] }); P.inkDefs(C);
  const floor = 566, cls = 'oracle', id = 'or_the_turned_glass', gs = 0.26, gx = 690, foot = [331, 1105], capY = 150;
  const H = O.place(id, foot, [gx, floor], 0, gs), mouthC = H.at([331, 196]), mouthR = H.at([548, 196]), rx = mouthR[0] - mouthC[0];
  const o = { at: [300, 360], scale: 1.6, hide: ['hourglass', 'robe_front'] }, base = { torso: 34, head: 24, hand_n: 0, upperarm_f: 30, forearm_f: 10 };
  const K0 = X.kneel(C, cls, base, o, { ky: 0.3, kx: 1.2 }); o.at = [o.at[0], o.at[1] + (floor - K0.floor)];
  const tgt = [mouthC[0] - 6, mouthC[1] - 78];
  const b0 = CV.reachArm(p => X.fig(C, cls, p, o), R => R.fist('n'), base, 'n', tgt, { ua: [-170, 60], fa: [-60, 120] });
  const Kf = X.kneel(C, cls, b0.pose, o, { ky: 0.3, kx: 1.2 }), g = Kf.fist('n');
  P.ground(C, gx, 190, floor + 2, 0.55); P.ground(C, o.at[0] + 20, 300, floor + 4, 0.45);
  CV.sandPile(C, gx + 80, gx + 300, floor - 2, 16, { seed: 3 });
  Kf.draw();
  // the hourglass with its cap off: the cut-out clipped below the cap
  O.drawLit(C, H, { clip: [[0, capY], [663, capY], [663, 1105], [0, 1105]] });
  // the bulb's open mouth: its rim seen from a little above, the sand inside it dark
  C.raw(`<ellipse cx="${f(mouthC[0])}" cy="${f(mouthC[1])}" rx="${f(rx)}" ry="${f(rx * 0.2)}" fill="#2a2218" stroke="#e8f0ec" stroke-width="2.4"/><ellipse cx="${f(mouthC[0])}" cy="${f(mouthC[1] + 2)}" rx="${f(rx * 0.7)}" ry="${f(rx * 0.12)}" fill="#a88c58"/>`);
  // the cap, set down on the floor beside it
  O.drawLit(C, O.place(id, [331, capY], [gx + 170, floor + 6], 0, gs * 0.95), { clip: [[0, 0], [663, 0], [663, capY], [0, capY]] });
  // the stream from the fist into the mouth
  CV.sandFall(C, [g[0] + 4, g[1] + 22], mouthC[1] + 2, { w: 9, drift: 2, pile: false, seed: 5 });
  Kf.over(['hand_n']);
  CV.sandPile(C, gx - 250, gx - 70, floor + 16, 20, { seed: 7 });
  CV.sandPile(C, gx - 60, gx + 120, floor + 28, 13, { seed: 9 });
  CV.dbg(C, [mouthC, tgt, g]);
  return C.svg();
};
