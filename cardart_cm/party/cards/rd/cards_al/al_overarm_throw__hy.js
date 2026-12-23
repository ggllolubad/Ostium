'use strict';
// Overarm Throw (AA, 2026-12-23). An orchard in September. The Billman's hook has a foe's shield by its rim and has just hauled foe and all forward, off its balance -> from the top of the orchard wall behind him the Alchemist has thrown over his
// shoulder, arm through to its end -> and the bottle comes spinning at us, huge, straight over the foe's head. Layers: trees -> wall -> Alchemist on it -> axe arm, foe, shield, bill -> Billman -> trail -> bottle.
const K = require('../r2kit'), BM = require('../parts_bm'), B6 = require('../parts_bm6'), PV = require('../parts_pv'), Z = require('../parts_al6'), { hy, f, smooth, INK } = K;
module.exports = () => {
  const C = hy.card('al_overarm_throw', { land: [470, 200] }), lit = '#ffeab4', L = [300, 40], r = Z.rng(4);
  Z.sky(C, 380, ['#8ea4a4', '#d0cca4', '#f8e4ac'], { cl: '#fffae8', op: 0.55, seed: 3 }); PV.halo(C, [180, 150], 420, 0.6, '#fff2c8');
  C.raw(`<path d="M-10,340Q180,290 380,322T760,300T1130,318V430H-10Z" fill="#a8a468" stroke="none"/>`);
  for (const [x, y, h, s, k] of [[40, 372, 170, 3, 0.42], [205, 368, 150, 5, 0.38], [365, 366, 160, 8, 0.4], [520, 366, 150, 11, 0.38], [668, 366, 165, 14, 0.42], [830, 368, 150, 17, 0.4]]) Z.appleTree(C, [x, y], h, { seed: s, k, hz: '#d8cc90', fruit: 18 });
  Z.appleTree(C, [110, 420], 330, { seed: 21, k: 0.8, fruit: 34 }); Z.appleTree(C, [1090, 420], 360, { seed: 24, k: 0.8, fruit: 34 });
  const top = x => 404 + 8 * Math.sin(x / 130) - x * 0.012; Z.dryWall(C, -20, 1140, top, x => 520, { seed: 6, cope: false }); Z.slabTop(C, -20, 1140, top, { seed: 5 });
  Z.grass(C, 508, 640, { seed: 8 }); C.raw(`<rect x="-10" y="500" width="1140" height="22" fill="#1c1c0c" opacity="0.45" ${Z.blur(C, 6)}/>`);
  for (const [x, y, z] of [[600, 560, 8], [640, 584, 9], [520, 590, 9], [1010, 576, 9], [1060, 596, 10], [90, 590, 9]]) C.raw(`<circle cx="${x}" cy="${y}" r="${z}" fill="#a8301c" stroke="${INK}" stroke-width="3"/><circle cx="${x - 3}" cy="${y - 3}" r="2.4" fill="#ffd8b0"/>`);
  // him, on the wall's copes, thrown right through
  const hand = [800, 156], R = Z.al(C, { torso: 24, head: -10, thigh_n: 30, shin_n: 2, foot_n: -20, thigh_f: -34, shin_f: 30, foot_f: 6 }, { foot: [982, 394], scale: 0.62, mirror: true, lit: { dx: 5, dy: 4, rim: lit } }, { f: { to: hand, hand: 'open', front: true, turn: 10 }, n: { to: [1046, 252], hand: 'fist' } }); R.put();
  // the foe, hauled forward by its shield
  const F = { L, lit, eyes: 'wide', seed: 6, glow: 0.24 };
  Z.shade(C, 250, 602, 170, 14, 0.6);
  const M = Z.foe(C, [204, 604], 420, { ...F, k: 0.8, face: 1, bend: [-50, -34, -8, 34, 74], dy: [0, 0, 6, 30, 60], head: -30, shadow: false, back: { sh: [214, 330], el: [116, 318], wr: [72, 228], a: -100, kind: 'axe', L: 104, side: 1 } });
  // the shield on its arm, the hook over the rim, the haft drawn in
  const b = B6.billAt(C, [1040, 352], [494, 392], { side: -1, k: 0.74, hk: 1.4 }), h = b.heel; require('../parts_al5').foeArm(C, M, [244, 396], [330, 486], [430, 498], 0.8, { hand: null, r: [38, 33, 26] }); b.put();
  BM.roundShield(C, [h[0] - 26, h[1] + 88], 98, { sq: 0.84, a: 80, col: '#6a4a2a', lite: '#ffe0a8', seed: 5 }); b.over([[100, 30], [118, 12], [205, 12], [210, 95], [100, 95]]);
  const P = BM.man(C, { at: [826, 432], scale: 0.64, mirror: true, pose: { torso: -20, head: 10 }, feet: { n: [914, 582], f: [730, 590] }, bill: b, n: 0.26, f: 0.74, noBill: true, lit, dx: -4, el: { n: 1 } }); Z.shade(C, 824, 600, 150, 12, 0.6); P.putWith(b);
  // the bottle: over everything, close to us, and the air it comes through
  const B = [540, 156]; for (const [q, w, o] of [[[[hand[0] - 16, hand[1] - 8], [700, 118], [620, 112], [560, 128]], [1, 6, 15, 26], 0.34], [[[hand[0] - 20, hand[1] + 6], [700, 160], [640, 170], [590, 176]], [1, 4, 9, 14], 0.3]]) C.raw(`<path d="${require('../parts_al').ribD(q, w, 40, 0.1, 3)}" fill="#fff4cc" opacity="${o}" ${Z.blur(C, 3)}/>`);
  PV.halo(C, B, 210, 0.5, '#ffc860'); Z.spinMarks(C, B, 132, { seed: 5 }); Z.bigBottle(C, B, -146, 0.88);
  return C.svg(); };
