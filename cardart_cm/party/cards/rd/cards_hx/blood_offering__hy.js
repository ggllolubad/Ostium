'use strict';
// Blood Offering (new picture 2026-12-22). A long barrow on a moor just after sunset. She has come from a fight with a foe's arrow broken off short in her shoulder; she kneels and lets that wound pay: the blood runs down her bare arm, over the hand, off her fingers -> into the great silver cup, brim full; what spills over, the roots at its foot take. The arrow's feathered half lies in the grass.
// She makes no wound and holds no blade. Anchor: fingers and the cup's mouth. Layers: moor, barrow -> her -> her far hand on her knee -> roots, cup -> her bare near arm, stump, blood -> drops.
const K = require('../r2kit'), U = require('../parts_du2'), H = require('../parts_hx3'), J = require('../parts_hx4'), L6 = require('../parts_hx6'), E6 = require('../parts_el6'), Z = require('../parts_hxt'), Y = require('../parts_x2'), N = require('../parts_hxu'), HZ = require('../parts_hxz'), { hy } = K;
module.exports = () => {
  const C = hy.card('blood_offering', { land: [620, 430] }), lit = '#ffd0a0'; Z.barrowDusk(C);
  const s = 1.36, fl = 574, o = { at: [290, fl - 118 * s], scale: s, hide: ['pin', 'poppet', 'upperarm_n', 'forearm_n', 'hand_n', 'hand_f'] }, pose = { drained: true, torso: 12, head: 6, thigh_n: -6, shin_n: 80, thigh_f: -58, shin_f: 44, skirt: 10 };
  const R0 = U.fit(C, 'hexweaver', Object.assign({}, pose), o, {}), kn = R0.J('shin_f'), R = U.fit(C, 'hexweaver', Object.assign({}, pose), o, { f: [kn[0] - 30, kn[1] + 6] });
  U.feetShadow(C, [150, 480], fl + 12, 1.1); J.litClean(C, R, { dx: -6, dy: 4, rim: lit }); L6.clean(C, () => R.top(['forearm_f'])); { const w2 = R.J('hand_f'); J.plain(C, () => E6.hand6(C, w2, 38, 0.44, { sk: J.SK || '#b8967a', light: 0, side: 1, fg: { thumb: { d: -40, b: [20] }, index: { d: -8, b: [26, 24] }, middle: { d: 0, b: [28, 24] }, ring: { d: 8, b: [28, 22] }, little: { d: 18, b: [26, 20] } } }).draw()); J.wristRag2(C, w2, 20, 17); }
  const sh = R.J('upperarm_n'), el = [sh[0] + 106, sh[1] + 78], wr = [588, 330], arm = Z.bareArm(C, R, s, sh, el, wr, { sleeve: 0, end: 9 }); if (process.env.HXDBG) console.log('sh', sh, 'el', el);
  Y.grass(C, [[90, 540, fl + 22, fl + 26, 60, 22]], { lit: '#e0b880', dark: '#14160c', mid: '#5c6038' });
  const hit = 0.42, cx = 664, W = 98, cup = Z.offerCup(C, [cx, 468], W, 590, { q: hit });
  Z.trickle(C, [[cx + W * 0.62, 486], [cx + W * 0.7, 506], [cx + W * 0.56, 526], [cx + W * 0.34, 536]], 6, 7, { bead: true });
  // her arm: bare from the torn sleeve down, the hand hanging from the wrist
  K.lit(C, () => arm.put(), { dx: -2, dy: 3, rim: '#d8a880' });
  HZ.underShawl(C, R, [[50, -22], [58, 6], [46, 36], [20, 60], [-12, 74]].map(p => [sh[0] + p[0], sh[1] + p[1]]), arm, s, { dx: -6, dy: 4, rim: lit }, { into: [-0.8, -0.6], deep: 62, ext: 6, w: 7, top: [0.3, 1.0], both: 1.1 });
  let h; J.plain(C, () => { h = E6.hand6(C, wr, 50, 0.54, { fade: true, sk: '#b09a82', light: 0, side: 1, fg: { thumb: { d: -34, b: [22] }, index: { d: -8, b: [12, 12] }, middle: { d: 0, b: [12, 14] }, ring: { d: 7, b: [14, 14] }, little: { d: 15, b: [16, 14] } } }); h.draw(); });
  // the wound: a foe's arrow, broken off; the blood finds its own ways down
  const q = arm.at, T = i => h.tips[i], p = q(0.64, -0.05); HZ.gash(C, p, 21, 12, 40, [], { seed: 6, drops: 0 }); Z.arrowStump(C, p, 150, 66, 1.2);
  // it keeps to the arm's underside, as water would, but unevenly: it gathers at the elbow and drips there, runs on thin, swells, breaks off for a hand's breadth, starts again
  Z.trickle(C, [q(0.68, 0.2), q(0.76, 0.5), q(0.84, 0.5), q(0.92, 0.74), q(0.99, 0.9)], 5.4, 3);
  N.unevenRun(C, [q(0.94, 0.74), q(1.04, 0.86), q(1.14, 0.62), q(1.24, 0.72), q(1.36, 0.92), q(1.44, 0.84)], [[0, 4], [0.2, 6.4], [0.5, 2.4], [0.8, 4.4], [1, 1.6]], 4);
  N.unevenRun(C, [q(1.36, 0.3), q(1.45, 0.38), q(1.54, 0.64)], [[0, 2.4], [0.6, 3.6], [1, 2]], 6);
  N.unevenRun(C, [q(1.52, 0.7), q(1.63, 0.5), q(1.74, 0.82), q(1.88, 0.66), h.P(-6, 22), h.P(16, 20)], [[0, 1.4], [0.3, 5], [0.55, 2.2], [0.8, 3.8], [1, 3.4]], 7);
  Z.trickle(C, [h.P(6, 22), h.P(24, 16), h.P(46, 4), h.P(84, 2), h.P(112, -6), h.P(142, -8), T(2)], 4, 3);
   Z.trickle(C, [h.P(30, 14), h.P(54, 28), h.P(92, 22), h.P(120, 20), T(3)], 3.2, 5);
  { const b = q(1.0, 0.92); Z.trickle(C, [[b[0], b[1] - 3], [b[0] + 1, b[1] + 8], [b[0], b[1] + 19]], 6, 50, { bead: true }); H.bloodDrop(C, [b[0], b[1] + 46], 4); H.bloodDrop(C, [b[0] + 1, b[1] + 82], 3.2); }
  // off the fingers into the cup
  const t = T(2), y = cup.hit[1]; H.bloodDrop(C, [t[0] + 1, t[1] + 12], 4.4); H.bloodDrop(C, [t[0], t[1] + 30], 3.4); const t3 = T(3); H.bloodDrop(C, [t3[0], t3[1] + 14], 4.2);
  for (const [x, y, z] of [[cx + W * 0.36, 556, 3.6], [cx + W * 0.34, 578, 3]]) H.bloodDrop(C, [x, y], z);
  Z.arrowEnd(C, [930, 566], -9, 132, 1.1);
  Y.grass(C, [[560, 780, 596, 600, 26, 17], [860, 1000, 584, 588, 22, 16]], { lit: '#e0b880', dark: '#14160c', mid: '#5c6038', seed: 9 }); Z.redGrass(C, cx + W * 0.42, 602, 54); if (process.env.HXDBG) console.warn('HY tips', T(2), T(3), 'hit', cup.hit);
  return C.svg();
};
