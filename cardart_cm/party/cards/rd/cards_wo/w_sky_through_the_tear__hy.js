'use strict';
// Through the Tear (WE, 2026-12-23). The last landing of a stair that hangs in the storm; beyond its edge the sky has a rent in it, black behind, stars in the black. A foe was coming through -> the Billman has his bill's hook behind the rim of its shield and leans back with all his weight -> the foe is dragged out over the lip of the rent, and the violet light tears along with it and runs over it in branches.
// Anchor: the hook behind the shield's rim. Layers: storm -> rent -> foe, clipped at the rent's far lip -> near lip, branches -> stair -> shield -> bill -> Billman.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), A5 = require('../parts_al5'), S1 = require('../parts_sh1'), G = require('../parts_wo1'), H = require('../parts_wo2'), J = require('../parts_wo5'), FX = require('../parts_fxd'), F8 = require('../parts_fix8'), { hy } = K;
module.exports = () => { const C = hy.card('w_sky_through_the_tear', { land: [700, 300], course: 'void' }), lit = '#e0c8ff';
  J.violetStorm(C, { seed: 12 }); J.goldIsle(C, [130, 200], 80, 70, { dim: 0.62, cols: [[-0.4, 56, 13], [0.2, 30, 13, true], [0.65, 62, 13]], seed: 4 }); J.goldIsle(C, [560, 96], 46, 40, { dim: 0.74, cols: [[-0.4, 34, 9], [0.4, 20, 9, true]], seed: 7 });
  const T = J.skyTear(C, [[950, 14], [908, 110], [896, 250], [910, 380], [948, 480], [1000, 566]], [6, 64, 120, 124, 78, 8], { seed: 9 }); T.far();
  // the foe: hem and far side still in the dark; from the waist up it is out, over the near lip
  const k = 0.82, sp = [[960, 548], [930, 478], [890, 410], [842, 344], [816, 292]], foe = () => PV.cloak(C, { spine: sp, w: [96, 96, 90, 82, 42], k, face: -1, head: -16, L: [560, 260], lit, glow: 0.12, eyes: 'wide', seed: 6, shadow: false }); let M;
  G.clip(C, T.d, () => { M = foe(); }); T.near();
  // the bill has gone into the boards of the shield up to its shoulder; he hauls on it
  const hit = [622, 282], ba = -7, u = [Math.cos(ba * G.D2), Math.sin(ba * G.D2)], hk = 1.12, mk = q => { const t = [hit[0] + u[0] * q, hit[1] + u[1] * q]; return BM.bill(C, [t[0] - u[0] * 585, t[1] - u[1] * 585], t, { side: 1, k: 0.9, hk }); }, b = mk(46 * mk(50).hk), sc = [640, 344];
  H.armed(C, { rim: lit }, [888, 330], [972, 262], [964, 172], k, -98, { kind: 'axe', L: 92, back: 60, W: 72, side: -1 });
  G.clip(C, 'M400,-60H1010V352L880,452L700,470L400,470Z', foe);
  A5.foeArm(C, M, M.at(24.4, 0.3), [738, 392], [664, 348], k, { hand: 'fist' });
  S1.heater(C, sc, 158, 214, -15, { sq: 0.66, c0: '#3c3470', c1: '#b8a878', side: 1, seed: 8, boss: false, lit: '#f0e4ff' });
  FX.stuckIn(C, hit, ba, 80, 13, { seed: 8, split: 84 }); const bill = () => F8.clipOut(C, G.PL([b.at(168, -7), b.at(240, -14), b.at(240, 14), b.at(168, 7)]), () => b.put()); bill();
  for (const [x, y, a, l, w] of [[596, 226, -120, 38, 7], [640, 218, -80, 30, 6]]) J.splint(C, [x, y], a, l, w);
  // violet light come out with it, running over it in branches
  for (const [q, w] of [[[M.at(8, -0.6), M.at(13, -0.1), M.at(18, 0.2), M.at(22, -0.2)], 6], [[M.at(10, 0.9), M.at(15, 0.6), M.at(20, 0.75)], 5], [[[884, 300], [800, 352], [728, 380], [676, 340]], 5]]) H.zig(C, q, w, { seed: Math.round(q[0][0]), br: 4, cols: ['#8c60ff', '#e4d4ff', '#ffffff'], len: 44, amp: 0.22 });
  // the stair's landing, and him
  J.landing5(C, { x1: 600, y: 566, dep: 100 });
  const P = BM.man(C, { at: [334, 344], scale: 0.88, pose: { torso: -31, head: 20 }, feet: { n: [214, 528], f: [448, 520] }, bill: b, n: 0.1, f: 0.94, noBill: true, lit, dx: 5 }); G.shade(C, 330, 556, 180, 12, 0.6);
  P.put(); G.clip(C, 'M-60,-60H500V700H-60Z', bill); P.over(['fist_f', 'arm_n', 'spaulder', 'fist_n']);
  return C.svg(); };
