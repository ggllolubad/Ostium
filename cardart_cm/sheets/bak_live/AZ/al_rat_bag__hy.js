'use strict';
// Rat Bag (B+ pass 2026-12-22). A granary. He holds a big sack bottom up by its two corners and shakes it -> a solid mass of brown rats, backs lit, falls out of its mouth and spreads over the boards -> it has
// reached two foes: they are climbing them. Layers: granary -> him -> second foe, rats -> first foe, rats -> floor rats by depth -> sack -> mouth rats -> fists.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), E3 = require('../parts_el3'), A2 = require('../parts_al2'), A3 = require('../parts_al3'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_rat_bag', { land: [420, 440] }), c = A3.granary(C), lit = '#ffd890', L = [600, 60], r = PV.rng11(8); PV.halo(C, [600, 60], 460, 0.5, '#ffd080');
  const cN = [652, 138], cF = [756, 112], o = { at: [896, 352], scale: 0.94, mirror: true, hide: ['flask', 'apron'] }, R = A.fig(C, { torso: 2, head: 10, thigh_n: 14, shin_n: 6, thigh_f: -18, shin_f: 12 }, o, { f: cN, n: cF }); PV.log('al_rat', `dn ${R.dn} df ${R.df} head ${R.bbox('head').map(Math.round)}`); A2.shadow(C, 896, 596, 170, 14); K.lit(C, () => R.draw(), { dx: -6, dy: 4, rim: lit });
  const rat = (p, a, k, x) => A3.ratRun(C, p, a, k, Object.assign({ tone: Math.floor(r() * 4), seed: Math.floor(r() * 99) }, x));
  const M2 = E3.stand(C, [372, 536], 0.76, { bend: [0, 0, 2, 8, 14], dy: [0, 0, 2, 6, 10], face: 1, head: 8, L, lit, eyes: 'wide', seed: 8, glow: 0.34, nearTop: true, near: { el: [-104, -190], wr: [-140, -300], hand: 'open', sh: [-40, -236] }, far: { el: [118, -190], wr: [150, -296], hand: 'open', sh: [62, -238] } }); rat(M2.at(9, 0.1), -72, 0.62, { pose: 'climb' }); rat(M2.at(17, -0.5), -104, 0.56, { pose: 'climb', flip: false }); rat(M2.at(4, 0.9), -50, 0.6, { pose: 'leap', flip: true });
  const M1 = E3.stand(C, [156, 596], 0.98, { bend: [30, 12, -4, -14, -10], dy: [0, 2, 8, 14, 16], face: 1, head: 0, L, lit, eyes: 'wide', seed: 5, glow: 0.34, nearTop: true, near: { el: [-96, -150], wr: [-60, -76], hand: 'open', sh: [-40, -236] }, far: { el: [122, -230], wr: [140, -350], hand: 'open', sh: [60, -238] } }); rat(M1.at(6, 0.5), -80, 0.8, { pose: 'climb' }); rat(M1.at(13, -0.1), -66, 0.74, { pose: 'climb' }); rat(M1.at(20, 0.62), -112, 0.68, { pose: 'climb' }); rat(M1.H(-58, -150), -34, 0.6, { pose: 'climb' });
  const sh = (x, y, k) => A2.shadow(C, x, y + 27 * k, 62 * k, 7, 0.6);
  C.raw(`<ellipse cx="500" cy="556" rx="330" ry="44" fill="#0a0604" opacity="0.5" filter="url(#soft)"/>`);
  // the run across the floor: rows by depth, close by the sack and thinning toward the foes, every one its own way round
  for (const [x, y, k, a, fl, pose] of [[488, 494, 0.6, 3, 1, 'run'], [436, 520, 0.68, -3, 1, 'run'], [588, 540, 0.8, -8, 1, 'run'], [494, 550, 0.8, 4, 1, 'run'], [392, 552, 0.78, 10, 1, 'leap'], [742, 548, 0.8, -5, 1, 'run'], [650, 568, 0.9, 6, 1, 'run'], [550, 580, 0.92, -4, 1, 'leap'], [446, 588, 0.92, 3, 1, 'run'], [330, 584, 0.88, -10, 1, 'run'], [742, 594, 0.96, 2, 1, 'run'], [644, 606, 1.0, -3, 1, 'sit'], [520, 616, 1.02, 5, 1, 'run']]) { sh(x, y, k); rat([x, y], a, k, { flip: !!fl, pose }); }
  // seven of them in the air, each tumbling its own way, air between
  const mo = [702, 356]; A.sackDown(C, cN, cF, 226, { seed: 4 });
  for (const [x, y, a, k, fl, pose] of [[694, 366, 84, 0.6, 0, 'leap'], [628, 384, 158, 0.6, 0, 'leap'], [738, 434, 118, 0.6, 0, 'leap'], [566, 420, -28, 0.62, 1, 'run'], [664, 446, 28, 0.62, 0, 'leap'], [508, 452, 200, 0.62, 0, 'leap']]) rat([x, y], a, k, { pose, flip: !!fl });
  R.top(['hand_f', 'hand_n']);
  return C.svg();
};
