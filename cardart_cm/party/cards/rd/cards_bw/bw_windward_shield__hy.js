'use strict';
// Windward Shield (restaged 2026-12-22). Open snow, no shelter for miles, a field fence going under at the left. The storm comes flat from the right -> he faces into it, his shoulder and both hands to the inner side of his door, one hand in each strap; the snow has set in a thick white mass on its outer side and the wind climbs over it and tears past above
// -> close behind his back the duelist stands upright in still air, turned away, cloak drawn round him, not a flake on it. We see the door from its inner side. Anchor: his two hands in the straps. Layers: plain, far wind -> still air -> packed snow -> door, straps -> him -> hands -> duelist -> wind over the top, along the ground.
const K = require('../r2kit'), V = require('../parts_lvb'), B2 = require('../parts_bm2'), PV = require('../parts_pv'), W = require('../parts_bw'), BM = require('../parts_bm'), G2 = require('../parts_grip'), B5 = require('../parts_bw5'), B = require('../parts_bw6'), Z = require('../parts_bw7'), Q4 = require('../parts_fix4'), { hy } = K;
module.exports = () => {
  const C = hy.card('bw_windward_shield', { land: [800, 300] }), lit = '#e8f4ff'; Q4.snowPlain(C);
  W.flatSnow(C, [[[[1180, 60], [900, 54], [600, 46], [300, 60], [-60, 84]], 40, 90, 0.5]], { seed: 4 });
  PV.halo(C, [470, 380], 290, 0.45, '#ffe8c8');
  // the door: its near edge toward us at the right, its far edge behind him
  const q = [[716, 148], [880, 92], [884, 586], [718, 530]], th = [24, 3], e0 = [q[1][0] + th[0], q[1][1] + th[1]], e1 = [q[2][0] + th[0], q[2][1] + th[1]];
  Q4.windPack(C, [e0[0] - 4, e0[1] + 4], [e1[0] - 4, e1[1]], { seed: 6 });
  C.raw('<path d="M560,560L720,530L900,592L860,606L600,606Z" fill="#1c3450" opacity="0.55" filter="url(#soft)"/>');
  const P = B5.hisDoor(C, q, { edge: 'r', th, back: true, kn: 'r', lx: -1, seed: 6, col: '#80593a' }); W.crust(C, [[714, 146], [796, 117], [884, 90], [906, 96]], 12, { seed: 5 });
  const hf = P(0.32, 0.31), hn = P(0.56, 0.56); G2.strapGrip(C, hf, 14, 1.0); G2.strapGrip(C, hn, 122, 1.12);
  const R = W.him(C, { torso: 15, head: -4 }, { at: [622, 366], scale: 0.86, feet: { n: [512, 560], f: [672, 556] }, lit: { dx: 5, dy: 4, rim: '#b4c6d4' } }, { n: { to: hn, len: 1.4, bend: 1, grip: 122 }, f: { to: hf, len: 1.3, bend: 1, grip: 14 } });
  R.shadow(600); V.still(C, () => V.calm(C, () => R.farArm())); V.calm(C, () => R.draw({ far: false, near: false })); V.still(C, () => { R.top('f', ['hand']); R.top('n'); });
  // the duelist, back to his back, in the lee
  Z.mir(C, 494, () => { const d = BM.duel(C, { torso: 0, head: 8, cape: 0 }, { at: [560, 356], scale: 0.8, hide: ['rapier', 'dagger', 'cape', 'torso', 'pelvis', 'upperarm_n', 'forearm_n', 'upperarm_f', 'forearm_f', 'hand_f', 'thigh_n', 'thigh_f'] }, { n: [600, 286], f: [606, 272], feet: { n: [532, 566], f: [592, 563] } }, { lit: '#ffe8c8', dx: -5 }); B.clip(C, 'M440,60H720V300H440Z', () => d.put()); Q4.sideBoot(C, [570, 575], 1, 0.86, { h: 70, col: '#483222' }); Q4.sideBoot(C, [528, 582], 1, 0.92, { h: 74 });
    Q4.stillCloak(C, [566, 200], 334, 62, [604, 282]); V.clutch(C, [604, 284], 0.8, -1); d.top(['head']); });
  // the wind: full on the packed side, up over the door's top and away; low along the ground past them
  W.flatSnow(C, [[[[1190, 210], [1120, 206], [1050, 180], [985, 110], [900, 52]], 60, 110, 0.95], [[[1190, 350], [1110, 350], [1030, 334]], 80, 90, 0.95], [[[1190, 480], [1120, 484], [1060, 476]], 60, 70, 0.95], [[[985, 96], [900, 44], [760, 24], [560, 26], [300, 50], [-60, 120]], 22, 210, 0.95], [[[930, 66], [800, 40], [600, 50], [360, 90], [-60, 200]], 18, 60, 0.7], [[[1190, 588], [1080, 604], [860, 612], [600, 613], [300, 610], [-60, 600]], 10, 110, 0.8]], { seed: 9 });
  return C.svg();
};
