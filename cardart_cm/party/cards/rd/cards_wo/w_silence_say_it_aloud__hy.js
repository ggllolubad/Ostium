'use strict';
// Say It Aloud (WD, 2026-12-23). Snow outside the wall of a hide tent. The cold has shut the Elementalist's mouth: black frost has grown over his hood and cheek. Nose to nose the Billman shouts at him -> the shout can be seen, front after front -> it strikes the frost off his face and hood, and the pieces fly.
// Close. Anchor: mouth and first fronts. Layers: tent wall, snow -> Elementalist, frost left on the lee side -> Billman, open mouth, hand on the other's shoulder -> voice -> pieces.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), M2 = require('../parts_el2'), S = require('../parts_sh1'), V4 = require('../parts_ve4a'), G = require('../parts_wo1'), D = require('../parts_wo4'), { hy } = K;
module.exports = () => { const C = hy.card('w_silence_say_it_aloud', { land: [560, 240] });
  D.hideWall(C, {});
  const s = 1.7, m = M2.mage(C, { torso: -4, head: -4 }, { at: [862, 668], scale: s, mirror: true, course: 'void', legs: null, lit: { dx: -6, dy: 4, rim: '#fff0d0' } }, { n: { to: [742, 660], grip: 200, bend: 1 }, f: { to: [690, 640], grip: 200, bend: 1 } });
  V4.bright(C, 1.14, () => m.draw()); const em = m.mouth(), E = (x, y) => [em[0] + x, em[1] + y];
  // what is left of the frost, on the side away from the voice
  D.blackFrost(C, [E(30, -146), E(76, -140), E(112, -96), E(124, -50)], 30, { seed: 5, n: 22 }); D.blackFrost(C, [E(110, -30), E(170, -40), E(222, 0), E(252, 70), E(262, 130)], 34, { seed: 7, n: 26 }); D.blackFrost(C, [E(74, -8), E(64, 30), E(40, 44)], 20, { seed: 9, n: 8 });
  const P = BM.man(C, { at: [340, 690], scale: s, pose: { torso: 8, head: -8 }, noBill: true, lit: '#fff0d0', dx: 5, f: [764, 396], n: [520, 650], open: { f: -8 } }); P.put();
  const n = [526, 284], mo = [n[0] + 6, n[1] + 36]; S.bawl(C, n, 1.5, 0, 1, { skin: '#8c6248', shade2: '#6a4632' });
  const a = Math.atan2(em[1] - 20 - mo[1], em[0] - mo[0]) * 57.3; D.shout(C, mo, a, 170, { half: 30, r0: 40, n: 6, lines: 0 });
  D.blackFrost(C, [[0, -99], [1, -99]], 1, { n: 0, loose: [[E(0, -96), 13, 20], [E(-26, -128), 17, 70], [E(20, -190), 20, -30], [E(-60, -172), 11, 40], [E(84, -200), 24, 10], [E(150, -170), 19, 60], [E(190, -120), 15, 0], [E(230, -90), 22, -20], [E(-14, 52), 11, 130], [E(-40, 92), 15, 160], [E(12, 84), 9, 90], [E(150, -230), 12, 45], [E(270, -40), 13, 30], [E(-90, -120), 8, 0]].map(([p, z, t]) => [p[0], p[1], z, t]) });
  return C.svg(); };
