'use strict';
// Stand Fast (batch bw-b2; redone by helper C, 2026-12-22). Burning stubble at night. A timber siege ram stands far back, dark -> one wave of fire and cinders rolls out from before it, along the ground, and rears against his door -> he has driven the door's foot into a dug furrow and gone low behind it, both hands hooked on its back edge, back leg straight: the wave breaks over the top and round the foot, and behind him the field is still.
// Anchor: the wave on the door's face. He is at the left (turned round 2026-12-22: Hunker has him at the right). Layers: field -> ram -> him, both arms -> furrow -> door -> hands -> wave -> cinders -> earth before the foot.
const K = require('../r2kit'), PV = require('../parts_pv'), W = require('../parts_bw'), B4 = require('../parts_bw4'), { overEdge } = require('../parts_grip'), Z = require('../parts_bw7'), { hy, smooth } = K;
module.exports = () => {
  const C = hy.card('bw_stand_fast', { land: [560, 330] }), fl = PV.flames; PV.flames = () => {}; try { B4.burningField(C, { sun: [900, 390] }); } finally { PV.flames = fl; }   // the field without its rows of little flames
  for (const [x, y, w] of [[60, 452, 60], [230, 446, 34], [412, 450, 46], [700, 447, 30]]) Z.line(C, [[x - w, y + 1], [x, y - 3], [x + w, y]], 4, '#ff9a48', 0.7, Z.BLUR(2));
  Z.siegeRam(C, 792, 1084, 462);
  const R = W.him(C, { torso: 32, head: -14 }, { at: [198, 418], scale: 0.88, feet: { n: [44, 556], f: [304, 562] }, lit: { dx: -6, dy: 5, rim: '#ffb468' } }, { n: { to: [474, 372], len: 1.45, bend: 1, grip: -84 }, f: { to: [460, 236], len: 1.6, bend: 1, grip: -84 } });
  R.shadow(606); R.draw(); Z.furrow(C, [574, 580], 104, 'back');
  const P = Z.door(C, [[480, 142], [610, 166], [650, 574], [520, 594]], [-28, 5], { L: [900, 380], lite: '#ffc078', seed: 9, hits: [[0.3, 0.32, 0.1]], tally: [0.16, 0.62, 0.18] });
  for (const y of [0.2, 0.54]) { const p = P(0, y); overEdge(C, [p[0] - 25, p[1] + 5], 4, 1.08, { lit: '#ffd8a8' }); }
  // the wave: low and long from the right, rearing on the boards, over the top in one crest, a short tongue round the foot
  const wave = smooth([[1160, 610], [960, 606], [780, 602], [680, 600], [610, 606], [548, 604], [622, 566], [628, 500], [616, 420], [604, 330], [596, 240], [588, 176], [548, 142], [492, 122], [440, 116], [500, 92], [580, 88], [636, 112], [664, 160], [680, 230], [706, 300], [752, 372], [820, 424], [920, 462], [1040, 484], [1160, 490]], true, 0.75);
  // its edge is all tongues, streaming the way it runs: long and short, some torn right off
  const licks = [[462, 104, 188, 130, 30, -0.12], [520, 92, 206, 108, 34, -0.3], [566, 84, 232, 74, 32, -0.35], [612, 96, 254, 104, 36, -0.4], [652, 134, 268, 70, 34, -0.3], [672, 184, 278, 128, 40, -0.28], [690, 250, 290, 84, 38, -0.3], [716, 306, 284, 146, 46, -0.26], [752, 358, 296, 86, 42, -0.3], [806, 404, 284, 168, 62, -0.34], [838, 420, 306, 62, 34, -0.2], [930, 452, 300, 88, 70, -0.42], [972, 462, 282, 52, 30, -0.2], [1076, 478, 290, 138, 78, -0.4], [560, 604, 184, 104, 22, 0.02], [610, 606, 172, 64, 18, 0], [300, 128, 176, 44, 11, 0.1], [396, 52, 200, 40, 12, -0.2], [634, 22, 262, 30, 11, -0.3], [742, 150, 282, 38, 14, -0.3], [842, 262, 290, 40, 14, -0.3]];
  Z.fireWave(C, wave, [[[1140, 540], [900, 520], [740, 470], [668, 360], [640, 230], [590, 120], [480, 92], [370, 110]], [[1140, 580], [900, 570], [740, 540], [680, 440], [662, 300], [630, 170]], [[1140, 520], [960, 504], [820, 460], [730, 370], [668, 220]]], { licks });
  B4.ashStorm(C, [[[[1140, 500], [920, 480], [760, 400], [670, 250], [600, 120], [470, 76], [280, 60], [-20, 84]], 54, 210]], { seed: 9 });
  Z.furrow(C, [574, 576], 100, 'front');
  return C.svg();
};
