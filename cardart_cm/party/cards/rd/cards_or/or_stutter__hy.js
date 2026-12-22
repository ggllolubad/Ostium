'use strict';
// Stutter (repair 2026-12-21). A plague street, shutters closed. Close to us she swings a heavy hand-bell: it is seen at both ends of its swing, the clapper striking each
// time -> the ring goes out as broken arcs, the same one again and again -> the foe holds its head, its outline jerked into three. Anchor: the bell's mouth.
// Layers: street -> foe's copies, foe -> arcs -> far bell -> her -> near bell -> her fist.
const K = require('../r2kit'), A = require('../parts_al'), PV = require('../parts_pv'), W = require('../parts_bw'), U = require('../parts_du2'), O = require('../parts_or2'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('or_stutter', { land: [560, 260] }), L = [560, 200], lit = '#dcd6e4'; O.plagueStreet(C);
  const mk = (dx, dy, x) => ({ spine: [[858, 660], [862, 550], [850, 450], [854, 380], [872, 312]].map(p => [p[0] + dx, p[1] + dy]), k: 1.12, face: -1, head: 12, L, lit, eyes: 'wide', seed: 6, glow: 0.26, shadow: false, near: { sh: [812 + dx, 404 + dy], el: [722 + dx, 350 + dy], wr: [772 + dx, 250 + dy], hand: 'open' }, far: { sh: [910 + dx, 400 + dy], el: [1006 + dx, 350 + dy], wr: [950 + dx, 236 + dy], hand: 'open', flip: true }, nearTop: true });
  PV.halo(C, [900, 300], 330, 0.35, '#e0d8ec'); for (const [dx, dy, col] of [[132, -26, '#8478ac'], [68, 14, '#b4a8d0'], [0, 0, lit]]) PV.cloak(C, Object.assign(mk(dx, dy), { lit: col }));
  const g = [404, 306], m1 = [560, 356], m0 = [300, 60];
  for (const [R, o] of [[150, 1], [214, 0.8], [282, 0.6], [350, 0.42]]) O.ring(C, [470, 290], R, -44, 44, o); 
  O.handBell(C, g, [534, 146], 150, { ghost: true, clap: 28 });
  const o = { at: [186, 510], scale: 1.5 }, R = O.orac(C, 'oracle', { torso: 8, head: 4 }, o, { n: g, f: [330, 470] }); R.draw();
  O.handBell(C, g, [566, 416], 172, { clap: -26 }); K.lit(C, () => R.top(['hand_n'])); O.knockLines(C, [540, 486], 10); O.knockLines(C, [598, 182], 10, 7); 
  return C.svg();
};
