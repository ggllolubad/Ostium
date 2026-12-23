'use strict';
// Say It Aloud (WD, 2026-12-23). Snow outside the wall of a hide tent. The cold has shut the Elementalist's mouth: black frost has grown over his hood and cheek. Nose to nose the Billman shouts at him -> the shout can be seen, front after front -> it strikes the frost off his face and hood, and the pieces fly.
// Close. Anchor: mouth and first fronts. Layers: tent wall, snow -> Elementalist, frost left on the lee side -> Billman, open mouth, hand on the other's shoulder -> voice -> pieces.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), M2 = require('../parts_el2'), S = require('../parts_sh1'), A3 = require('../parts_al3'), X1 = require('../parts_x1'), V4 = require('../parts_ve4a'), G = require('../parts_wo1'), D = require('../parts_wo4'), { hy } = K;
module.exports = () => { const C = hy.card('w_silence_say_it_aloud', { land: [560, 240] });
  D.hideWall(C, {});
  const s = 1.7, m = M2.mage(C, { torso: -4, head: -4 }, { at: [862, 668], scale: s, mirror: true, course: 'void', legs: null, lit: { dx: -6, dy: 4, rim: '#fff0d0' } }, { n: { to: [742, 660], grip: 200, bend: 1 }, f: { to: [690, 640], grip: 200, bend: 1 } });
  V4.bright(C, 1.14, () => m.draw()); const em = m.mouth(), E = (x, y) => [em[0] + x, em[1] + y];
  // what is left of the frost, on the side away from the voice
  D.blackFrost(C, [E(30, -146), E(76, -140), E(112, -96), E(124, -50)], 30, { seed: 5, n: 22 }); D.blackFrost(C, [E(110, -30), E(170, -40), E(222, 0), E(252, 70), E(262, 130)], 34, { seed: 7, n: 26 }); D.blackFrost(C, [E(74, -8), E(64, 30), E(40, 44)], 20, { seed: 9, n: 8 });
  const P = BM.man(C, { at: [340, 690], scale: s, pose: { torso: 8, head: -8 }, noBill: true, lit: '#fff0d0', dx: 5, f: [738, 400], n: [520, 650], fs: 0.05 });
  // his glow stays off the other man; his far hand is laid open on the other's shoulder, the fingers over its edge
  G.clip(C, 'M-10,-10H604V622H-10Z', () => P.put()); S.halo(C, 0, () => G.clip(C, 'M604,-10H1130V622H604Z', () => P.put()));
  { const H1 = A3.gloveHand(C, [742, 398], -16, 0.6, { sk: '#5a3e2c', side: 1, fg: { index: { d: -8, b: [6, 10] }, middle: { d: -1, b: [8, 12] }, ring: { d: 6, b: [10, 14] }, little: { d: 13, b: [12, 16] }, thumb: { d: -46, b: [16] } } }); H1.draw();
    // the gauntlet's cuff over wrist and sleeve
    const u = [0.72, -0.69], v = [0.69, 0.72], c = [738, 406], Z = (x, y) => [c[0] + u[0] * x + v[0] * y, c[1] + u[1] * x + v[1] * y]; X1.body(C, D.G0([Z(-34, -37), Z(-6, -31), Z(17, -28), Z(22, 0), Z(17, 28), Z(-6, 32), Z(-34, 38), Z(-28, 0)], true, 0.5), { col: '#5a3e2c', dark: '#170d08', lite: '#c89a70', w: 5, r: 12, sh: [4, 6] }); X1.line(C, [Z(-24, -34), Z(-18, 0), Z(-24, 35)], 2.6, '#170d08', 0.8); X1.line(C, [Z(12, -27), Z(17, 0), Z(12, 27)], 2.4, '#c89a70', 0.6); }
  const n = [526, 284], mo = [n[0] + 6, n[1] + 36]; S.bawl(C, n, 1.5, 0, 1, { skin: '#90705a', shade2: '#745644' });
  const a = Math.atan2(em[1] - 20 - mo[1], em[0] - mo[0]) * 57.3; D.shout(C, mo, a, 170, { half: 30, r0: 40, n: 5, lines: 0 });
  D.blackFrost(C, [[0, -99], [1, -99]], 1, { n: 0, loose: [[E(0, -96), 13, 20], [E(-26, -128), 17, 70], [E(20, -190), 20, -30], [E(-60, -172), 11, 40], [E(84, -200), 24, 10], [E(150, -170), 19, 60], [E(190, -120), 15, 0], [E(230, -90), 22, -20], [E(-14, 52), 11, 130], [E(-40, 92), 15, 160], [E(12, 84), 9, 90], [E(150, -230), 12, 45], [E(270, -40), 13, 30], [E(-90, -120), 8, 0]].map(([p, z, t]) => [p[0], p[1], z, t]) });
  return C.svg(); };
