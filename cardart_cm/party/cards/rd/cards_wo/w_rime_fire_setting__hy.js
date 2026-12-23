'use strict';
// Fire-Setting (WC, 2026-12-23). The foot of an ice face where the miners of the Rime have set their fires. The Billman has stuck a burning faggot on the spike of his bill and rams it against a foe cased in frost -> the ice on it splits, and fire shows in every crack.
// Anchor: the faggot on the foe's breast. Layers: ice face, fire holes, snow -> foe in ice -> cracks -> faggot, flames -> bill -> him -> chips.
const K = require('../r2kit'), PV = require('../parts_pv'), BM = require('../parts_bm'), EY = require('../parts_ey'), A = require('../parts_al'), A2 = require('../parts_al2'), A5 = require('../parts_al5'), V = require('../parts_pv5'), G = require('../parts_wo1'), I = require('../parts_wo3'), { hy } = K;
module.exports = () => { const C = hy.card('w_rime_fire_setting', { land: [660, 330], course: 'fire' }), P = [650, 330], lit = '#ffc888';
  I.iceWall(C, [[-10, -10], [1130, -10], [1130, 520], [-10, 520]], { L: P, R: 360, seed: 6 });
  I.fireHole(C, [170, 452], 92, 150, { seed: 3 }); I.fireHole(C, [420, 446], 74, 116, { live: 0.7, seed: 5 }); I.fireHole(C, [1010, 452], 100, 170, { seed: 8 });
  I.snowFloor(C, 440, { L: [660, 560] });
  PV.halo(C, P, 330, 0.8, '#ff9a40');
  const foe = () => { V.armed(C, [852, 300], [946, 300], [982, 200], 0.86, -80, { kind: 'axe', L: 104, side: -1, rim: lit }); return A5.foeTall(C, [798, 600], 486, { k: 0.86, face: -1, bend: [10, 0, -4, 10, 30], head: -16, L: P, lit, glow: 0.2, eyes: 'wide', seed: 5 }); };
  G.shade(C, 800, 602, 150, 13); let M; I.cased(C, () => { M = foe(); }, 11, [660, 90, 1020, 610], { over: 0.55, seed: 5, avoid: [[798, 170, 90], [980, 90, 60], [970, 200, 50]] });
  // the ice on it splitting from the fire outward
  PV.halo(C, [706, 330], 120, 0.9, '#ff8a28'); BM.onRobe(C, M, () => { const F = (q, w, b, sd, o = {}) => I.fireCrack(C, q, w, 1.2, { branch: b, seed: sd, glow: 0.6, lip: null, m: 9, ...o });
    F([[690, 318], [742, 306], [776, 330], [826, 300], [880, 318], [910, 300]], 20, 4, 3); F([[690, 344], [730, 392], [748, 452], [796, 486], [806, 530]], 22, 3, 5); F([[694, 300], [736, 262], [770, 254]], 12, 1, 7); F([[690, 360], [704, 430], [698, 500], [728, 560]], 13, 1, 12); F([[776, 330], [806, 384], [830, 420]], 11, 3, 11); });
  A5.foeArm(C, M, M.at(23.6, -0.62), [916, 420], [858, 500], 0.86, { hand: 'open' });
  // the faggot on the spike of the bill
  const b = BM.bill(C, [96, 322], [668, 306], { k: 0.95, hk: 1.3, side: 1 }), man = BM.man(C, { at: [286, 392], scale: 0.86, pose: { torso: 20, head: 2 }, feet: { n: [150, 566], f: [418, 566] }, bill: b, n: 0.2, f: 0.9, noBill: true, lit, dx: 5 }); G.shade(C, 290, 594, 190, 14); man.putWith(b);
  A2.tornFire(C, [A2.tongue([690, 250], -96, 130, 26, 20, 2), A2.tongue([704, 290], -78, 150, 30, 16, 3), A2.tongue([676, 300], -110, 110, 24, -18, 4), A2.tongue([700, 360], -70, 100, 24, 20, 5), A2.tongue([690, 410], -60, 80, 20, 20, 6)], [], { seed: 8, warp: 24, r: [4, 10, 17], eat: 0.1, glow: 0.7 });
  EY.faggot(C, [650, 430], [672, 214], { n: 13, W: 84, burn: 0, seed: 5 });
  A2.tornFire(C, [A2.tongue([654, 232], -100, 150, 26, -16, 7), A2.tongue([686, 236], -84, 190, 32, 14, 8), A2.tongue([672, 240], -92, 120, 34, 6, 3), A2.tongue([704, 270], -72, 110, 20, 16, 12), A2.tongue([646, 250], -112, 70, 14, -14, 9), A2.tongue([694, 340], -64, 60, 14, 16, 10), A2.tongue([686, 400], -50, 56, 13, 20, 11)], [], { seed: 11, warp: 20, r: [4, 9, 15], eat: 0.15, glow: 0.5 });
  I.plates(C, [700, 330], [[-20, 150, 14, 20], [30, 170, 16, 10], [60, 190, 20, 40], [80, 230, 14, 0], [110, 210, 18, 70], [10, 230, 12, 80]], { seed: 4 });
  return C.svg(); };
