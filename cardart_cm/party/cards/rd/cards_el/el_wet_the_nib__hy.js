'use strict';
// Inking. Two heroes. Chain: the elementalist's clay ink pot stands open at his feet, his fingertip wet from it -> the
// duelist holds his rapier out flat to him -> the elementalist lays his inked finger on the steel -> the ink runs out
// along the blade from his fingertip, a wet blue sheen spreading toward the point, one drop falling from it (the hero
// gains Focus: his steel carries the course).
// Anchors: the duelist is placed so a point of his rapier's measured blade lies under the elementalist's fingertip; the ink
// lies along the blade's own line (fist to tip). Layers: duelist; pot on the floor; elementalist; the ink film and drops.
const K = require('../r2kit'), P = require('../r2parts'), EL = require('../parts_el'), { hy, f, poly, smooth } = K;
const CK = require('../../card_kit');
module.exports = () => {
  const id = 'el_wet_the_nib', C = hy.card(id, { land: [560, 300], course: 'water' });
  P.inkDefs(C);
  const sc = 1.05, R = EL.hero(C, { torso: 6, head: 10, upperarm_n: -34, forearm_n: 74, hand_n: 34, upperarm_f: 16, forearm_f: 14, thigh_n: -10, shin_n: 12, thigh_f: 10 }, [250, 490], sc, { hide: ['sign', 'book'] });
  const tip = R.tipOf('index');
  // the duelist, standing easy and facing him, rapier held out low and flat; a point most of the way down the blade under the fingertip
  const dp = { torso: -4, head: 6, upperarm_n: -40, forearm_n: 10, hand_n: 0, upperarm_f: -50, forearm_f: -30, thigh_n: -6, shin_n: 8, thigh_f: 6 };
  const D0 = EL.ally(C, 'duelist', dp, [0, 0], sc, { mirror: true }), h0 = D0.J('hand_n'), t0 = D0.tip('rapier'), bp = [h0[0] + (t0[0] - h0[0]) * 0.72, h0[1] + (t0[1] - h0[1]) * 0.72];
  const dat = [tip[0] - bp[0], tip[1] + 6 - bp[1]], D = EL.ally(C, 'duelist', dp, dat, sc, { mirror: true });
  const hd = D.J('hand_n'), bt = D.tip('rapier');
  P.ground(C, 300, 140, 600); P.ground(C, dat[0], 140, 600);
  D.put();
  // the pot at the elementalist's feet, open, the ink in it
  P.ground(C, 420, 70, 604, 0.6);
  EL.obj(C, id, { at: [420, 550], h: 110 });
  R.put();
  // the ink run out along the steel from the fingertip toward the point, thinning, lit along its edge
  const L = Math.hypot(bt[0] - hd[0], bt[1] - hd[1]), u = [(bt[0] - hd[0]) / L, (bt[1] - hd[1]) / L], n = [-u[1], u[0]];
  // (the blade's own line, from the duelist's measured fist to the rapier's measured tip): the ink lies on the steel as
  // a wet film, widest under the finger, creeping out thin toward the point, beading along the lower edge and letting
  // two drops go
  const Bp = k => [hd[0] + (bt[0] - hd[0]) * k, hd[1] + (bt[1] - hd[1]) * k + 1], pth = []; for (let i = 0; i <= 8; i++) pth.push(Bp(0.985 - i / 8 * 0.6));   // from the point back toward the hilt
  EL.glow(C, Bp(0.7), 90, 'water', 0.6);
  EL.ribbon(C, pth, t => 2.2 + 5.5 * Math.exp(-(((t - 0.44) / 0.24) ** 2)), 'water', { seed: 3, streaks: 3, twist: [], edge: 1.6 });
  for (const [k, r, dy] of [[0.9, 3, 14], [0.74, 5, 22], [0.56, 3.5, 34], [0.44, 2.4, 12]]) { const q = Bp(k); C.raw(`<path d="M${f(q[0])},${f(q[1] + 3)}L${f(q[0])},${f(q[1] + dy - r)}" stroke="${EL.INKC.water.body}" stroke-width="2.2" stroke-linecap="round"/>`); EL.drop(C, [q[0], q[1] + dy], r, 'water', [0, 1]); }
  return C.svg();
};
